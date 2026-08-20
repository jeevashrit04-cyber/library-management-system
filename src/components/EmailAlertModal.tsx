import React, { useState } from 'react';
import { BorrowRecord, EmailAlertLog } from '../types';
import { formatDate, formatDateTime, getDueStatusInfo, createReminderEmailPayload } from '../utils/libraryUtils';
import { X, Mail, Send, CheckCircle2, Clock, Calendar, QrCode, Building, AlertTriangle } from 'lucide-react';

interface EmailAlertModalProps {
  record: BorrowRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onSendAlert: (newAlert: EmailAlertLog) => void;
}

export const EmailAlertModal: React.FC<EmailAlertModalProps> = ({
  record,
  isOpen,
  onClose,
  onSendAlert,
}) => {
  const [selectedType, setSelectedType] = useState<EmailAlertLog['alertType']>('3_days_reminder');
  const [customMessage, setCustomMessage] = useState('');
  const [dispatchedSuccess, setDispatchedSuccess] = useState(false);

  if (!isOpen || !record) return null;

  const statusInfo = getDueStatusInfo(record.dueDate, record.returnDate);

  const handleDispatch = () => {
    const alertPayload = createReminderEmailPayload(record, selectedType, customMessage || undefined);
    onSendAlert(alertPayload);
    setDispatchedSuccess(true);
    setTimeout(() => {
      setDispatchedSuccess(false);
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl relative"
        id="email-alert-dispatch-modal"
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 mb-1">
            <Mail className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Automated Email Notification Desk</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Dispatch Due Date Email Reminder
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Preview and send an automated email alert for this active loan.
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Target Loan Summary */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 dark:text-white text-sm truncate max-w-[280px]">
                {record.bookTitle}
              </span>
              <span className="font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                {record.borrowCode}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-300 pt-1">
              <div>
                <span className="text-slate-400">Recipient:</span> <span className="font-medium">{record.userName}</span>
              </div>
              <div>
                <span className="text-slate-400">Target Email:</span> <span className="font-medium underline">{record.userEmail}</span>
              </div>
              <div>
                <span className="text-slate-400">Borrow Date:</span> <span>{formatDate(record.borrowDate)}</span>
              </div>
              <div>
                <span className="text-slate-400">Return Due Date:</span> <strong className="text-blue-600 dark:text-blue-400">{formatDate(record.dueDate)}</strong>
              </div>
            </div>
          </div>

          {/* Select Alert Scenario */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Select Reminder Alert Type:
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setSelectedType('3_days_reminder')}
                className={`p-2.5 rounded-xl border text-left transition ${
                  selectedType === '3_days_reminder'
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-semibold'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="font-bold">⏰ 3 Days Before Due Date</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">Standard advance reminder</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedType('1_day_reminder')}
                className={`p-2.5 rounded-xl border text-left transition ${
                  selectedType === '1_day_reminder'
                    ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/40 text-orange-900 dark:text-orange-200 font-semibold'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="font-bold">⚠️ 1 Day Before Due Date</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">Urgent tomorrow due notice</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedType('due_today')}
                className={`p-2.5 rounded-xl border text-left transition ${
                  selectedType === 'due_today'
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 font-semibold'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="font-bold">🚨 Due Today Notice</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">Same-day return request</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedType('overdue_notice')}
                className={`p-2.5 rounded-xl border text-left transition ${
                  selectedType === 'overdue_notice'
                    ? 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200 font-semibold'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="font-bold">🔴 Overdue & Fine Notice</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">Late fee warning notice</div>
              </button>
            </div>
          </div>

          {/* Email Preview Snippet */}
          <div>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Live Rendered Email Subject:
            </span>
            <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
              {selectedType === '3_days_reminder'
                ? `📚 Library Reminder: 3 Days Left to Return "${record.bookTitle}"`
                : selectedType === '1_day_reminder'
                ? `⚠️ Urgent: "${record.bookTitle}" is Due Tomorrow [Code: ${record.borrowCode}]`
                : selectedType === 'due_today'
                ? `⏰ ACTION REQUIRED: Book Due Today - "${record.bookTitle}"`
                : `🔴 OVERDUE NOTICE: "${record.bookTitle}" - Immediate Action Required`}
            </div>
          </div>

          {dispatchedSuccess && (
            <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Email alert dispatched successfully to {record.userEmail}!</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            Cancel
          </button>

          <button
            id="btn-dispatch-single-alert"
            onClick={handleDispatch}
            disabled={dispatchedSuccess}
            className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-md shadow-amber-600/30 transition flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>Send Alert to {record.userEmail}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
