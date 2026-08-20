export type UserRole = 'student' | 'faculty' | 'librarian';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  studentId: string; // Roll / ID Number
  department: string;
  phone: string;
  libraryCardNo: string;
  joinedDate: string;
  avatarUrl?: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  department: string;
  category: string;
  publisher: string;
  publicationYear: number;
  edition: string;
  pages: number;
  totalCopies: number;
  availableCopies: number;
  shelfLocation: string; // e.g., "Section B, Rack 04, Shelf 2"
  coverImage: string;
  description: string;
  tags: string[];
  rating: number;
  callNumber: string; // Library call number e.g. "QA76.73 .J38"
}

export interface EmailAlertLog {
  id: string;
  borrowCode: string;
  recipientEmail: string;
  recipientName: string;
  bookTitle: string;
  dueDate: string;
  alertType: '3_days_reminder' | '1_day_reminder' | 'due_today' | 'overdue_notice' | 'borrow_confirmation' | 'return_confirmation' | 'custom_alert';
  subject: string;
  content: string;
  sentAt: string;
  status: 'delivered' | 'pending';
}

export interface BorrowRecord {
  id: string;
  borrowCode: string; // e.g. "LIB-2026-9812A"
  userId: string;
  userName: string;
  userEmail: string;
  userStudentId: string;
  userDepartment: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  bookIsbn: string;
  bookCover: string;
  shelfLocation: string;
  borrowDate: string; // ISO String
  dueDate: string; // ISO String
  returnDate: string | null; // ISO String or null
  status: 'active' | 'overdue' | 'returned';
  renewCount: number;
  maxRenews: number;
  fineAmount: number;
  notes?: string;
  alerts: EmailAlertLog[];
}

export interface LibraryStats {
  totalBooks: number;
  totalCopies: number;
  availableCopies: number;
  borrowedCopies: number;
  activeUsers: number;
  overdueCount: number;
  totalIssuesCount: number;
}
