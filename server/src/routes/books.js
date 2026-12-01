import express from 'express';
import db from '../db/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// All book endpoints require a valid JWT
router.use(authenticateToken);

function validateBookPayload(body, { isUpdate = false } = {}) {
  const title = body.title?.trim();
  const author = body.author?.trim();
  const isbn = body.isbn?.trim();
  const subject = body.subject?.trim();
  const shelfLocation = body.shelf_location?.trim();

  if (!title || !author || !isbn || !subject || !shelfLocation) {
    return {
      error: 'Title, Author, ISBN, Subject/Department, and Shelf Location are all required.',
    };
  }

  const totalCopies = Number(body.total_copies);
  if (!Number.isInteger(totalCopies) || totalCopies < 1) {
    return { error: 'Total Copies must be a whole number of at least 1.' };
  }

  // On creation, available_copies defaults to total_copies unless explicitly passed
  const rawAvailable =
    body.available_copies !== undefined && body.available_copies !== ''
      ? Number(body.available_copies)
      : isUpdate
        ? undefined
        : totalCopies;

  if (rawAvailable === undefined) {
    return { error: 'Available Copies is required when updating a book.' };
  }
  if (!Number.isInteger(rawAvailable) || rawAvailable < 0 || rawAvailable > totalCopies) {
    return {
      error: 'Available Copies must be a whole number between 0 and Total Copies.',
    };
  }

  return {
    data: {
      title,
      author,
      isbn,
      subject,
      shelf_location: shelfLocation,
      total_copies: totalCopies,
      available_copies: rawAvailable,
    },
  };
}

/**
 * GET /api/books
 * Live OPAC & Inventory search with optional query filters:
 * ?search=...&subject=...&availability=all|available|checked_out
 */
router.get('/', (req, res) => {
  try {
    const search = (req.query.search || '').trim();
    const subject = (req.query.subject || '').trim();
    const availability = (req.query.availability || 'all').trim();

    const conditions = [];
    const params = [];

    if (search) {
      const pattern = `%${search}%`;
      conditions.push('(title LIKE ? OR author LIKE ? OR subject LIKE ? OR isbn LIKE ?)');
      params.push(pattern, pattern, pattern, pattern);
    }

    if (subject && subject !== 'All') {
      conditions.push('subject = ?');
      params.push(subject);
    }

    if (availability === 'available') {
      conditions.push('available_copies > 0');
    } else if (availability === 'checked_out') {
      conditions.push('available_copies = 0');
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const books = db
      .prepare(`SELECT * FROM books ${whereClause} ORDER BY updated_at DESC, id DESC`)
      .all(...params);

    const stats = db
      .prepare(`
        SELECT
          COUNT(*) AS totalTitles,
          COALESCE(SUM(total_copies), 0) AS totalCopies,
          COALESCE(SUM(available_copies), 0) AS availableCopies,
          COALESCE(SUM(total_copies - available_copies), 0) AS checkedOutCopies,
          SUM(CASE WHEN available_copies > 0 THEN 1 ELSE 0 END) AS availableTitles,
          SUM(CASE WHEN available_copies = 0 THEN 1 ELSE 0 END) AS checkedOutTitles
        FROM books
      `)
      .get();

    const subjectsRows = db
      .prepare('SELECT DISTINCT subject FROM books ORDER BY subject ASC')
      .all();

    return res.json({
      books,
      meta: {
        ...stats,
        subjects: subjectsRows.map((row) => row.subject),
      },
    });
  } catch (error) {
    console.error('Error fetching books:', error);
    return res.status(500).json({ message: 'Failed to load library catalog.' });
  }
});

/**
 * GET /api/books/:id
 * Fetch a single book record
 */
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ message: 'Invalid book ID.' });
  }

  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
  if (!book) {
    return res.status(404).json({ message: 'Book not found.' });
  }
  return res.json({ book });
});

/**
 * POST /api/books (Admin only)
 * Add a new book to inventory
 */
router.post('/', requireRole('admin'), (req, res) => {
  const { error, data } = validateBookPayload(req.body, { isUpdate: false });
  if (error) {
    return res.status(400).json({ message: error });
  }

  try {
    const duplicate = db.prepare('SELECT id FROM books WHERE isbn = ?').get(data.isbn);
    if (duplicate) {
      return res.status(409).json({ message: `A book with ISBN ${data.isbn} already exists.` });
    }

    const result = db
      .prepare(`
        INSERT INTO books (title, author, isbn, subject, shelf_location, total_copies, available_copies)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        data.title,
        data.author,
        data.isbn,
        data.subject,
        data.shelf_location,
        data.total_copies,
        data.available_copies
      );

    const createdBook = db.prepare('SELECT * FROM books WHERE id = ?').get(result.lastInsertRowid);
    return res.status(201).json({
      message: 'Book added to inventory.',
      book: createdBook,
    });
  } catch (err) {
    console.error('Error creating book:', err);
    return res.status(500).json({ message: 'Failed to create book.' });
  }
});

/**
 * PUT /api/books/:id (Admin only)
 * Edit book details
 */
router.put('/:id', requireRole('admin'), (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ message: 'Invalid book ID.' });
  }

  const existing = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ message: 'Book not found.' });
  }

  const mergedPayload = {
    ...req.body,
    available_copies:
      req.body.available_copies !== undefined ? req.body.available_copies : existing.available_copies,
  };

  const { error, data } = validateBookPayload(mergedPayload, { isUpdate: true });
  if (error) {
    return res.status(400).json({ message: error });
  }

  try {
    const isbnConflict = db
      .prepare('SELECT id FROM books WHERE isbn = ? AND id != ?')
      .get(data.isbn, id);
    if (isbnConflict) {
      return res.status(409).json({ message: `Another book already uses ISBN ${data.isbn}.` });
    }

    db.prepare(`
      UPDATE books
      SET title = ?,
          author = ?,
          isbn = ?,
          subject = ?,
          shelf_location = ?,
          total_copies = ?,
          available_copies = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(
      data.title,
      data.author,
      data.isbn,
      data.subject,
      data.shelf_location,
      data.total_copies,
      data.available_copies,
      id
    );

    const updatedBook = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
    return res.json({
      message: 'Book details updated.',
      book: updatedBook,
    });
  } catch (err) {
    console.error('Error updating book:', err);
    return res.status(500).json({ message: 'Failed to update book.' });
  }
});

/**
 * DELETE /api/books/:id (Admin only)
 * Delete a book from inventory
 */
router.delete('/:id', requireRole('admin'), (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ message: 'Invalid book ID.' });
  }

  const existing = db.prepare('SELECT id, title FROM books WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ message: 'Book not found.' });
  }

  db.prepare('DELETE FROM books WHERE id = ?').run(id);
  return res.json({ message: `"${existing.title}" removed from inventory.` });
});

export default router;
