import React, { useState } from 'react';
import { Book, BorrowRecord, User, EmailAlertLog } from '../types';
import { formatDate, getDueStatusInfo } from '../utils/libraryUtils';
import {
  Shield,
  BookPlus,
  Users,
  CheckCircle2,
  AlertTriangle,
  Send,
  Search,
  Layers,
  MapPin,
  Clock,
  Plus,
  RefreshCw,
  QrCode,
  Sparkles,
} from 'lucide-react';

interface LibrarianDashboardProps {
  books: Book[];
  borrows: BorrowRecord[];
  users: User[];
  onAddNewBook: (book: Book) => void;
  onProcessReturn: (borrowCode: string) => void;
  onBatchDispatchReminders: () => void;
}

export const LibrarianDashboard: React.FC<LibrarianDashboardProps> = ({
  books,
  borrows,
  users,
  onAddNewBook,
  onProcessReturn,
  onBatchDispatchReminders,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [tableFilter, setTableFilter] = useState<'all' | 'active' | 'overdue' | 'returned'>('active');
  const [searchCode, setSearchCode] = useState('');

  // Add Book Form state
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [category, setCategory] = useState('Core Engineering');
  const [publisher, setPublisher] = useState('Oxford University Press');
  const [publicationYear, setPublicationYear] = useState(2023);
  const [edition, setEdition] = useState('2nd Edition');
  const [pages, setPages] = useState(650);
  const [totalCopies, setTotalCopies] = useState(5);
  const [shelfLocation, setShelfLocation] = useState('Block A, Rack 06, Shelf 2');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('Textbook, Engineering, Reference');
  const [coverImage, setCoverImage] = useState('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop&q=80');

  const totalCopiesCount = books.reduce((acc, b) => acc + b.totalCopies, 0);
  const totalAvailableCount = books.reduce((acc, b) => acc + b.availableCopies, 0);
  const totalIssuedCount = totalCopiesCount - totalAvailableCount;
  
  const overdueCount = borrows.filter((b) => {
    if (b.status === 'returned') return false;
    const status = getDueStatusInfo(b.dueDate, b.returnDate);
    return status.status === 'overdue';
  }).length;

  const dueSoonCount = borrows.filter((b) => {
    if (b.status === 'returned') return false;
    const status = getDueStatusInfo(b.dueDate, b.returnDate);
    return status.status === 'due_soon' || status.status === 'due_today';
  }).length;

  const handleCreateBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !author || !isbn) return;

    const newBook: Book = {
      id: 'book-' + Date.now(),
      title,
      author,
      isbn,
      department,
      category,
      publisher,
      publicationYear,
      edition,
      pages,
      totalCopies: Number(totalCopies),
      availableCopies: Number(totalCopies),
      shelfLocation,
      callNumber: `QA${Math.floor(100 + Math.random() * 900)} .${author.charAt(0).toUpperCase()}${Math.floor(10 + Math.random() * 90)}`,
      rating: 4.8,
      coverImage: coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop&q=80',
      description: description || 'Comprehensive academic textbook for undergraduate and postgraduate curriculum.',
      tags: tags.split(',').map((t) => t.trim()),
    };

    onAddNewBook(newBook);
    setShowAddModal(false);
    // reset
    setTitle('');
    setAuthor('');
    setIsbn('');
  };

  const filteredBorrows = borrows.filter((b) => {
    const statusInfo = getDueStatusInfo(b.dueDate, b.returnDate);
    if (tableFilter === 'active' && b.status !== 'active') return false;
    if (tableFilter === 'overdue' && statusInfo.status !== 'overdue') return false;
    if (tableFilter === 'returned' && b.status !== 'returned') return false;

    if (searchCode.trim()) {
      const q = searchCode.toLowerCase();
      return (
        b.borrowCode.toLowerCase().includes(q) ||
        b.bookTitle.toLowerCase().includes(q) ||
        b.userName.toLowerCase().includes(q) ||
        b.userStudentId.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700">
              <Shield className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Circulation Desk & Inventory Administration
              </div>
              <h1 className="text-2xl font-bold tracking-tight">Librarian Management Control Center</h1>
              <p className="text-xs text-slate-300 mt-0.5">
                Manage book inventory, inspect all unique borrow tracking codes, and dispatch batch due-date email reminders.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onBatchDispatchReminders}
              className="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-xl transition flex items-center gap-2 shadow-xs"
              title="Automatically send email alerts to all borrowers with books due in <= 3 days"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Batch Send Email Alerts ({dueSoonCount + overdueCount})</span>
            </button>

            <button
              id="btn-add-new-book-modal"
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-2 bg-white text-slate-900 hover:bg-slate-100 text-xs font-semibold rounded-xl transition flex items-center gap-2 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Book to Catalog</span>
            </button>
          </div>
        </div>

        {/* Analytics Numbers */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 pt-5 border-t border-slate-800">
          <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/60">
            <span className="text-slate-400 text-[11px]">Unique Titles</span>
            <div className="text-2xl font-bold text-white mt-0.5">{books.length}</div>
          </div>
          <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/60">
            <span className="text-slate-400 text-[11px]">Total Copies in Stock</span>
            <div className="text-2xl font-bold text-white mt-0.5">{totalCopiesCount}</div>
          </div>
          <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/60">
            <span className="text-blue-400 text-[11px] font-medium">Currently Issued</span>
            <div className="text-2xl font-bold text-blue-400 mt-0.5">{totalIssuedCount}</div>
          </div>
          <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/60">
            <span className="text-emerald-400 text-[11px] font-medium">Available on Shelf</span>
            <div className="text-2xl font-bold text-emerald-400 mt-0.5">{totalAvailableCount}</div>
          </div>
          <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/60">
            <span className="text-rose-400 text-[11px] font-medium">Overdue Returns</span>
            <div className="text-2xl font-bold text-rose-400 mt-0.5">{overdueCount}</div>
          </div>
        </div>
      </div>

      {/* Global Borrow Records Management Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              All Circulation Transactions & Unique Borrow Codes
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {/* Filter Tabs */}
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs">
              <button
                onClick={() => setTableFilter('active')}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${
                  tableFilter === 'active' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs font-bold' : 'text-slate-500'
                }`}
              >
                Active Loans
              </button>
              <button
                onClick={() => setTableFilter('overdue')}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${
                  tableFilter === 'overdue' ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs font-bold' : 'text-slate-500'
                }`}
              >
                Overdue ({overdueCount})
              </button>
              <button
                onClick={() => setTableFilter('returned')}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${
                  tableFilter === 'returned' ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold' : 'text-slate-500'
                }`}
              >
                Returned
              </button>
              <button
                onClick={() => setTableFilter('all')}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${
                  tableFilter === 'all' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold' : 'text-slate-500'
                }`}
              >
                All
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-60">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="Search code, student, or book..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Unique Borrow Code</th>
                <th className="py-3 px-4">Book Title</th>
                <th className="py-3 px-4">Borrower Student/Faculty</th>
                <th className="py-3 px-4">Borrow Date</th>
                <th className="py-3 px-4">Return Due Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Circulation Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredBorrows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                    No transactions match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredBorrows.map((rec) => {
                  const statusInfo = getDueStatusInfo(rec.dueDate, rec.returnDate);
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                      <td className="py-3 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                        {rec.borrowCode}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-white max-w-[200px] truncate">
                        {rec.bookTitle}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{rec.userName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{rec.userStudentId} • {rec.userEmail}</div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {formatDate(rec.borrowDate)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap font-semibold">
                        {formatDate(rec.dueDate)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusInfo.badgeClass}`}>
                          {statusInfo.badgeText}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {rec.status === 'active' ? (
                          <button
                            onClick={() => onProcessReturn(rec.borrowCode)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] rounded-lg shadow-xs transition"
                          >
                            Restock & Return
                          </button>
                        ) : (
                          <span className="text-[11px] text-emerald-600 font-medium">Checked In</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Book Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <BookPlus className="w-5 h-5 text-blue-600" />
                <span>Add New Book to College Catalog</span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBook} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Book Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Operating System Concepts"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Author(s) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Silberschatz & Galvin"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    ISBN-13 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    placeholder="978-0131103627"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electronics & Communication">Electronics & Communication</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="Management & Economics">Management & Economics</option>
                    <option value="Mathematics & Basic Sciences">Mathematics & Basic Sciences</option>
                    <option value="Biotechnology & Life Sciences">Biotechnology & Life Sciences</option>
                    <option value="Humanities & Literature">Humanities & Literature</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Total Physical Copies
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={totalCopies}
                    onChange={(e) => setTotalCopies(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Shelf Location (Physical Rack / Shelf)
                </label>
                <input
                  type="text"
                  value={shelfLocation}
                  onChange={(e) => setShelfLocation(e.target.value)}
                  placeholder="e.g. Block A, Rack 04, Shelf 2"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-slate-500 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition"
                >
                  Add Book to Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
