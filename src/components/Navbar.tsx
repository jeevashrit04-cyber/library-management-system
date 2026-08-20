import React from 'react';
import { User } from '../types';
import { BookOpen, Bell, User as UserIcon, LogOut, Shield, Award, QrCode, ArrowLeftRight, Search } from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  activeTab: 'catalog' | 'my-loans' | 'return' | 'inbox' | 'librarian';
  setActiveTab: (tab: 'catalog' | 'my-loans' | 'return' | 'inbox' | 'librarian') => void;
  onOpenAuth: () => void;
  onOpenCard: () => void;
  onLogout: () => void;
  onSwitchUser: (userId: string) => void;
  allUsers: User[];
  unreadAlertsCount: number;
  activeBorrowsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeTab,
  setActiveTab,
  onOpenAuth,
  onOpenCard,
  onLogout,
  onSwitchUser,
  allUsers,
  unreadAlertsCount,
  activeBorrowsCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white shadow-xs">
      {/* Top micro bar with college identifier & quick switch */}
      <div className="bg-slate-50 dark:bg-slate-950/80 px-4 py-1.5 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="font-medium text-slate-700 dark:text-slate-300">University Library Circulation System</span>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span className="hidden sm:inline text-slate-500 dark:text-slate-400">Library Hours: 08:00 AM – 10:00 PM • 24/7 Smart Return Drop Box</span>
          </div>

          {/* Quick Demo Role Switcher for instant testing */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 dark:text-slate-500 text-[11px] hidden md:inline">Quick Demo:</span>
            <div className="flex items-center bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-0.5 text-[11px] shadow-2xs">
              {allUsers.map((u) => {
                const isSelected = currentUser?.id === u.id;
                return (
                  <button
                    key={u.id}
                    onClick={() => onSwitchUser(u.id)}
                    className={`px-2 py-0.5 rounded-md transition-colors ${
                      isSelected
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-medium'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                    title={`Switch to ${u.name} (${u.role})`}
                  >
                    {u.role === 'librarian' ? 'Staff Desk' : u.role === 'faculty' ? 'Faculty' : 'Student (Jeevashrit)'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => setActiveTab('catalog')}>
            <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-slate-800 flex items-center justify-center text-white shadow-xs">
              <BookOpen className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">Athena College Library</span>
                <span className="px-1.5 py-0.5 text-[10px] font-medium tracking-wide bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-md">
                  LMS v2.6
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">Automated Borrowing & Due-Date Alert System</p>
            </div>
          </div>

          {/* Primary Nav Links */}
          <nav className="hidden md:flex items-center space-x-1">
            <button
              id="nav-tab-catalog"
              onClick={() => setActiveTab('catalog')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'catalog'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Book Catalog</span>
            </button>

            {currentUser && (
              <button
                id="nav-tab-my-loans"
                onClick={() => setActiveTab('my-loans')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 relative ${
                  activeTab === 'my-loans'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>My Borrowed Books</span>
                {activeBorrowsCount > 0 && (
                  <span className={`font-bold text-[10px] px-1.5 py-0.2 rounded-full min-w-[18px] text-center ${
                    activeTab === 'my-loans' ? 'bg-emerald-400 text-slate-950' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  }`}>
                    {activeBorrowsCount}
                  </span>
                )}
              </button>
            )}

            <button
              id="nav-tab-return"
              onClick={() => setActiveTab('return')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'return'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <QrCode className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Check Return Date</span>
            </button>

            {currentUser && (
              <button
                id="nav-tab-inbox"
                onClick={() => setActiveTab('inbox')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 relative ${
                  activeTab === 'inbox'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Bell className="w-3.5 h-3.5 text-amber-500" />
                <span>Email Alerts Log</span>
                {unreadAlertsCount > 0 && (
                  <span className="bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 font-bold text-[10px] px-1.5 py-0.2 rounded-full min-w-[18px] text-center border border-amber-300 dark:border-amber-800">
                    {unreadAlertsCount}
                  </span>
                )}
              </button>
            )}

            {currentUser?.role === 'librarian' && (
              <button
                id="nav-tab-librarian"
                onClick={() => setActiveTab('librarian')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  activeTab === 'librarian'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Shield className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Librarian Desk</span>
              </button>
            )}
          </nav>

          {/* User Section */}
          <div className="flex items-center gap-2 sm:gap-3">
            {currentUser ? (
              <div className="flex items-center gap-2">
                {/* Digital Card Button */}
                <button
                  id="btn-digital-id-card"
                  onClick={onOpenCard}
                  className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition"
                  title="View Digital Library ID Card"
                >
                  <Award className="w-3.5 h-3.5 text-amber-500" />
                  <span>Card: <span className="font-mono font-semibold text-slate-900 dark:text-white">{currentUser.libraryCardNo}</span></span>
                </button>

                {/* Profile Pill */}
                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-full pl-1 pr-2.5 py-1">
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.name}
                      className="w-6 h-6 rounded-full object-cover border border-slate-300 dark:border-slate-600"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold">
                      {currentUser.name.charAt(0)}
                    </div>
                  )}
                  <div className="text-left hidden sm:block">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-tight flex items-center gap-1">
                      <span>{currentUser.name}</span>
                      <span className="text-[9px] px-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 uppercase font-mono font-medium">
                        {currentUser.role}
                      </span>
                    </div>
                  </div>
                  <button
                    id="btn-logout"
                    onClick={onLogout}
                    title="Sign Out"
                    className="text-slate-400 hover:text-rose-500 p-0.5 transition ml-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                id="btn-login-register"
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-100 transition shadow-xs"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>Student / Staff Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-slate-200/80 dark:border-slate-800 text-xs overflow-x-auto gap-1">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-2 py-1 rounded font-medium whitespace-nowrap ${
              activeTab === 'catalog' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Catalog
          </button>
          {currentUser && (
            <button
              onClick={() => setActiveTab('my-loans')}
              className={`px-2 py-1 rounded font-medium whitespace-nowrap flex items-center gap-1 ${
                activeTab === 'my-loans' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Loans ({activeBorrowsCount})
            </button>
          )}
          <button
            onClick={() => setActiveTab('return')}
            className={`px-2 py-1 rounded font-medium whitespace-nowrap ${
              activeTab === 'return' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Return Desk
          </button>
          {currentUser && (
            <button
              onClick={() => setActiveTab('inbox')}
              className={`px-2 py-1 rounded font-medium whitespace-nowrap ${
                activeTab === 'inbox' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Alerts ({unreadAlertsCount})
            </button>
          )}
          {currentUser?.role === 'librarian' && (
            <button
              onClick={() => setActiveTab('librarian')}
              className={`px-2 py-1 rounded font-medium whitespace-nowrap ${
                activeTab === 'librarian' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Desk
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
