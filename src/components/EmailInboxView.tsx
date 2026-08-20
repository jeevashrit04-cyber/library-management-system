import React, { useState } from 'react';
import { EmailAlertLog, BorrowRecord, User } from '../types';
import { formatDate, formatDateTime } from '../utils/libraryUtils';
import {
  Mail,
  Send,
  CheckCircle2,
  Clock,
  AlertTriangle,
  BookOpen,
  Calendar,
  Sparkles,
  Inbox,
  ShieldCheck,
  Building,
  User as UserIcon,
  Search,
} from 'lucide-react';

interface EmailInboxViewProps {
  emailLogs: EmailAlertLog[];
  currentUser: User | null;
  borrows: BorrowRecord[];
  onTriggerSimulatedEmail: (borrowRecord: BorrowRecord, type: EmailAlertLog['alertType']) => void;
}

export const EmailInboxView: React.FC<EmailInboxViewProps> = ({
  emailLogs,
  currentUser,
  borrows,
  onTriggerSimulatedEmail,
}) => {
  const [selectedEmail, setSelectedEmail] = useState<EmailAlertLog | null>(
    emailLogs.length > 0 ? emailLogs[0] : null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLoanForManualAlert, setSelectedLoanForManualAlert] = useState<string>('');
  const [alertTypeToTrigger, setAlertTypeToTrigger] = useState<EmailAlertLog['alertType']>('3_days_reminder');

  // Filter logs for current user or all if librarian
  const userLogs = emailLogs.filter((log) => {
    if (!currentUser) return true;
    if (currentUser.role === 'librarian') return true;
    return log.recipientEmail.toLowerCase() === currentUser.email.toLowerCase();
  });

  const filteredLogs = userLogs.filter((log) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      log.subject.toLowerCase().includes(q) ||
      log.bookTitle.toLowerCase().includes(q) ||
      log.borrowCode.toLowerCase().includes(q) ||
      log.recipientEmail.toLowerCase().includes(q)
    );
  });

  const activeLoans = borrows.filter((b) => b.status === 'active');

  const handleManualDispatch = () => {
    if (!selectedLoanForManualAlert) return;
    const targetLoan = borrows.find((b) => b.id === selectedLoanForManualAlert);
    if (targetLoan) {
      onTriggerSimulatedEmail(targetLoan, alertTypeToTrigger);
    }
  };

  const getAlertBadge = (type: EmailAlertLog['alertType']) => {
    switch (type) {
      case '3_days_reminder':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">3 Days Reminder</span>;
      case '1_day_reminder':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-800 border border-orange-300">1 Day Urgent Reminder</span>;
      case 'due_today':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">Due Today</span>;
      case 'overdue_notice':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 border border-red-300">Overdue Notice</span>;
      case 'borrow_confirmation':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">Issue Confirmation</span>;
      case 'return_confirmation':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">Return Receipt</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">Notice</span>;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Automated Due Date Email Alert Dispatcher & Inbox
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Live simulation of email reminders sent before book return due dates to <span className="font-semibold text-slate-700 dark:text-slate-300">{currentUser?.email || 'registered students'}</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Alert Simulator Dispatcher Bar */}
        <div className="mt-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
            <span>Interactive Email Alert Simulator (Test Live Dispatch)</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
            {/* Select Active Loan */}
            <select
              value={selectedLoanForManualAlert}
              onChange={(e) => setSelectedLoanForManualAlert(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white shadow-2xs"
            >
              <option value="">-- Choose an Active Book Loan to Send Alert for --</option>
              {activeLoans.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.bookTitle} (Code: {b.borrowCode} • Due: {formatDate(b.dueDate)})
                </option>
              ))}
            </select>

            {/* Alert Type */}
            <select
              value={alertTypeToTrigger}
              onChange={(e) => setAlertTypeToTrigger(e.target.value as EmailAlertLog['alertType'])}
              className="px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white shadow-2xs"
            >
              <option value="3_days_reminder">⏰ 3 Days Before Due Date Reminder</option>
              <option value="1_day_reminder">⚠️ 1 Day Before Due Date Urgent Reminder</option>
              <option value="due_today">🚨 Due Today Action Notice</option>
              <option value="overdue_notice">🔴 Overdue & Fine Notice</option>
            </select>

            {/* Send Button */}
            <button
              onClick={handleManualDispatch}
              disabled={!selectedLoanForManualAlert}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-1.5 shadow-xs ${
                selectedLoanForManualAlert
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 cursor-pointer'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Dispatch Test Alert</span>
            </button>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Mail List & Full Email Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Email List (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col h-[640px]">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Inbox className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Inbox Logs ({filteredLogs.length})
              </span>
            </div>
            <span className="text-[11px] text-slate-400">Delivered via SMTP Gateway</span>
          </div>

          {/* Search */}
          <div className="p-3 border-b border-slate-100 dark:border-slate-800">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search subject, book, or code..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {filteredLogs.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No email notifications found.
              </div>
            ) : (
              filteredLogs.map((log) => {
                const isSelected = selectedEmail?.id === log.id;
                return (
                  <div
                    key={log.id}
                    onClick={() => setSelectedEmail(log)}
                    className={`p-3.5 cursor-pointer transition text-left ${
                      isSelected
                        ? 'bg-blue-50/80 dark:bg-blue-950/40 border-l-4 border-blue-600'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {log.recipientName} ({log.recipientEmail})
                      </span>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">
                        {formatDate(log.sentAt)}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug line-clamp-1">
                      {log.subject}
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-1">
                      Book: {log.bookTitle} • Code: {log.borrowCode}
                    </p>

                    <div className="mt-2 flex items-center justify-between">
                      {getAlertBadge(log.alertType)}
                      <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Delivered</span>
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Full Email View (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm min-h-[640px] flex flex-col">
          {selectedEmail ? (
            <div className="flex-1 flex flex-col">
              {/* Email Client Header */}
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    {getAlertBadge(selectedEmail.alertType)}
                    <span className="text-xs font-mono text-slate-400">Code: {selectedEmail.borrowCode}</span>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {formatDateTime(selectedEmail.sentAt)}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {selectedEmail.subject}
                </h2>

                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800/80 text-xs space-y-1 text-slate-600 dark:text-slate-300">
                  <div>
                    <span className="text-slate-400">From:</span> <strong>Athena College Library System</strong> &lt;library-notifications@college.edu&gt;
                  </div>
                  <div>
                    <span className="text-slate-400">To:</span> <strong>{selectedEmail.recipientName}</strong> &lt;{selectedEmail.recipientEmail}&gt;
                  </div>
                  <div>
                    <span className="text-slate-400">Target Return Date:</span> <strong className="text-blue-600 dark:text-blue-400">{formatDate(selectedEmail.dueDate)}</strong>
                  </div>
                </div>
              </div>

              {/* Rendered HTML/Email Body */}
              <div className="p-6 flex-1 bg-white dark:bg-slate-950/40">
                {/* Official College Header Letterhead */}
                <div className="p-4 rounded-xl bg-slate-900 text-white flex items-center justify-between mb-5 border border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-xs">
                      <Building className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs tracking-tight">ATHENA UNIVERSITY CENTRAL LIBRARY</div>
                      <div className="text-[10px] text-slate-400">Circulation & Lending Services Office</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-mono text-blue-400">NOTIFICATION DISPATCH</div>
                  </div>
                </div>

                {/* Email text */}
                <div className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed font-sans bg-slate-50 dark:bg-slate-900/60 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
                  {selectedEmail.content}
                </div>

                {/* Return Instructions Box in Email */}
                <div className="mt-5 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 text-xs text-blue-950 dark:text-blue-200 space-y-1.5">
                  <div className="font-bold flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span>How to Return Your Book:</span>
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-700 dark:text-slate-300 text-[11px]">
                    <li>Present your unique borrow code <strong>{selectedEmail.borrowCode}</strong> at the circulation counter.</li>
                    <li>Or drop in the 24/7 Smart Return Drop Box located at Library Gate 2.</li>
                    <li>Renewals can be submitted online if no other student has placed a hold.</li>
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 my-auto">
              <Mail className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p>Select an email alert from the left to view its contents.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
