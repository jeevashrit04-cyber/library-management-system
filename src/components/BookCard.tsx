import React from 'react';
import { Book } from '../types';
import { Bookmark, CheckCircle2, AlertCircle, MapPin, Star, BookOpen } from 'lucide-react';

interface BookCardProps {
  book: Book;
  onBorrow: (book: Book) => void;
  onViewDetails: (book: Book) => void;
  isLoggedIn: boolean;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  onBorrow,
  onViewDetails,
  isLoggedIn,
}) => {
  const isAvailable = book.availableCopies > 0;
  const availabilityPercent = Math.round((book.availableCopies / book.totalCopies) * 100);

  return (
    <div
      id={`book-card-${book.id}`}
      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col group"
    >
      {/* Cover Image & Badges */}
      <div className="relative h-48 overflow-hidden bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-3 border-b border-slate-100 dark:border-slate-800/80">
        <img
          src={book.coverImage}
          alt={book.title}
          className="h-full w-auto object-contain max-w-[130px] drop-shadow-sm rounded group-hover:scale-[1.02] transition-transform duration-200"
          referrerPolicy="no-referrer"
        />

        {/* Department Badge */}
        <div className="absolute top-2.5 left-2.5 bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 text-[10px] font-medium px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 shadow-2xs">
          {book.department}
        </div>

        {/* Rating badge */}
        <div className="absolute top-2.5 right-2.5 bg-slate-900 dark:bg-slate-800 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded flex items-center gap-1">
          <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
          <span>{book.rating}</span>
        </div>
      </div>

      {/* Book Information */}
      <div className="p-3.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-1 text-[10px] text-slate-400 font-mono mb-1">
            <span>{book.edition}</span>
            <span>{book.category}</span>
          </div>

          <h3
            className="font-semibold text-slate-900 dark:text-white text-sm leading-snug line-clamp-2 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer transition"
            onClick={() => onViewDetails(book)}
            title={book.title}
          >
            {book.title}
          </h3>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
            By <span className="font-medium text-slate-700 dark:text-slate-300">{book.author}</span>
          </p>

          {/* Shelf Location Pin */}
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 px-2 py-1 rounded border border-slate-100 dark:border-slate-800">
            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
            <span className="truncate font-medium text-slate-600 dark:text-slate-300 text-[11px]">
              {book.shelfLocation}
            </span>
          </div>

          {/* Real-time Availability Meter */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center gap-1 text-[11px] font-medium">
                {isAvailable ? (
                  <>
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    <span className="text-emerald-700 dark:text-emerald-400 font-medium">Available</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3 h-3 text-rose-500" />
                    <span className="text-rose-600 dark:text-rose-400 font-medium">Issued Out</span>
                  </>
                )}
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                {book.availableCopies} / {book.totalCopies} left
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  book.availableCopies > 2
                    ? 'bg-emerald-500'
                    : book.availableCopies > 0
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${availabilityPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <button
            id={`btn-details-${book.id}`}
            onClick={() => onViewDetails(book)}
            className="px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition flex items-center justify-center gap-1 border border-slate-200 dark:border-slate-700"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-400" />
            <span>Details</span>
          </button>

          {isAvailable ? (
            <button
              id={`btn-borrow-${book.id}`}
              onClick={() => onBorrow(book)}
              className="flex-1 py-1.5 px-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 text-xs font-medium rounded-lg transition flex items-center justify-center gap-1.5 shadow-2xs"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{isLoggedIn ? 'Borrow' : 'Sign in to Borrow'}</span>
            </button>
          ) : (
            <button
              disabled
              className="flex-1 py-1.5 px-3 bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs font-medium rounded-lg cursor-not-allowed flex items-center justify-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
              <span>Unavailable</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
