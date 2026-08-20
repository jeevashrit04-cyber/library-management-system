import React from 'react';
import { User, BorrowRecord } from '../types';
import { X, Award, QrCode, BookOpen, ShieldCheck, Printer, Calendar } from 'lucide-react';

interface DigitalCardModalProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  activeLoansCount: number;
}

export const DigitalCardModal: React.FC<DigitalCardModalProps> = ({
  user,
  isOpen,
  onClose,
  activeLoansCount,
}) => {
  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl relative"
        id="digital-id-card-modal"
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 text-slate-400 hover:text-slate-200 p-1.5 rounded-full hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Smart Card Visual */}
        <div className="p-6">
          <div className="text-center mb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Official University Credential
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Digital Library Membership Card
            </h3>
          </div>

          {/* Physical Card Layout */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white p-6 shadow-2xl border border-indigo-500/30 relative overflow-hidden">
            {/* Hologram aesthetic accent */}
            <div className="absolute top-0 right-0 w-36 h-36 bg-blue-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>

            {/* Header */}
            <div className="flex items-center justify-between border-b border-indigo-400/20 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-md">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-extrabold tracking-wider">ATHENA UNIVERSITY</div>
                  <div className="text-[9px] text-blue-300">Central Library Circulation</div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-blue-500/20 text-blue-300 border border-blue-400/30">
                {user.role}
              </span>
            </div>

            {/* User Info & Photo */}
            <div className="flex items-center gap-4">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-16 h-16 rounded-xl object-cover border-2 border-indigo-400/50 shadow-md bg-slate-800"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-blue-600 flex items-center justify-center text-xl font-bold text-white border-2 border-indigo-400/50">
                  {user.name.charAt(0)}
                </div>
              )}

              <div className="flex-1 min-w-0">
                <h4 className="font-extrabold text-base text-white truncate">
                  {user.name}
                </h4>
                <div className="text-xs text-indigo-200 truncate mt-0.5">
                  {user.department}
                </div>
                <div className="text-[11px] font-mono text-blue-300 mt-1">
                  ID: {user.studentId}
                </div>
              </div>
            </div>

            {/* Card Barcode & Number */}
            <div className="mt-5 pt-4 border-t border-indigo-400/20 flex flex-col items-center justify-center">
              <div className="text-[11px] font-mono tracking-widest text-indigo-300 font-bold mb-1">
                {user.libraryCardNo}
              </div>

              {/* Decorative High Res Barcode Pattern */}
              <div className="flex items-center justify-center gap-0.5 h-8 opacity-90 px-4 py-1 bg-white rounded">
                <div className="w-1 h-full bg-slate-950"></div>
                <div className="w-2 h-full bg-slate-950"></div>
                <div className="w-0.5 h-full bg-slate-950"></div>
                <div className="w-3 h-full bg-slate-950"></div>
                <div className="w-1.5 h-full bg-slate-950"></div>
                <div className="w-0.5 h-full bg-slate-950"></div>
                <div className="w-2.5 h-full bg-slate-950"></div>
                <div className="w-1 h-full bg-slate-950"></div>
                <div className="w-2 h-full bg-slate-950"></div>
                <div className="w-0.5 h-full bg-slate-950"></div>
                <div className="w-3 h-full bg-slate-950"></div>
                <div className="w-1 h-full bg-slate-950"></div>
                <div className="w-2 h-full bg-slate-950"></div>
              </div>
            </div>

            {/* Footer Stats inside card */}
            <div className="mt-3 flex items-center justify-between text-[10px] text-indigo-300/80">
              <span>Joined: {user.joinedDate}</span>
              <span>Active Loans: {activeLoansCount} books</span>
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl text-center text-xs text-slate-500 dark:text-slate-400">
            Show this digital card or barcode at the library counter for quick verification.
          </div>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
