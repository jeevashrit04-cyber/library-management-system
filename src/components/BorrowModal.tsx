import React, { useState } from 'react';
import { Book, User, BorrowRecord } from '../types';
import { generateBorrowCode, formatDate, createReminderEmailPayload } from '../utils/libraryUtils';
import confetti from 'canvas-confetti';
import {
  X,
  Bookmark,
  CheckCircle2,
  Calendar,
  Clock,
  Mail,
  Copy,
  Check,
  Printer,
  Sparkles,
  ShieldCheck,
  MapPin,
  QrCode,
  ArrowRight,
} from 'lucide-react';

interface BorrowModalProps {
  book: Book | null;
  currentUser: User | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmBorrow: (newRecord: BorrowRecord) => void;
  onViewMyLoans: () => void;
}

export const BorrowModal: React.FC<BorrowModalProps> = ({
  book,
  currentUser,
  isOpen,
  onClose,
  onConfirmBorrow,
  onViewMyLoans,
}) => {
  const [loanDays, setLoanDays] = useState<number>(currentUser?.role === 'faculty' ? 30 : 14);
  const [issuedRecord, setIssuedRecord] = useState<BorrowRecord | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !book || !currentUser) return null;

  // Calculate borrow date and due date
  const now = new Date();
  const borrowDateIso = now.toISOString();
  const dueDate = new Date(now.getTime() + loanDays * 24 * 60 * 60 * 1000);
  const dueDateIso = dueDate.toISOString();

  const handleIssueBook = () => {
    const borrowCode = generateBorrowCode();

    const initialRecord: BorrowRecord = {
      id: 'borrow-' + Date.now(),
      borrowCode,
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      userStudentId: currentUser.studentId,
      userDepartment: currentUser.department,
      bookId: book.id,
      bookTitle: book.title,
      bookAuthor: book.author,
      bookIsbn: book.isbn,
      bookCover: book.coverImage,
      shelfLocation: book.shelfLocation,
      borrowDate: borrowDateIso,
      dueDate: dueDateIso,
      returnDate: null,
      status: 'active',
      renewCount: 0,
      maxRenews: currentUser.role === 'faculty' ? 3 : 2,
      fineAmount: 0,
      notes: `Checked out for ${loanDays} days.`,
      alerts: [],
    };

    // Create automated initial confirmation and schedule simulated alert
    const issueConfirmationAlert = createReminderEmailPayload(initialRecord, 'borrow_confirmation');
    initialRecord.alerts = [issueConfirmationAlert];

    // Trigger celebratory confetti
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6'],
      });
    } catch {
      // ignore
    }

    setIssuedRecord(initialRecord);
    onConfirmBorrow(initialRecord);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = () => {
    setIssuedRecord(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl relative"
        id="borrow-modal-card"
      >
        {/* Modal Close */}
        <button
          id="btn-close-borrow-modal"
          onClick={handleClose}
          className="absolute top-4 right-4 z-10 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {!issuedRecord ? (
          /* Step 1: Confirm Borrowing & Terms */
          <div>
            {/* Header */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-1">
                <Bookmark className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Book Borrow Checkout</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Issue Book & Generate Unique Code
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Verify your details and select the loan return period below.
              </p>
            </div>

            {/* Content */}
            <div className="p-6 space-y-5">
              {/* Selected Book Summary */}
              <div className="flex gap-4 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/80 items-center">
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="w-14 h-20 object-contain rounded drop-shadow bg-white dark:bg-slate-900 p-1"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                    {book.department}
                  </span>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                    {book.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    By {book.author}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                    <span className="font-mono">ISBN: {book.isbn}</span>
                    <span>•</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                      {book.availableCopies} available
                    </span>
                  </div>
                </div>
              </div>

              {/* Borrower Details Card */}
              <div className="p-3.5 bg-blue-50/70 dark:bg-blue-950/30 rounded-xl border border-blue-200 dark:border-blue-900/50 text-xs space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-blue-900 dark:text-blue-200">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>Registered Borrower Information</span>
                  </span>
                  <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-blue-200 dark:bg-blue-900 text-blue-800 dark:text-blue-200 uppercase">
                    {currentUser.role}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-slate-700 dark:text-slate-300 pt-1">
                  <div>
                    <span className="text-slate-400">Name:</span> <span className="font-medium">{currentUser.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Student/Roll ID:</span> <span className="font-mono font-medium">{currentUser.studentId}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400">Alert Email:</span>{' '}
                    <span className="font-medium text-blue-700 dark:text-blue-300 underline">{currentUser.email}</span>
                  </div>
                </div>
              </div>

              {/* Loan Duration Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Select Loan Duration
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[7, 14, 30].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setLoanDays(days)}
                      className={`p-2.5 rounded-xl border text-center transition ${
                        loanDays === days
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="text-sm font-bold">{days} Days</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {days === 14 ? 'Standard' : days === 30 ? 'Extended' : 'Short Loan'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Due Date & Email Alert Schedule Preview */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-500" />
                    <span>Borrow Date:</span>
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {formatDate(borrowDateIso)} (Today)
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-rose-500" />
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Return Due Date:</span>
                  </span>
                  <span className="font-bold text-sm text-blue-600 dark:text-blue-400">
                    {formatDate(dueDateIso)} (in {loanDays} days)
                  </span>
                </div>

                <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 pt-1">
                  <Mail className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-slate-800 dark:text-slate-200">Automated Email Alert Reminders:</span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      System will automatically send return reminders to <span className="font-medium text-slate-700 dark:text-slate-300">{currentUser.email}</span> <strong>3 days</strong> and <strong>1 day</strong> prior to {formatDate(dueDateIso)}.
                    </p>
                  </div>
                </div>
              </div>
            </div>            {/* Footer Actions */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                id="btn-confirm-checkout-issue"
                onClick={handleIssueBook}
                className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 text-xs font-semibold rounded-xl shadow-xs transition flex items-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Confirm Borrow & Issue Code</span>
              </button>
            </div>
          </div>
        ) : (
          /* Step 2: Digital Loan Pass & Borrow Pass Confirmation */
          <div className="animate-scaleIn">
            <div className="p-6 text-center border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center mx-auto mb-2 shadow-xs">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Book Successfully Issued
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your unique borrow transaction tracking code has been recorded.
              </p>
            </div>

            <div className="p-6 space-y-4">
              {/* Unique Borrow Code Display Box */}
              <div className="p-4 rounded-xl bg-slate-900 text-white border border-slate-800 shadow-sm text-center relative overflow-hidden">
                <div className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-1">
                  Unique Borrow Tracking Code
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-bold tracking-widest text-emerald-400 py-1 select-all">
                  {issuedRecord.borrowCode}
                </div>

                <div className="flex items-center justify-center gap-2 mt-2">
                  <button
                    onClick={() => handleCopyCode(issuedRecord.borrowCode)}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition flex items-center gap-1.5 border border-slate-700"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                  <span className="text-[11px] text-slate-400">
                    (Present this code upon return)
                  </span>
                </div>
              </div>

              {/* Key Details Summary */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 text-[11px] block">Book Title</span>
                  <span className="font-semibold text-slate-900 dark:text-white truncate block mt-0.5">
                    {issuedRecord.bookTitle}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 text-[11px] block">Shelf Location</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate block mt-0.5">
                    {issuedRecord.shelfLocation}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 text-[11px] block">Borrow Date</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200 mt-0.5 block">
                    {formatDate(issuedRecord.borrowDate)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-blue-600 dark:text-blue-400 text-[11px] font-semibold block">Return Due Date</span>
                  <span className="font-bold text-slate-900 dark:text-white mt-0.5 block">
                    {formatDate(issuedRecord.dueDate)}
                  </span>
                </div>
              </div>

              {/* Email Alert Confirmation Notification */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-start gap-2.5 text-xs text-slate-800 dark:text-slate-200">
                <Mail className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Email Alert Scheduled</span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    A confirmation receipt was dispatched to <strong>{issuedRecord.userEmail}</strong>. Reminder alerts will follow 3 days and 1 day prior to the return due date.
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                onClick={handleClose}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                Back to Catalog
              </button>

              <button
                id="btn-goto-my-loans"
                onClick={() => {
                  handleClose();
                  onViewMyLoans();
                }}
                className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 text-xs font-semibold rounded-xl shadow-xs transition flex items-center gap-1.5"
              >
                <span>View My Borrowed Books</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
