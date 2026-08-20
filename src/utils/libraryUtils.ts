import { BorrowRecord, EmailAlertLog, User } from '../types';

export const STORAGE_KEYS = {
  USERS: 'college_library_users_v1',
  CURRENT_USER: 'college_library_current_user_v1',
  BOOKS: 'college_library_books_v1',
  BORROWS: 'college_library_borrows_v1',
  NOTIFICATIONS: 'college_library_email_logs_v1',
};

/**
 * Generate a unique, formatted college borrow transaction code
 * e.g., LIB-2026-98X42T
 */
export function generateBorrowCode(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let token = '';
  for (let i = 0; i < 6; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `LIB-${year}-${token}`;
}

/**
 * Generate unique library card number
 */
export function generateLibraryCardNo(role: string): string {
  const prefix = role === 'faculty' ? 'FAC' : role === 'librarian' ? 'ADM' : 'STU';
  const num = Math.floor(1000 + Math.random() * 9000);
  return `LIB-${prefix}-${num}`;
}

export function formatDate(isoString: string): string {
  if (!isoString) return '-';
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return isoString;
  }
}

export function formatDateTime(isoString: string): string {
  if (!isoString) return '-';
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

export interface DueStatusInfo {
  status: 'returned' | 'overdue' | 'due_today' | 'due_soon' | 'active';
  daysDiff: number; // positive = days until due, negative = days overdue
  badgeText: string;
  badgeClass: string;
  accentColor: string;
  isUrgent: boolean;
  fineAmount: number;
}

export function getDueStatusInfo(dueDateIso: string, returnDateIso: string | null, dailyRate: number = 0.50): DueStatusInfo {
  if (returnDateIso) {
    const ret = new Date(returnDateIso).getTime();
    const due = new Date(dueDateIso).getTime();
    const wasOverdue = ret > due;
    const daysLate = wasOverdue ? Math.ceil((ret - due) / (1000 * 60 * 60 * 24)) : 0;
    return {
      status: 'returned',
      daysDiff: 0,
      badgeText: wasOverdue ? `Returned (${daysLate}d late)` : 'Returned on Time',
      badgeClass: wasOverdue ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-emerald-100 text-emerald-800 border-emerald-300',
      accentColor: '#10b981',
      isUrgent: false,
      fineAmount: wasOverdue ? daysLate * dailyRate : 0,
    };
  }

  const now = new Date().getTime();
  const due = new Date(dueDateIso).getTime();
  const diffMs = due - now;
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    const fine = overdueDays * dailyRate;
    return {
      status: 'overdue',
      daysDiff: diffDays,
      badgeText: `Overdue by ${overdueDays} ${overdueDays === 1 ? 'day' : 'days'}`,
      badgeClass: 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse',
      accentColor: '#e11d48',
      isUrgent: true,
      fineAmount: fine,
    };
  }

  if (diffDays === 0) {
    return {
      status: 'due_today',
      daysDiff: 0,
      badgeText: 'Due Today (by 6:00 PM)',
      badgeClass: 'bg-orange-100 text-orange-800 border-orange-300 font-semibold',
      accentColor: '#ea580c',
      isUrgent: true,
      fineAmount: 0,
    };
  }

  if (diffDays <= 3) {
    return {
      status: 'due_soon',
      daysDiff: diffDays,
      badgeText: `Due in ${diffDays} ${diffDays === 1 ? 'day' : 'days'} (Reminder Sent)`,
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
      accentColor: '#d97706',
      isUrgent: true,
      fineAmount: 0,
    };
  }

  return {
    status: 'active',
    daysDiff: diffDays,
    badgeText: `Due in ${diffDays} days`,
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    accentColor: '#2563eb',
    isUrgent: false,
    fineAmount: 0,
  };
}

/**
 * Generate a rich college library automated reminder email payload
 */
export function createReminderEmailPayload(
  borrowRecord: BorrowRecord,
  alertType: EmailAlertLog['alertType'],
  customNote?: string
): EmailAlertLog {
  const statusInfo = getDueStatusInfo(borrowRecord.dueDate, borrowRecord.returnDate);
  const formattedDue = formatDate(borrowRecord.dueDate);
  
  let subject = '';
  let content = '';

  switch (alertType) {
    case '3_days_reminder':
      subject = `📚 Library Reminder: 3 Days Left to Return "${borrowRecord.bookTitle}"`;
      content = `Dear ${borrowRecord.userName},\n\nThis is an automated courtesy reminder from the College Central Library.\n\nYour borrowed book "${borrowRecord.bookTitle}" (Author: ${borrowRecord.bookAuthor}) is due for return in 3 days on ${formattedDue}.\n\nBorrow Tracking Code: ${borrowRecord.borrowCode}\nBook Call Number: ${borrowRecord.shelfLocation}\n\nPlease return the book to the Central Circulation Desk or use the 24/7 Smart Book Drop Box before the due date to avoid overdue charges ($0.50/day).\n\nIf you need extra time, you can renew this loan online via your Student Library Portal.\n\nWarm regards,\nCollege Library Services\nlibrary-notifications@college.edu`;
      break;

    case '1_day_reminder':
      subject = `⚠️ Urgent: "${borrowRecord.bookTitle}" is Due Tomorrow [Code: ${borrowRecord.borrowCode}]`;
      content = `Dear ${borrowRecord.userName},\n\nYour borrowed item "${borrowRecord.bookTitle}" is due tomorrow, ${formattedDue}.\n\nUnique Borrow Code: ${borrowRecord.borrowCode}\n\nPlease bring the book and your borrow code to the Central Library by 6:00 PM tomorrow. Renewals are subject to other reservations.\n\nThank you for returning books on time for your fellow students!\n\nCollege Library Services`;
      break;

    case 'due_today':
      subject = `⏰ ACTION REQUIRED: Book Due Today - "${borrowRecord.bookTitle}"`;
      content = `Dear ${borrowRecord.userName},\n\nToday is the scheduled return date for "${borrowRecord.bookTitle}".\n\nBorrow Code: ${borrowRecord.borrowCode}\nDue Date: TODAY (${formattedDue})\n\nPlease check in this book today at the library drop box or circulation counter. Overdue fees begin accumulating tomorrow.\n\nCollege Library Circulation`;
      break;

    case 'overdue_notice':
      subject = `🔴 OVERDUE NOTICE: "${borrowRecord.bookTitle}" - Immediate Action Required`;
      content = `Dear ${borrowRecord.userName},\n\nOur records indicate that "${borrowRecord.bookTitle}" (Borrow Code: ${borrowRecord.borrowCode}) was due on ${formattedDue} and is now OVERDUE.\n\nOverdue Fine Accrued: $${statusInfo.fineAmount.toFixed(2)}\n\nPlease return this book immediately. Outstanding overdue accounts may restrict subsequent borrowing privileges.\n\nCollege Library Administration`;
      break;

    case 'borrow_confirmation':
      subject = `📖 Book Issue Confirmation: "${borrowRecord.bookTitle}" [${borrowRecord.borrowCode}]`;
      content = `Dear ${borrowRecord.userName},\n\nYou have successfully checked out "${borrowRecord.bookTitle}".\n\nUnique Borrow Tracking Code: ${borrowRecord.borrowCode}\nBorrow Date: ${formatDate(borrowRecord.borrowDate)}\nReturn Due Date: ${formattedDue}\nShelf Location: ${borrowRecord.shelfLocation}\n\nAutomated email reminders will be sent 3 days and 1 day prior to your due date.\n\nHappy Reading!\nCollege Library`;
      break;

    case 'return_confirmation':
      subject = `✅ Book Return Receipt: "${borrowRecord.bookTitle}" [${borrowRecord.borrowCode}]`;
      content = `Dear ${borrowRecord.userName},\n\nThis confirms that "${borrowRecord.bookTitle}" (Borrow Code: ${borrowRecord.borrowCode}) has been received and checked in at the College Library.\n\nStatus: Returned\nReturn Timestamp: ${formatDateTime(new Date().toISOString())}\n\nThank you for maintaining timely returns!\n\nCollege Library Circulation Desk`;
      break;

    default:
      subject = `Notification regarding "${borrowRecord.bookTitle}" [${borrowRecord.borrowCode}]`;
      content = customNote || `Dear ${borrowRecord.userName},\n\nThis is a notification regarding your library loan ${borrowRecord.borrowCode}.\n\nDue Date: ${formattedDue}\n\nCollege Library`;
  }

  return {
    id: 'alert-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
    borrowCode: borrowRecord.borrowCode,
    recipientEmail: borrowRecord.userEmail,
    recipientName: borrowRecord.userName,
    bookTitle: borrowRecord.bookTitle,
    dueDate: borrowRecord.dueDate,
    alertType,
    subject,
    content,
    sentAt: new Date().toISOString(),
    status: 'delivered',
  };
}
