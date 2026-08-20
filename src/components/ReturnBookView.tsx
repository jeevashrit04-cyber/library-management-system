import React, { useState, useEffect } from 'react';
import { BorrowRecord, Book, User } from '../types';
import { formatDate, formatDateTime, getDueStatusInfo } from '../utils/libraryUtils';
import {
  QrCode,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Calendar,
  DollarSign,
  User as UserIcon,
  BookOpen,
  ArrowRight,
  Printer,
  ShieldCheck,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReturnBookViewProps {
  borrows: BorrowRecord[];
  books: Book[];
  currentUser: User | null;
  initialCode?: string;
  onProcessReturn: (borrowCode: string) => void;
}

export const ReturnBookView: React.FC<ReturnBookViewProps> = ({
  borrows,
  books,
  currentUser,
  initialCode = '',
  onProcessReturn,
}) => {
  const [inputCode, setInputCode] = useState(initialCode);
  const [selectedRecord, setSelectedRecord] = useState<BorrowRecord | null>(null);
  const [returnSuccessReceipt, setReturnSuccessReceipt] = useState<BorrowRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Synchronize initial code when navigated from My Loans
  useEffect(() => {
    if (initialCode) {
      setInputCode(initialCode);
      lookupCode(initialCode);
    }
  }, [initialCode, borrows]);

  const lookupCode = (code: string) => {
    setErrorMessage('');
    const clean = code.trim().toUpperCase();
    if (!clean) {
      setSelectedRecord(null);
      return;
    }

    const found = borrows.find((b) => b.borrowCode.toUpperCase() === clean);
    if (found) {
      setSelectedRecord(found);
    } else {
      setSelectedRecord(null);
      setErrorMessage(`No borrow record found matching code "${clean}". Please verify your code.`);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupCode(inputCode);
  };

  const handleConfirmReturn = () => {
    if (!selectedRecord) return;
    
    // Process return
    onProcessReturn(selectedRecord.borrowCode);
    
    // Update local preview
    const updated: BorrowRecord = {
      ...selectedRecord,
      status: 'returned',
      returnDate: new Date().toISOString(),
    };
    setReturnSuccessReceipt(updated);

    try {
      confetti({
        particleCount: 70,
        spread: 50,
        origin: { y: 0.6 },
        colors: ['#10b981', '#3b82f6'],
      });
    } catch {
      // ignore
    }
  };

  const handleReset = () => {
    setInputCode('');
    setSelectedRecord(null);
    setReturnSuccessReceipt(null);
    setErrorMessage('');
  };

  // Get active borrows for quick selection
  const userActiveBorrows = borrows.filter(
    (b) => b.status === 'active' && (!currentUser || currentUser.role === 'librarian' || b.userId === currentUser.id)
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Book Return & Return Date Verification Desk
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Enter your unique borrow tracking code to check scheduled return dates, calculate late fees, and process instant return check-ins.
            </p>
          </div>
        </div>

        {/* Code Input Form */}
        <form onSubmit={handleSearchSubmit} className="mt-6">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
            Enter Unique Borrow Tracking Code (e.g. LIB-2026-89412X)
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <QrCode className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                id="input-borrow-code-search"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                placeholder="LIB-2026-XXXXXX"
                className="w-full pl-10 pr-4 py-2 text-sm font-mono uppercase font-bold tracking-wider bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-1 focus:ring-blue-500 focus:outline-none text-slate-900 dark:text-white shadow-2xs"
              />
            </div>
            <button
              type="submit"
              id="btn-verify-borrow-code"
              className="px-5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 font-semibold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Verify & Inspect Code</span>
            </button>
          </div>
        </form>

        {/* Quick Pick from Active Loans */}
        {userActiveBorrows.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Or Select from Your Active Loans:
            </span>
            <div className="flex flex-wrap gap-2">
              {userActiveBorrows.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setInputCode(b.borrowCode);
                    lookupCode(b.borrowCode);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-blue-500 text-left transition text-xs flex items-center gap-2"
                >
                  <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{b.borrowCode}</span>
                  <span className="text-slate-600 dark:text-slate-300 truncate max-w-[150px]">{b.bookTitle}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="mt-4 p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-xl text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Return Success Receipt */}
      {returnSuccessReceipt && (
        <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 rounded-2xl p-6 sm:p-8 shadow-lg text-emerald-950 dark:text-emerald-100 animate-scaleIn">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
              <Check className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-emerald-900 dark:text-emerald-200">
                Book Returned Successfully!
              </h3>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                Official Return Transaction Receipt #RTN-{Date.now().toString().slice(-6)}
              </p>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-900 text-slate-800 dark:text-slate-200 text-xs space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400">Book Name:</span>
                <div className="font-bold text-sm text-slate-900 dark:text-white">{returnSuccessReceipt.bookTitle}</div>
              </div>
              <div>
                <span className="text-slate-400">Borrow Code:</span>
                <div className="font-mono font-bold text-blue-600 dark:text-blue-400">{returnSuccessReceipt.borrowCode}</div>
              </div>
              <div>
                <span className="text-slate-400">Borrower:</span>
                <div className="font-medium">{returnSuccessReceipt.userName} ({returnSuccessReceipt.userStudentId})</div>
              </div>
              <div>
                <span className="text-slate-400">Return Timestamp:</span>
                <div className="font-medium text-emerald-600 dark:text-emerald-400">{formatDateTime(returnSuccessReceipt.returnDate!)}</div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
              <span>Book copy availability incremented in catalog.</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Status: Returned & Restocked</span>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg transition"
            >
              Return Another Book
            </button>
          </div>
        </div>
      )}

      {/* Code Inspection & Return Confirmation Card */}
      {selectedRecord && !returnSuccessReceipt && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-md animate-fadeIn">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Loan Inspection Record
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Code: <span className="font-mono text-blue-600 dark:text-blue-400">{selectedRecord.borrowCode}</span></span>
              </h2>
            </div>

            {/* Status Pill */}
            {(() => {
              const statusInfo = getDueStatusInfo(selectedRecord.dueDate, selectedRecord.returnDate);
              return (
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusInfo.badgeClass}`}>
                  {statusInfo.badgeText}
                </span>
              );
            })()}
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Book Details */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Book Information
              </h4>
              <div className="flex gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/60">
                <img
                  src={selectedRecord.bookCover}
                  alt={selectedRecord.bookTitle}
                  className="w-16 h-24 object-contain rounded bg-white dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800 shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="space-y-1 min-w-0">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                    {selectedRecord.bookTitle}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    By {selectedRecord.bookAuthor}
                  </p>
                  <p className="text-xs font-mono text-slate-400">
                    ISBN: {selectedRecord.bookIsbn}
                  </p>
                  <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                    Shelf: {selectedRecord.shelfLocation}
                  </p>
                </div>
              </div>
            </div>

            {/* Borrower & Return Schedule */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Borrower & Due Date Schedule
              </h4>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500 dark:text-slate-400">Borrower:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {selectedRecord.userName} ({selectedRecord.userStudentId})
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500 dark:text-slate-400">Email:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {selectedRecord.userEmail}
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500 dark:text-slate-400">Borrow Date:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {formatDate(selectedRecord.borrowDate)}
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Scheduled Return Due Date:</span>
                  <span className="font-bold text-sm text-blue-600 dark:text-blue-400">
                    {formatDate(selectedRecord.dueDate)}
                  </span>
                </div>

                {/* Overdue / Fine evaluation */}
                {(() => {
                  const statusInfo = getDueStatusInfo(selectedRecord.dueDate, selectedRecord.returnDate);
                  return (
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-slate-500 dark:text-slate-400">Late Overdue Fine:</span>
                      <span className={`font-bold ${statusInfo.fineAmount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                        {statusInfo.fineAmount > 0 ? `$${statusInfo.fineAmount.toFixed(2)} (${Math.abs(statusInfo.daysDiff)} days late)` : '$0.00 (On Time)'}
                      </span>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <button
              onClick={handleReset}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              Clear & Search Another
            </button>

            {selectedRecord.status !== 'returned' ? (
              <button
                id="btn-confirm-return-final"
                onClick={handleConfirmReturn}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl shadow-md shadow-emerald-600/30 transition flex items-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>Confirm Check-in & Restock Book</span>
              </button>
            ) : (
              <div className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>This book was already returned on {formatDate(selectedRecord.returnDate!)}.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
