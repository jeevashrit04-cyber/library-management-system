import React, { useState, useEffect } from 'react';
import { User, Book, BorrowRecord, EmailAlertLog } from './types';
import { INITIAL_USERS, INITIAL_BOOKS, INITIAL_BORROW_RECORDS } from './data/initialData';
import {
  STORAGE_KEYS,
  createReminderEmailPayload,
  getDueStatusInfo,
} from './utils/libraryUtils';
import { Navbar } from './components/Navbar';
import { BookCatalogView } from './components/BookCatalogView';
import { MyLoansView } from './components/MyLoansView';
import { ReturnBookView } from './components/ReturnBookView';
import { EmailInboxView } from './components/EmailInboxView';
import { LibrarianDashboard } from './components/LibrarianDashboard';
import { AuthModal } from './components/AuthModal';
import { BookDetailsModal } from './components/BookDetailsModal';
import { BorrowModal } from './components/BorrowModal';
import { EmailAlertModal } from './components/EmailAlertModal';
import { DigitalCardModal } from './components/DigitalCardModal';
import {
  CheckCircle2,
  Mail,
  AlertTriangle,
  BookOpen,
  QrCode,
  Shield,
  GraduationCap,
  Clock,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function App() {
  // 1. Core State Initialization with LocalStorage Persistence
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS);
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (saved) return JSON.parse(saved);
    // Default to the first student user (Jeevashrit T) for instant seamless experience
    return INITIAL_USERS[0];
  });

  const [books, setBooks] = useState<Book[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BOOKS);
    return saved ? JSON.parse(saved) : INITIAL_BOOKS;
  });

  const [borrows, setBorrows] = useState<BorrowRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BORROWS);
    return saved ? JSON.parse(saved) : INITIAL_BORROW_RECORDS;
  });

  // Extract initial email alerts from records
  const [emailLogs, setEmailLogs] = useState<EmailAlertLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (saved) return JSON.parse(saved);
    const initialLogs: EmailAlertLog[] = [];
    INITIAL_BORROW_RECORDS.forEach((b) => {
      initialLogs.push(...b.alerts);
    });
    return initialLogs;
  });

  // Navigation & View State
  const [activeTab, setActiveTab] = useState<'catalog' | 'my-loans' | 'return' | 'inbox' | 'librarian'>('catalog');
  const [initialReturnCode, setInitialReturnCode] = useState('');

  // Modals State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isDigitalCardOpen, setIsDigitalCardOpen] = useState(false);
  const [selectedBookForDetails, setSelectedBookForDetails] = useState<Book | null>(null);
  const [selectedBookForBorrow, setSelectedBookForBorrow] = useState<Book | null>(null);
  const [selectedLoanForAlert, setSelectedLoanForAlert] = useState<BorrowRecord | null>(null);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<{
    id: string;
    title: string;
    description: string;
    type: 'success' | 'alert' | 'info';
  } | null>(null);

  const showToast = (title: string, description: string, type: 'success' | 'alert' | 'info' = 'success') => {
    setToastMessage({
      id: String(Date.now()),
      title,
      description,
      type,
    });
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BORROWS, JSON.stringify(borrows));
  }, [borrows]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(emailLogs));
  }, [emailLogs]);

  // Auth Handlers
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    showToast('Signed In Successfully', `Welcome back, ${user.name} (${user.role.toUpperCase()})!`, 'success');
  };

  const handleRegister = (newUser: User) => {
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    setCurrentUser(newUser);
    showToast(
      'Registration Complete',
      `Library Card ${newUser.libraryCardNo} generated for ${newUser.name}.`,
      'success'
    );
  };

  const handleLogout = () => {
    setCurrentUser(null);
    if (activeTab === 'my-loans' || activeTab === 'librarian') {
      setActiveTab('catalog');
    }
    showToast('Logged Out', 'You have been signed out from the library portal.', 'info');
  };

  const handleSwitchUser = (userId: string) => {
    const matched = users.find((u) => u.id === userId);
    if (matched) {
      setCurrentUser(matched);
      showToast('Switched User Demo', `Now browsing as ${matched.name} (${matched.role.toUpperCase()})`, 'info');
    }
  };

  // Borrow Flow
  const handleInitiateBorrow = (book: Book) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    setSelectedBookForBorrow(book);
  };

  const handleConfirmBorrow = (newRecord: BorrowRecord) => {
    // Decrement book available copies
    setBooks((prevBooks) =>
      prevBooks.map((b) =>
        b.id === newRecord.bookId ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) } : b
      )
    );

    // Append borrow record
    setBorrows((prev) => [newRecord, ...prev]);

    // Append email alert log
    if (newRecord.alerts.length > 0) {
      setEmailLogs((prev) => [...newRecord.alerts, ...prev]);
    }

    showToast(
      'Book Issued Successfully',
      `Unique Code: ${newRecord.borrowCode}. Confirmation sent to ${newRecord.userEmail}.`,
      'success'
    );
  };

  // Return Flow
  const handleProcessReturn = (borrowCode: string) => {
    const targetRecord = borrows.find((b) => b.borrowCode.toUpperCase() === borrowCode.toUpperCase());
    if (!targetRecord) return;

    if (targetRecord.status === 'returned') {
      showToast('Already Returned', `Book was previously returned on ${targetRecord.returnDate}.`, 'info');
      return;
    }

    const returnTimestamp = new Date().toISOString();

    // Generate Return Confirmation Email
    const returnConfirmation = createReminderEmailPayload(targetRecord, 'return_confirmation');

    // Update Borrow Record
    setBorrows((prev) =>
      prev.map((b) => {
        if (b.borrowCode.toUpperCase() === borrowCode.toUpperCase()) {
          return {
            ...b,
            status: 'returned',
            returnDate: returnTimestamp,
            alerts: [returnConfirmation, ...b.alerts],
          };
        }
        return b;
      })
    );

    // Restock Book copy count in catalog
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id === targetRecord.bookId) {
          return {
            ...b,
            availableCopies: Math.min(b.totalCopies, b.availableCopies + 1),
          };
        }
        return b;
      })
    );

    // Append to email logs
    setEmailLogs((prev) => [returnConfirmation, ...prev]);

    showToast(
      'Book Returned & Restocked',
      `"${targetRecord.bookTitle}" has been returned. Return receipt logged to ${targetRecord.userEmail}.`,
      'success'
    );
  };

  // Renew Flow
  const handleRenewLoan = (borrowId: string) => {
    setBorrows((prev) =>
      prev.map((b) => {
        if (b.id === borrowId) {
          const currentDue = new Date(b.dueDate).getTime();
          const newDueDate = new Date(currentDue + 7 * 24 * 60 * 60 * 1000).toISOString();
          return {
            ...b,
            dueDate: newDueDate,
            renewCount: b.renewCount + 1,
          };
        }
        return b;
      })
    );
    showToast('Loan Extended', 'Return due date extended by +7 days.', 'success');
  };

  // Email Alert Handlers
  const handleTriggerEmailAlertFromModal = (newAlert: EmailAlertLog) => {
    setEmailLogs((prev) => [newAlert, ...prev]);
    setBorrows((prev) =>
      prev.map((b) => {
        if (b.borrowCode === newAlert.borrowCode) {
          return {
            ...b,
            alerts: [newAlert, ...b.alerts],
          };
        }
        return b;
      })
    );
    showToast(
      'Email Alert Dispatched',
      `Alert delivered to ${newAlert.recipientEmail}: "${newAlert.subject}"`,
      'alert'
    );
  };

  const handleBatchDispatchReminders = () => {
    let count = 0;
    const newLogs: EmailAlertLog[] = [];

    const updatedBorrows = borrows.map((b) => {
      if (b.status === 'returned') return b;
      const statusInfo = getDueStatusInfo(b.dueDate, b.returnDate);
      
      let alertType: EmailAlertLog['alertType'] | null = null;
      if (statusInfo.status === 'overdue') alertType = 'overdue_notice';
      else if (statusInfo.status === 'due_today') alertType = 'due_today';
      else if (statusInfo.status === 'due_soon') alertType = '3_days_reminder';

      if (alertType) {
        count++;
        const alert = createReminderEmailPayload(b, alertType);
        newLogs.push(alert);
        return {
          ...b,
          alerts: [alert, ...b.alerts],
        };
      }
      return b;
    });

    if (count > 0) {
      setBorrows(updatedBorrows);
      setEmailLogs((prev) => [...newLogs, ...prev]);
      try {
        confetti({ particleCount: 50, spread: 60 });
      } catch {}
      showToast(
        'Batch Reminders Dispatched',
        `Automated return date alerts dispatched to ${count} borrower accounts!`,
        'alert'
      );
    } else {
      showToast('All Loans Up to Date', 'No books currently due in <= 3 days.', 'info');
    }
  };

  // Add Book (Librarian)
  const handleAddNewBook = (newBook: Book) => {
    setBooks((prev) => [newBook, ...prev]);
    showToast('Catalog Updated', `"${newBook.title}" was added to shelf ${newBook.shelfLocation}.`, 'success');
  };

  // Active borrows count for badge
  const currentUserActiveBorrowsCount = borrows.filter(
    (b) => b.status === 'active' && b.userId === currentUser?.id
  ).length;

  const currentUserUnreadAlerts = emailLogs.filter((log) => {
    if (!currentUser) return false;
    return log.recipientEmail.toLowerCase() === currentUser.email.toLowerCase();
  }).length;

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-slate-200 selection:text-slate-900">
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-slate-900 text-white rounded-xl p-3.5 shadow-lg border border-slate-800 animate-slideUp flex items-start gap-3">
          <div className="p-1.5 rounded-lg bg-slate-800 text-slate-200 shrink-0 mt-0.5">
            {toastMessage.type === 'alert' ? (
              <Mail className="w-4 h-4 text-amber-400" />
            ) : toastMessage.type === 'info' ? (
              <BookOpen className="w-4 h-4 text-blue-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-xs text-white">{toastMessage.title}</h4>
            <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{toastMessage.description}</p>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white text-xs p-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Navbar */}
      <Navbar
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenCard={() => setIsDigitalCardOpen(true)}
        onLogout={handleLogout}
        onSwitchUser={handleSwitchUser}
        allUsers={users}
        unreadAlertsCount={currentUserUnreadAlerts}
        activeBorrowsCount={currentUserActiveBorrowsCount}
      />

      {/* Main App Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'catalog' && (
          <BookCatalogView
            books={books}
            currentUser={currentUser}
            onBorrow={handleInitiateBorrow}
            onViewDetails={(book) => setSelectedBookForDetails(book)}
          />
        )}

        {activeTab === 'my-loans' && currentUser && (
          <MyLoansView
            currentUser={currentUser}
            borrows={borrows}
            onRenewLoan={handleRenewLoan}
            onInitiateReturn={(code) => {
              setInitialReturnCode(code);
              setActiveTab('return');
            }}
            onTriggerEmailAlert={(record) => setSelectedLoanForAlert(record)}
            onViewEmailDetail={() => setActiveTab('inbox')}
            onBrowseCatalog={() => setActiveTab('catalog')}
          />
        )}

        {activeTab === 'return' && (
          <ReturnBookView
            borrows={borrows}
            books={books}
            currentUser={currentUser}
            initialCode={initialReturnCode}
            onProcessReturn={handleProcessReturn}
          />
        )}

        {activeTab === 'inbox' && (
          <EmailInboxView
            emailLogs={emailLogs}
            currentUser={currentUser}
            borrows={borrows}
            onTriggerSimulatedEmail={(record, type) => {
              const alert = createReminderEmailPayload(record, type);
              handleTriggerEmailAlertFromModal(alert);
            }}
          />
        )}

        {activeTab === 'librarian' && currentUser?.role === 'librarian' && (
          <LibrarianDashboard
            books={books}
            borrows={borrows}
            users={users}
            onAddNewBook={handleAddNewBook}
            onProcessReturn={handleProcessReturn}
            onBatchDispatchReminders={handleBatchDispatchReminders}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-t border-slate-200/80 dark:border-slate-800 text-xs py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-lg bg-slate-900 dark:bg-slate-800 flex items-center justify-center text-white font-bold text-xs">
                <BookOpen className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="font-semibold text-slate-800 dark:text-slate-200">Athena College Library</span>
                <span className="text-slate-400 dark:text-slate-500 ml-2 text-[11px]">— Circulation & Automated Alert Portal</span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Hours: 8:00 AM – 10:00 PM</span>
              </span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>library-notifications@college.edu</span>
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
        existingUsers={users}
      />

      <BookDetailsModal
        book={selectedBookForDetails}
        isOpen={!!selectedBookForDetails}
        onClose={() => setSelectedBookForDetails(null)}
        onBorrow={handleInitiateBorrow}
        isLoggedIn={!!currentUser}
      />

      <BorrowModal
        book={selectedBookForBorrow}
        currentUser={currentUser}
        isOpen={!!selectedBookForBorrow}
        onClose={() => setSelectedBookForBorrow(null)}
        onConfirmBorrow={handleConfirmBorrow}
        onViewMyLoans={() => setActiveTab('my-loans')}
      />

      <EmailAlertModal
        record={selectedLoanForAlert}
        isOpen={!!selectedLoanForAlert}
        onClose={() => setSelectedLoanForAlert(null)}
        onSendAlert={handleTriggerEmailAlertFromModal}
      />

      <DigitalCardModal
        user={currentUser}
        isOpen={isDigitalCardOpen}
        onClose={() => setIsDigitalCardOpen(false)}
        activeLoansCount={currentUserActiveBorrowsCount}
      />
    </div>
  );
}
