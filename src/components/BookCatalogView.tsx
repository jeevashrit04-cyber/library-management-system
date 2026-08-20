import React, { useState } from 'react';
import { Book, User } from '../types';
import { BookCard } from './BookCard';
import {
  Search,
  Filter,
  CheckCircle2,
  BookOpen,
  Layers,
  Sparkles,
  SlidersHorizontal,
  Bookmark,
  GraduationCap,
} from 'lucide-react';

interface BookCatalogViewProps {
  books: Book[];
  currentUser: User | null;
  onBorrow: (book: Book) => void;
  onViewDetails: (book: Book) => void;
}

export const BookCatalogView: React.FC<BookCatalogViewProps> = ({
  books,
  currentUser,
  onBorrow,
  onViewDetails,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState<'rating' | 'year' | 'title' | 'availability'>('rating');

  const departments = [
    'All',
    'Computer Science',
    'Electronics & Communication',
    'Mechanical Engineering',
    'Mathematics & Basic Sciences',
    'Management & Economics',
    'Biotechnology & Life Sciences',
    'Humanities & Literature',
  ];

  // Filter & sort logic
  const filteredBooks = books
    .filter((b) => {
      // Department filter
      if (selectedDepartment !== 'All' && b.department !== selectedDepartment) {
        return false;
      }
      // Availability filter
      if (onlyAvailable && b.availableCopies === 0) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = b.title.toLowerCase().includes(q);
        const matchAuthor = b.author.toLowerCase().includes(q);
        const matchIsbn = b.isbn.toLowerCase().includes(q);
        const matchDept = b.department.toLowerCase().includes(q);
        const matchShelf = b.shelfLocation.toLowerCase().includes(q);
        const matchTags = b.tags.some((t) => t.toLowerCase().includes(q));
        return matchTitle || matchAuthor || matchIsbn || matchDept || matchShelf || matchTags;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'year') return b.publicationYear - a.publicationYear;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'availability') return b.availableCopies - a.availableCopies;
      return 0;
    });

  const availableBooksCount = books.filter((b) => b.availableCopies > 0).length;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* College Hero / Welcome Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-sm relative overflow-hidden border border-slate-800">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 text-xs font-medium uppercase tracking-wider mb-3 border border-slate-700">
            <GraduationCap className="w-3.5 h-3.5 text-blue-400" />
            <span>Academic Library Catalog & Circulation</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
            Discover, Borrow & Track Academic Books
          </h1>

          <p className="text-slate-300 text-xs sm:text-sm mt-1.5 leading-relaxed">
            Search our college catalog, inspect real-time shelf copy availability, and borrow with instant <strong>unique tracking codes</strong> and automated <strong>due-date email alerts</strong>.
          </p>

          {/* Quick Search in Hero */}
          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                id="hero-book-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, author, ISBN (e.g. 978-0262033848), or shelf location..."
                className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl shadow-xs focus:outline-none focus:ring-1 focus:ring-blue-500 border border-slate-200 dark:border-slate-800"
              />
            </div>
          </div>
        </div>

        {/* Floating Ticker in Hero */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800 text-xs">
          <div className="p-2.5 bg-slate-800/40 rounded-lg border border-slate-700/50">
            <span className="text-slate-400 text-[11px] block">Catalog Titles</span>
            <span className="font-bold text-base text-white">{books.length} Books</span>
          </div>
          <div className="p-2.5 bg-slate-800/40 rounded-lg border border-slate-700/50">
            <span className="text-emerald-400 text-[11px] block">Available to Borrow</span>
            <span className="font-bold text-base text-emerald-400">{availableBooksCount} Titles</span>
          </div>
          <div className="p-2.5 bg-slate-800/40 rounded-lg border border-slate-700/50">
            <span className="text-slate-400 text-[11px] block">Standard Loan</span>
            <span className="font-bold text-base text-white">14 / 30 Days</span>
          </div>
          <div className="p-2.5 bg-slate-800/40 rounded-lg border border-slate-700/50">
            <span className="text-amber-400 text-[11px] block">Reminders</span>
            <span className="font-bold text-base text-amber-300">Automated Alerts</span>
          </div>
        </div>
      </div>

      {/* Filter & Department Selector Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
        {/* Department Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider whitespace-nowrap mr-1 hidden md:inline">
            Department:
          </span>
          {departments.map((dept) => (
            <button
              key={dept}
              onClick={() => setSelectedDepartment(dept)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                selectedDepartment === dept
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>

        {/* Secondary controls: Only Available toggle & Sort dropdown */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-3">
            {/* Toggle Only Available */}
            <label className="flex items-center gap-2 cursor-pointer select-none font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                id="toggle-only-available"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-slate-900 focus:ring-slate-500 accent-slate-900 cursor-pointer"
              />
              <span className="flex items-center gap-1 text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Show Only Available Books ({availableBooksCount})</span>
              </span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium text-xs">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-medium text-xs focus:outline-none"
            >
              <option value="rating">Top Rated</option>
              <option value="availability">Most Available</option>
              <option value="year">Publication Year (Newest)</option>
              <option value="title">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Catalog Results Grid */}
      <div>
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3 px-1">
          <span>
            Showing <strong className="text-slate-900 dark:text-white">{filteredBooks.length}</strong> of{' '}
            {books.length} books in catalog
          </span>
          {selectedDepartment !== 'All' && (
            <button
              onClick={() => setSelectedDepartment('All')}
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Clear Department Filter
            </button>
          )}
        </div>

        {filteredBooks.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8">
            <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              No matching books found
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1 mb-4">
              We couldn't find any books matching "{searchQuery}". Try searching with different keywords, author names, or clear your filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedDepartment('All');
                setOnlyAvailable(false);
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow-sm"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onBorrow={onBorrow}
                onViewDetails={onViewDetails}
                isLoggedIn={!!currentUser}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
