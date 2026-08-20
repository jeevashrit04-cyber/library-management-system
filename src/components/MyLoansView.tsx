import React, { useState } from 'react';
import { BorrowRecord, User } from '../types';
import { formatDate, formatDateTime, getDueStatusInfo } from '../utils/libraryUtils';
import {
  Clock,
  Calendar,
  Copy,
  Check,
  AlertTriangle,
  CheckCircle2,
  Mail,
  RefreshCw,
  ArrowRight,
  BookOpen,
  MapPin,
  FileText,
  Search,
  Sparkles,
  QrCode,
  ExternalLink,
} from 'lucide-react';

interface MyLoansViewProps {
  currentUser: User;
  borrows: BorrowRecord[];
  onRenewLoan: (borrowId: string) => void;
  onInitiateReturn: (borrowCode: string) => void;
  onTriggerEmailAlert: (record: BorrowRecord) => void;
  onViewEmailDetail: (record: BorrowRecord) => void;
  onBrowseCatalog: () => void;
}

export const MyLoansView: React.FC<MyLoansViewProps> = ({
  currentUser,
  borrows,
  onRenewLoan,
  onInitiateReturn,
  onTriggerEmailAlert,
  onViewEmailDetail,
  onBrowseCatalog,
}) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'due_soon' | 'overdue' | 'returned'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Filter records belonging to the current logged in user (or all if librarian)
  const userBorrows = borrows.filter(
    (b) => b.userId === currentUser.id || currentUser.role === 'librarian'
  );

  const activeBorrows = userBorrows.filter((b) => b.status === 'active');
  const overdueBorrows = userBorrows.filter((b) => {
    if (b.status === 'returned') return false;
    const statusInfo = getDueStatusInfo(b.dueDate, b.returnDate);
    return statusInfo.status === 'overdue';
  });
  const dueSoonBorrows = userBorrows.filter((b) => {
    if (b.status === 'returned') return false;
    const statusInfo = getDueStatusInfo(b.dueDate, b.returnDate);
    return statusInfo.status === 'due_soon' || statusInfo.status === 'due_today';
  });
  const returnedBorrows = userBorrows.filter((b) => b.status === 'returned');

  const filteredList = userBorrows.filter((b) => {
    const statusInfo = getDueStatusInfo(b.dueDate, b.returnDate);
    
    // Filter matching
    if (filter === 'active' && b.status !== 'active') return false;
    if (filter === 'due_soon' && !(statusInfo.status === 'due_soon' || statusInfo.status === 'due_today')) return false;
    if (filter === 'overdue' && statusInfo.status !== 'overdue') return false;
    if (filter === 'returned' && b.status !== 'returned') return false;

    // Search query matching
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = b.bookTitle.toLowerCase().includes(q);
      const matchAuthor = b.bookAuthor.toLowerCase().includes(q);
      const matchCode = b.borrowCode.toLowerCase().includes(q);
      const matchIsbn = b.bookIsbn.toLowerCase().includes(q);
      return matchTitle || matchAuthor || matchCode || matchIsbn;
    }

    return true;
  });

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Overview Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-800 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                <span>Return Date Tracking & Due Date Alerts</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                My Borrowed Books & Active Loans
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
                Check scheduled return dates, copy unique borrow tracking codes, trigger automated email reminders, and renew active loans.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                id="btn-loans-browse-catalog"
                onClick={onBrowseCatalog}
                className="px-3.5 py-2 bg-white text-slate-900 hover:bg-slate-100 text-xs font-semibold rounded-xl transition flex items-center gap-2 shadow-xs"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Browse Catalog</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800">
            <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/60">
              <span className="text-slate-400 text-[11px]">Active Issued Books</span>
              <div className="text-2xl font-bold text-white mt-0.5">{activeBorrows.length}</div>
            </div>

            <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/60">
              <span className="text-amber-400 text-[11px] font-medium">Due in ≤ 3 Days</span>
              <div className="text-2xl font-bold text-amber-400 mt-0.5">{dueSoonBorrows.length}</div>
            </div>

            <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/60">
              <span className="text-rose-400 text-[11px] font-medium">Overdue Loans</span>
              <div className="text-2xl font-bold text-rose-400 mt-0.5">{overdueBorrows.length}</div>
            </div>

            <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/60">
              <span className="text-emerald-400 text-[11px] font-medium">Returned on Time</span>
              <div className="text-2xl font-bold text-emerald-400 mt-0.5">{returnedBorrows.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Search Control Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              filter === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All Records ({userBorrows.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              filter === 'active'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Active ({activeBorrows.length})
          </button>
          <button
            onClick={() => setFilter('due_soon')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              filter === 'due_soon'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Due Soon ({dueSoonBorrows.length})
          </button>
          <button
            onClick={() => setFilter('overdue')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              filter === 'overdue'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Overdue ({overdueBorrows.length})
          </button>
          <button
            onClick={() => setFilter('returned')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              filter === 'returned'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Returned ({returnedBorrows.length})
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by book, code, or ISBN..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-1 focus:ring-blue-500 focus:outline-none text-slate-900 dark:text-white shadow-2xs"
          />
        </div>
      </div>

      {/* Borrow Records List */}
      {filteredList.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8">
          <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No Borrow Records Found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1 mb-4">
            {searchQuery ? 'No records match your search query.' : 'You have no books matching this filter.'}
          </p>
          <button
            onClick={onBrowseCatalog}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow-sm"
          >
            Explore Available Books
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredList.map((record) => {
            const statusInfo = getDueStatusInfo(record.dueDate, record.returnDate);
            const isDueSoon = statusInfo.status === 'due_soon' || statusInfo.status === 'due_today';
            const isOverdue = statusInfo.status === 'overdue';
            const isReturned = record.status === 'returned';

            return (
              <div
                key={record.id}
                id={`loan-card-${record.id}`}
                className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 shadow-sm transition-all ${
                  isOverdue
                    ? 'border-rose-300 dark:border-rose-800/80 bg-rose-50/10 dark:bg-rose-950/10'
                    : isDueSoon
                    ? 'border-amber-300 dark:border-amber-800/80 bg-amber-50/10 dark:bg-amber-950/10'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-col lg:flex-row gap-5 items-start lg:items-center justify-between">
                  {/* Left: Book & Code info */}
                  <div className="flex gap-4 items-start flex-1 min-w-0">
                    <img
                      src={record.bookCover}
                      alt={record.bookTitle}
                      className="w-16 h-24 object-contain rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800 shrink-0"
                      referrerPolicy="no-referrer"
                    />

                    <div className="space-y-1.5 min-w-0 flex-1">
                      {/* Top Badges */}
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Unique Borrow Tracking Code */}
                        <div className="flex items-center gap-1.5 bg-slate-900 text-white dark:bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-700 shadow-xs">
                          <QrCode className="w-3.5 h-3.5 text-blue-400" />
                          <span className="font-mono text-xs font-bold tracking-wider text-blue-300">
                            {record.borrowCode}
                          </span>
                          <button
                            onClick={() => handleCopyCode(record.borrowCode)}
                            className="text-slate-400 hover:text-white p-0.5 ml-1 transition"
                            title="Copy Unique Borrow Code"
                          >
                            {copiedCode === record.borrowCode ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>

                        {/* Status Badge */}
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusInfo.badgeClass}`}>
                          {statusInfo.badgeText}
                        </span>

                        {record.renewCount > 0 && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                            Renewed {record.renewCount}x
                          </span>
                        )}
                      </div>

                      {/* Title & Author */}
                      <h3 className="font-bold text-slate-900 dark:text-white text-base leading-snug truncate">
                        {record.bookTitle}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        By <span className="font-medium">{record.bookAuthor}</span> • <span className="font-mono text-[11px]">ISBN: {record.bookIsbn}</span>
                      </p>

                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span className="text-[11px]">Shelf Location: <strong className="text-slate-700 dark:text-slate-300">{record.shelfLocation}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Middle: Date Timeline */}
                  <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/60 w-full lg:w-auto text-xs shrink-0">
                    <div>
                      <span className="text-slate-400 text-[10px] block font-medium uppercase">Borrowed Date</span>
                      <div className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{formatDate(record.borrowDate)}</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 text-[10px] block font-medium uppercase">
                        {isReturned ? 'Returned Date' : 'Return Due Date'}
                      </span>
                      <div className="flex items-center gap-1 font-bold text-slate-900 dark:text-white mt-0.5">
                        <Clock className={`w-3.5 h-3.5 ${isOverdue ? 'text-rose-500' : isDueSoon ? 'text-amber-500' : 'text-blue-500'}`} />
                        <span className={isOverdue ? 'text-rose-600 dark:text-rose-400' : isDueSoon ? 'text-amber-600 dark:text-amber-400' : 'text-blue-600 dark:text-blue-400'}>
                          {isReturned ? formatDate(record.returnDate!) : formatDate(record.dueDate)}
                        </span>
                      </div>
                    </div>

                    {/* Email alert sent counter badge */}
                    <div className="col-span-2 pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Mail className="w-3 h-3 text-amber-500" />
                        <span>Email Alerts Sent: <strong>{record.alerts.length}</strong></span>
                      </span>
                      <button
                        onClick={() => onViewEmailDetail(record)}
                        className="text-blue-600 dark:text-blue-400 hover:underline font-medium text-[11px] flex items-center gap-1"
                      >
                        <span>View Sent Logs</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex flex-row lg:flex-col gap-2 w-full lg:w-44 shrink-0">
                    {!isReturned ? (
                      <>
                        <button
                          id={`btn-return-action-${record.borrowCode}`}
                          onClick={() => onInitiateReturn(record.borrowCode)}
                          className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-sm shadow-emerald-600/30 transition flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Return Book</span>
                        </button>

                        <button
                          id={`btn-trigger-alert-${record.borrowCode}`}
                          onClick={() => onTriggerEmailAlert(record)}
                          className="flex-1 py-2 px-3 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/40 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5"
                          title="Simulate / Send Email Alert Reminder"
                        >
                          <Mail className="w-3.5 h-3.5 text-amber-600" />
                          <span>Send Email Alert</span>
                        </button>

                        {record.renewCount < record.maxRenews && (
                          <button
                            onClick={() => onRenewLoan(record.id)}
                            className="flex-1 py-1.5 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium rounded-xl transition flex items-center justify-center gap-1 border border-slate-200 dark:border-slate-700"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Renew (+7 Days)</span>
                          </button>
                        )}
                      </>
                    ) : (
                      <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-center">
                        <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Check-in Complete</span>
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          {formatDateTime(record.returnDate!)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
