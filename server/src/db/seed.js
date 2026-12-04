import 'dotenv/config';
import bcrypt from 'bcryptjs';
import db, { dbPath } from './database.js';

const TEXTBOOKS = [
  {
    title: 'Introduction to Algorithms (4th Edition)',
    author: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein',
    isbn: '9780262046305',
    subject: 'Computer Science',
    shelf_location: 'CS-A1-01',
    total_copies: 8,
    available_copies: 5,
  },
  {
    title: 'Operating System Concepts (10th Edition)',
    author: 'Abraham Silberschatz, Peter B. Galvin, Greg Gagne',
    isbn: '9781119456339',
    subject: 'Computer Science',
    shelf_location: 'CS-A1-04',
    total_copies: 6,
    available_copies: 2,
  },
  {
    title: 'Database System Concepts (7th Edition)',
    author: 'Abraham Silberschatz, Henry F. Korth, S. Sudarshan',
    isbn: '9780078022159',
    subject: 'Computer Science',
    shelf_location: 'CS-A2-02',
    total_copies: 5,
    available_copies: 0,
  },
  {
    title: 'Computer Networking: A Top-Down Approach (8th Edition)',
    author: 'James F. Kurose, Keith W. Ross',
    isbn: '9780136681557',
    subject: 'Computer Science',
    shelf_location: 'CS-A2-07',
    total_copies: 7,
    available_copies: 4,
  },
  {
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    isbn: '9781449373320',
    subject: 'Computer Science',
    shelf_location: 'CS-B1-03',
    total_copies: 4,
    available_copies: 0,
  },
  {
    title: 'Compilers: Principles, Techniques, and Tools (2nd Edition)',
    author: 'Alfred V. Aho, Monica S. Lam, Ravi Sethi, Jeffrey D. Ullman',
    isbn: '9780321486813',
    subject: 'Computer Science',
    shelf_location: 'CS-B1-09',
    total_copies: 5,
    available_copies: 3,
  },
  {
    title: 'Artificial Intelligence: A Modern Approach (4th Edition)',
    author: 'Stuart Russell, Peter Norvig',
    isbn: '9780134610993',
    subject: 'AI & Data Science',
    shelf_location: 'AI-C1-01',
    total_copies: 6,
    available_copies: 4,
  },
  {
    title: 'Pattern Recognition and Machine Learning',
    author: 'Christopher M. Bishop',
    isbn: '9780387310732',
    subject: 'AI & Data Science',
    shelf_location: 'AI-C1-05',
    total_copies: 4,
    available_copies: 1,
  },
  {
    title: 'Deep Learning',
    author: 'Ian Goodfellow, Yoshua Bengio, Aaron Courville',
    isbn: '9780262035613',
    subject: 'AI & Data Science',
    shelf_location: 'AI-C2-02',
    total_copies: 3,
    available_copies: 0,
  },
  {
    title: 'Microelectronic Circuits (8th Edition)',
    author: 'Adel S. Sedra, Kenneth C. Smith',
    isbn: '9780190853464',
    subject: 'Electronics & Communication',
    shelf_location: 'EC-D1-02',
    total_copies: 7,
    available_copies: 6,
  },
  {
    title: 'Signals and Systems (2nd Edition)',
    author: 'Alan V. Oppenheim, Alan S. Willsky, S. Hamid Nawab',
    isbn: '9780138147570',
    subject: 'Electronics & Communication',
    shelf_location: 'EC-D1-08',
    total_copies: 6,
    available_copies: 3,
  },
  {
    title: 'Digital Design and Computer Architecture (RISC-V Edition)',
    author: 'Sarah L. Harris, David Harris',
    isbn: '9780128200643',
    subject: 'Electronics & Communication',
    shelf_location: 'EC-D2-04',
    total_copies: 5,
    available_copies: 5,
  },
  {
    title: 'Fundamentals of Electric Circuits (7th Edition)',
    author: 'Charles K. Alexander, Matthew N. O. Sadiku',
    isbn: '9781260226409',
    subject: 'Electrical Engineering',
    shelf_location: 'EE-E1-03',
    total_copies: 9,
    available_copies: 7,
  },
  {
    title: "Shigley's Mechanical Engineering Design (11th Edition)",
    author: 'Richard G. Budynas, J. Keith Nisbett',
    isbn: '9781260569995',
    subject: 'Mechanical Engineering',
    shelf_location: 'ME-F1-01',
    total_copies: 5,
    available_copies: 2,
  },
  {
    title: 'Advanced Engineering Mathematics (10th Edition)',
    author: 'Erwin Kreyszig',
    isbn: '9780470458365',
    subject: 'Engineering Mathematics',
    shelf_location: 'MA-G1-01',
    total_copies: 10,
    available_copies: 8,
  },
];

async function seed() {
  const shouldReset = process.argv.includes('--reset');

  if (shouldReset) {
    db.exec('DELETE FROM books; DELETE FROM users;');
    console.log('Cleared existing books and users tables.');
  }

  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const studentPasswordHash = await bcrypt.hash('Student@123', 10);

  const upsertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, department, roll_or_staff_id)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(email) DO NOTHING
  `);

  upsertUser.run(
    'Dr. Ananya Rao',
    'librarian@college.edu',
    adminPasswordHash,
    'admin',
    'Central Library',
    'LIB-2026-01'
  );

  upsertUser.run(
    'Aarav Sharma',
    'student@college.edu',
    studentPasswordHash,
    'student',
    'Computer Science',
    'CS2024-042'
  );

  const insertBook = db.prepare(`
    INSERT INTO books (title, author, isbn, subject, shelf_location, total_copies, available_copies)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(isbn) DO UPDATE SET
      title = excluded.title,
      author = excluded.author,
      subject = excluded.subject,
      shelf_location = excluded.shelf_location,
      total_copies = excluded.total_copies,
      available_copies = excluded.available_copies,
      updated_at = datetime('now')
  `);

  let seededCount = 0;
  for (const book of TEXTBOOKS) {
    insertBook.run(
      book.title,
      book.author,
      book.isbn,
      book.subject,
      book.shelf_location,
      book.total_copies,
      book.available_copies
    );
    seededCount += 1;
  }

  const totalBooks = db.prepare('SELECT COUNT(*) AS count FROM books').get().count;
  const totalUsers = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;

  console.log(`Database seeded at: ${dbPath}`);
  console.log(`- Textbooks processed: ${seededCount} (Total in catalog: ${totalBooks})`);
  console.log(`- Demo accounts ready (Total users: ${totalUsers})`);
  console.log('  Admin   : librarian@college.edu / Admin@123');
  console.log('  Student : student@college.edu   / Student@123');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
