import { useCallback, useEffect, useState } from 'react';
import {
  BookCopy,
  BookOpen,
  CheckCircle2,
  Clock,
  Minus,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import BookFormModal from '../components/BookFormModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';

export default function AdminDashboard() {
  const [books, setBooks] = useState([]);
  const [meta, setMeta] = useState({
    totalTitles: 0,
    totalCopies: 0,
    availableCopies: 0,
    checkedOutCopies: 0,
    subjects: [],
  });
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Modal states
  const [formOpen, setFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [savingBook, setSavingBook] = useState(false);

  const [deletingBook, setDeletingBook] = useState(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const loadBooks = useCallback(async () => {
    try {
      setError('');
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (subjectFilter !== 'All') params.set('subject', subjectFilter);

      const data = await apiRequest(`/books?${params.toString()}`);
      setBooks(data.books);
      setMeta(data.meta);
    } catch (err) {
      setError(err.message || 'Failed to fetch book inventory.');
    } finally {
      setLoading(false);
    }
  }, [search, subjectFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBooks();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadBooks]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => {
      setToast((current) => (current === msg ? '' : current));
    }, 3500);
  }

  function openAddModal() {
    setEditingBook(null);
    setFormOpen(true);
  }

  function openEditModal(book) {
    setEditingBook(book);
    setFormOpen(true);
  }

  async function handleSaveBook(payload) {
    setSavingBook(true);
    try {
      if (editingBook) {
        const res = await apiRequest(`/books/${editingBook.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast(res.message || 'Book updated.');
      } else {
        const res = await apiRequest('/books', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast(res.message || 'Book added.');
      }
      setFormOpen(false);
      setEditingBook(null);
      await loadBooks();
    } finally {
      setSavingBook(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingBook) return;
    setDeletingBusy(true);
    try {
      const res = await apiRequest(`/books/${deletingBook.id}`, {
        method: 'DELETE',
      });
      setDeletingBook(null);
      showToast(res.message || 'Book deleted.');
      await loadBooks();
    } catch (err) {
      setError(err.message || 'Failed to delete book.');
    } finally {
      setDeletingBusy(false);
    }
  }

  async function adjustAvailableCopies(book, delta) {
    const nextAvailable = book.available_copies + delta;
    if (nextAvailable < 0 || nextAvailable > book.total_copies) return;

    try {
      await apiRequest(`/books/${book.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: book.title,
          author: book.author,
          isbn: book.isbn,
          subject: book.subject,
          shelf_location: book.shelf_location,
          total_copies: book.total_copies,
          available_copies: nextAvailable,
        }),
      });
      await loadBooks();
    } catch (err) {
      setError(err.message || 'Could not update copy count.');
    }
  }

  const statCards = [
    {
      label: 'Catalog Titles',
      value: meta.totalTitles,
      icon: BookOpen,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Volumes',
      value: meta.totalCopies,
      icon: BookCopy,
      tone: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Available on Shelf',
      value: meta.availableCopies,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Checked Out Copies',
      value: meta.checkedOutCopies,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Book Inventory Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Add, edit, and manage engineering textbooks, shelf racks, and real-time copy counts.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#24425c] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1c354b] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add New Book
        </button>
      </div>

      {/* Toast & Error banners */}
      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast('')}
            className="text-xs font-semibold text-emerald-700 underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Search and filter toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter inventory by Title, Author, Subject, or ISBN..."
            className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
          />
        </div>

        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          aria-label="Filter by Subject or Department"
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
        >
          <option value="All">All Departments</option>
          {meta.subjects.map((subj) => (
            <option key={subj} value={subj}>
              {subj}
            </option>
          ))}
        </select>
      </div>

      {/* Inventory Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Book &amp; Author</th>
                <th className="px-4 py-3.5">Subject / Dept</th>
                <th className="px-4 py-3.5">ISBN</th>
                <th className="px-4 py-3.5">Shelf</th>
                <th className="px-4 py-3.5">Availability (Avail / Total)</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    Loading library inventory...
                  </td>
                </tr>
              ) : books.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    No textbooks match your filter. Try clearing the search or add a new book.
                  </td>
                </tr>
              ) : (
                books.map((book) => {
                  const isAvailable = book.available_copies > 0;
                  return (
                    <tr key={book.id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">{book.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{book.author}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {book.subject}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-slate-600">{book.isbn}</td>
                      <td className="px-4 py-4">
                        <span className="inline-flex rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-700">
                          {book.shelf_location}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => adjustAvailableCopies(book, -1)}
                            disabled={book.available_copies <= 0}
                            title="Mark 1 copy checked out"
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span
                            className={`inline-flex min-w-22 items-center justify-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              isAvailable
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isAvailable ? 'bg-emerald-500' : 'bg-rose-500'
                              }`}
                            />
                            {book.available_copies} / {book.total_copies}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustAvailableCopies(book, 1)}
                            disabled={book.available_copies >= book.total_copies}
                            title="Mark 1 copy returned"
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(book)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingBook(book)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Book Modal */}
      <BookFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingBook(null);
        }}
        onSubmit={handleSaveBook}
        initialBook={editingBook}
        saving={savingBook}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        book={deletingBook}
        onClose={() => setDeletingBook(null)}
        onConfirm={handleConfirmDelete}
        deleting={deletingBusy}
      />
    </div>
  );
}
