import { BookOpen, CheckCircle2, Clock, Hash, Layers, MapPin, X } from 'lucide-react';

export default function BookDetailModal({ book, onClose }) {
  if (!book) return null;

  const isAvailable = book.available_copies > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-stone-200 bg-stone-50 px-6 py-5">
          <div className="flex items-start gap-3.5 pr-4">
            <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#24425c] text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <span className="inline-flex items-center rounded-md bg-[#eef3f8] px-2 py-0.5 text-xs font-semibold text-[#24425c]">
                {book.subject}
              </span>
              <h3 className="mt-1.5 text-lg font-bold leading-snug text-stone-900">{book.title}</h3>
              <p className="mt-0.5 text-sm text-stone-600">{book.author}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-200/60 hover:text-stone-700 cursor-pointer"
            aria-label="Close book details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          {/* Availability banner */}
          <div
            className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
              isAvailable
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {isAvailable ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <Clock className="h-5 w-5 text-rose-600" />
              )}
              <div>
                <p className="text-sm font-bold">
                  {isAvailable ? 'Available on Shelf' : 'Currently Checked Out'}
                </p>
                <p className="text-xs opacity-80">
                  {isAvailable
                    ? `${book.available_copies} of ${book.total_copies} copies ready for issue`
                    : `All ${book.total_copies} copies are currently issued`}
                </p>
              </div>
            </div>
            <span className="font-mono text-sm font-bold">
              {book.available_copies}/{book.total_copies}
            </span>
          </div>

          {/* Metadata grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
                <MapPin className="h-3.5 w-3.5 text-[#24425c]" />
                Shelf Location
              </div>
              <p className="mt-1 font-mono text-sm font-bold text-stone-900">
                {book.shelf_location}
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
                <Hash className="h-3.5 w-3.5 text-[#24425c]" />
                ISBN-13
              </div>
              <p className="mt-1 font-mono text-sm font-bold text-stone-900">{book.isbn}</p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 sm:col-span-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
                <Layers className="h-3.5 w-3.5 text-[#24425c]" />
                Subject / Department
              </div>
              <p className="mt-1 text-sm font-semibold text-stone-900">{book.subject}</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-stone-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#24425c] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1c354b] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
