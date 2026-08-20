import React from 'react';
import { Book } from '../types';
import { X, Bookmark, MapPin, Calendar, BookOpen, Layers, Award, BellRing, Hash, ShieldCheck } from 'lucide-react';

interface BookDetailsModalProps {
  book: Book | null;
  isOpen: boolean;
  onClose: () => void;
  onBorrow: (book: Book) => void;
  isLoggedIn: boolean;
}

export const BookDetailsModal: React.FC<BookDetailsModalProps> = ({
  book,
  isOpen,
  onClose,
  onBorrow,
  isLoggedIn,
}) => {
  if (!isOpen || !book) return null;

  const isAvailable = book.availableCopies > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl relative max-h-[90vh] flex flex-col"
        id="book-details-modal"
      >
        {/* Modal Close */}
        <button
          id="btn-close-book-details"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-6">
          <div className="flex flex-col sm:flex-row gap-6">
            {/* Book Cover */}
            <div className="sm:w-48 shrink-0 bg-slate-100 dark:bg-slate-950 p-4 rounded-xl flex flex-col items-center justify-center border border-slate-200 dark:border-slate-800">
              <img
                src={book.coverImage}
                alt={book.title}
                className="w-36 h-auto object-contain drop-shadow-md rounded"
                referrerPolicy="no-referrer"
              />
              <div className="mt-3 text-center">
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Call No: {book.callNumber}
                </span>
              </div>
            </div>

            {/* Main Info */}
            <div className="flex-1">
              <div className="flex flex-wrap gap-2 items-center mb-1.5">
                <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                  {book.department}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {book.category}
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
                {book.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                By <span className="font-semibold text-slate-800 dark:text-slate-200">{book.author}</span>
              </p>

              {/* Shelf Location Box */}
              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 rounded-xl flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-600 text-white shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    Physical Shelf Location
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {book.shelfLocation}
                  </div>
                </div>
              </div>

              {/* Real-Time Availability Status Box */}
              <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">Inventory Status:</span>
                  <div className="text-sm font-semibold flex items-center gap-1.5 mt-0.5">
                    <span
                      className={`inline-block w-2.5 h-2.5 rounded-full ${
                        isAvailable ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                    <span className={isAvailable ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                      {isAvailable ? `${book.availableCopies} Copies Available on Shelf` : 'All Copies Currently Checked Out'}
                    </span>
                  </div>
                </div>
                <div className="text-right text-xs font-mono text-slate-500 dark:text-slate-400">
                  Total: {book.totalCopies} | Issued: {book.totalCopies - book.availableCopies}
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Synopsis & Overview
            </h4>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {book.description}
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div className="text-slate-400 text-[11px]">ISBN-13</div>
              <div className="font-mono font-medium text-slate-800 dark:text-slate-200 mt-0.5">{book.isbn}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div className="text-slate-400 text-[11px]">Edition / Year</div>
              <div className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">{book.edition} ({book.publicationYear})</div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div className="text-slate-400 text-[11px]">Publisher</div>
              <div className="font-medium text-slate-800 dark:text-slate-200 mt-0.5 truncate">{book.publisher}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div className="text-slate-400 text-[11px]">Pages</div>
              <div className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">{book.pages} pages</div>
            </div>
          </div>

          {/* Tags */}
          <div>
            <div className="flex flex-wrap gap-1.5">
              {book.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* College Loan Policy & Email Alert Notice */}
          <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-300 space-y-1.5">
            <div className="font-semibold flex items-center gap-1.5 text-amber-800 dark:text-amber-200">
              <BellRing className="w-4 h-4 text-amber-600" />
              <span>Automated Due Date & Email Notification Policy</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-300 text-[11px]">
              <li>Upon checkout, a <strong>unique borrow verification code</strong> will be generated.</li>
              <li>Standard loan term: <strong>14 days for Students</strong> / <strong>30 days for Faculty</strong>.</li>
              <li>Automated email reminders will be sent to your registered email <strong>3 days</strong> and <strong>1 day</strong> prior to the return due date.</li>
              <li>Overdue policy: $0.50/day after scheduled return date.</li>
            </ul>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            Close
          </button>

          {isAvailable ? (
            <button
              id="btn-modal-borrow-confirm"
              onClick={() => {
                onClose();
                onBorrow(book);
              }}
              className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 font-semibold text-xs rounded-xl shadow-xs transition flex items-center gap-2"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{isLoggedIn ? 'Proceed to Borrow' : 'Sign in & Borrow'}</span>
            </button>
          ) : (
            <button
              disabled
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs font-medium rounded-xl cursor-not-allowed"
            >
              Copies Checked Out (Unavailable)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
