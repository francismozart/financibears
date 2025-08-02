export type TransactionType = 'income' | 'expense';

export type Category = {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
};

export type Transaction = {
  id: string;
  amount: number;
  description: string;
  date: string; // ISO format
  type: TransactionType;
  categoryId: string;
  creditCardId?: string; // Reference to a credit card
  isRecurring?: boolean;
  recurringId?: string; // Reference to a recurring transaction
};

export type CreditCard = {
  id: string;
  name: string;
  number: string; // Last 4 digits or masked
  limit: number;
  closingDay: number; // Day of month when the invoice closes
  dueDay: number; // Day of month when payment is due
  color: string;
};

export type CreditCardInvoice = {
  id: string;
  cardId: string;
  month: string; // Format: YYYY-MM
  closingDate: string;
  dueDate: string;
  totalAmount: number;
  isPaid: boolean;
  paidDate?: string;
};

export type RecurringTransaction = {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  startDate: string;
  endDate?: string; // If undefined, it's indefinite
  frequency: 'monthly'; // For future expansion
  dayOfMonth: number;
  creditCardId?: string;
};

export type UserData = {
  transactions: Transaction[];
  categories: Category[];
  creditCards: CreditCard[];
  creditCardInvoices: CreditCardInvoice[];
  recurringTransactions: RecurringTransaction[];
};

export type MonthlyBalance = {
  month: string; // YYYY-MM
  income: number;
  expense: number;
  balance: number;
};

export type DateRange = {
  from: Date | undefined;
  to: Date | undefined;
};

export type MonthData = {
  year: number;
  month: number;
  monthName: string;
  formattedMonth: string; // YYYY-MM
};