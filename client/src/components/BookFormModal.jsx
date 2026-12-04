import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const DEPARTMENT_SUGGESTIONS = [
  'Computer Science',
  'AI & Data Science',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Engineering Mathematics',
  'Civil Engineering',
  'Information Technology',
];

const EMPTY_FORM = {
  title: '',
  author: '',
  isbn: '',
  subject: 'Computer Science',
  shelf_location: '',
  total_copies: 5,
  available_copies: 5,
};

export default function BookFormModal({ isOpen, onClose, onSubmit, initialBook, saving }) {
  const isEditing = Boolean(initialBook);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setError('');
      if (initialBook) {
        setForm({
          title: initialBook.title || '',
          author: initialBook.author || '',
          isbn: initialBook.isbn || '',
          subject: initialBook.subject || 'Computer Science',
          shelf_location: initialBook.shelf_location || '',
          total_copies: initialBook.total_copies ?? 1,
          available_copies: initialBook.available_copies ?? 1,
        });
      } else {
        setForm(EMPTY_FORM);
      }
    }
  }, [isOpen, initialBook]);

  if (!isOpen) return null;

  function handleChange(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'total_copies' && !isEditing) {
        next.available_copies = value;
      }
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const total = Number(form.total_copies);
    const available = isEditing ? Number(form.available_copies) : total;

    if (!form.title.trim() || !form.author.trim() || !form.isbn.trim() || !form.subject.trim() || !form.shelf_location.trim()) {
      setError('Please fill in all required book details.');
      return;
    }
    if (!Number.isInteger(total) || total < 1) {
      setError('Total Copies must be a whole number of at least 1.');
      return;
    }
    if (!Number.isInteger(available) || available < 0 || available > total) {
      setError('Available Copies must be between 0 and Total Copies.');
      return;
    }

    try {
      await onSubmit({
        title: form.title.trim(),
        author: form.author.trim(),
        isbn: form.isbn.trim(),
        subject: form.subject.trim(),
        shelf_location: form.shelf_location.trim(),
        total_copies: total,
        available_copies: available,
      });
    } catch (err) {
      setError(err.message || 'Could not save book.');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isEditing ? 'Edit Book Details' : 'Add New Book'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditing
                ? 'Update bibliographic details, shelf location, or copy counts.'
                : 'Register a new textbook into the library inventory.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Book Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="e.g., Introduction to Algorithms (4th Edition)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Author(s) *
            </label>
            <input
              type="text"
              required
              value={form.author}
              onChange={(e) => handleChange('author', e.target.value)}
              placeholder="e.g., Thomas H. Cormen, Charles E. Leiserson"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                ISBN *
              </label>
              <input
                type="text"
                required
                value={form.isbn}
                onChange={(e) => handleChange('isbn', e.target.value)}
                placeholder="e.g., 9780262046305"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Shelf Location *
              </label>
              <input
                type="text"
                required
                value={form.shelf_location}
                onChange={(e) => handleChange('shelf_location', e.target.value)}
                placeholder="e.g., CS-A1-01"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Subject / Department *
            </label>
            <input
              type="text"
              list="department-options"
              required
              value={form.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
              placeholder="Select or type department"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
            />
            <datalist id="department-options">
              {DEPARTMENT_SUGGESTIONS.map((dept) => (
                <option key={dept} value={dept} />
              ))}
            </datalist>
          </div>

          <div className={`grid grid-cols-1 gap-4 ${isEditing ? 'sm:grid-cols-2' : ''}`}>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Total Copies *
              </label>
              <input
                type="number"
                min={1}
                step={1}
                required
                value={form.total_copies}
                onChange={(e) => handleChange('total_copies', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
              />
            </div>

            {isEditing && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Available Copies *
                </label>
                <input
                  type="number"
                  min={0}
                  max={Number(form.total_copies) || 0}
                  step={1}
                  required
                  value={form.available_copies}
                  onChange={(e) => handleChange('available_copies', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Set to 0 to mark as Checked Out in Student OPAC.
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#24425c] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1c354b] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
