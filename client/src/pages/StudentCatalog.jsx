import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  MapPin,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import BookDetailModal from '../components/BookDetailModal';

export default function StudentCatalog() {
  const [books, setBooks] = useState([]);
  const [meta, setMeta] = useState({
    totalTitles: 0,
    availableTitles: 0,
    checkedOutTitles: 0,
    subjects: [],
  });
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('All');
  const [availability, setAvailability] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);

  const loadCatalog = useCallback(
    async ({ manualRefresh = false } = {}) => {
      try {
        if (manualRefresh) setRefreshing(true);
        setError('');

        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (subject !== 'All') params.set('subject', subject);
        if (availability !== 'all') params.set('availability', availability);

        const data = await apiRequest(`/books?${params.toString()}`);
        setBooks(data.books);
        setMeta(data.meta);
      } catch (err) {
        setError(err.message || 'Failed to load OPAC catalog.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, subject, availability]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCatalog();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadCatalog]);

  function clearFilters() {
    setSearch('');
    setSubject('All');
    setAvailability('all');
  }

  const hasActiveFilters = search.trim() !== '' || subject !== 'All' || availability !== 'all';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Student Live OPAC Catalog
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search library textbooks by title, author, or subject and inspect real-time shelf
            availability.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadCatalog({ manualRefresh: true })}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin text-indigo-600' : ''}`} />
          Sync Availability
        </button>
      </div>

      {/* Search & Availability Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Title, Author, Subject, or ISBN..."
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Availability segmented control */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {[
              { id: 'all', label: `All (${meta.totalTitles})` },
              { id: 'available', label: `Available (${meta.availableTitles})` },
              { id: 'checked_out', label: `Checked Out (${meta.checkedOutTitles})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAvailability(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  availability === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Subject / Department Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400 mr-1">
            Subject:
          </span>
          <button
            type="button"
            onClick={() => setSubject('All')}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
              subject === 'All'
                ? 'bg-[#24425c] text-white'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            All Departments
          </button>
          {meta.subjects.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setSubject(subj)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                subject === subj
                  ? 'bg-[#24425c] text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>
      </div>

      {/* Result Count & Reset */}
      <div className="flex items-center justify-between text-xs font-medium text-slate-500">
        <span>
          Showing <strong className="text-slate-800">{books.length}</strong> of{' '}
          <strong className="text-slate-800">{meta.totalTitles}</strong> cataloged textbooks
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            Reset all filters
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Catalog Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[...Array(6)].map((_, idx) => (
            <div
              key={idx}
              className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-slate-900">No matching textbooks found</h3>
          <p className="mt-1 text-sm text-slate-500">
            Try searching another title, author surname, or reset your department filters.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              Show All Textbooks
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {books.map((book) => {
            const isAvailable = book.available_copies > 0;
            return (
              <button
                key={book.id}
                type="button"
                onClick={() => setSelectedBook(book)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                      {book.subject}
                    </span>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        isAvailable
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {isAvailable ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {isAvailable ? 'Available' : 'Checked Out'}
                    </span>
                  </div>

                  <h3 className="mt-3.5 line-clamp-2 text-base font-bold text-slate-900 group-hover:text-indigo-700">
                    {book.title}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs font-medium text-slate-500">
                    {book.author}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                  <div className="flex items-center gap-1.5 font-mono font-semibold text-indigo-700">
                    <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                    {book.shelf_location}
                  </div>

                  <span className="font-mono font-semibold text-slate-700">
                    {book.available_copies} of {book.total_copies} on shelf
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Book Detail Modal */}
      <BookDetailModal book={selectedBook} onClose={() => setSelectedBook(null)} />
    </div>
  );
}
