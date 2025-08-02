import { 
  Category, 
  Transaction, 
  UserData, 
  CreditCard, 
  CreditCardInvoice, 
  RecurringTransaction 
} from "@/types";
import { format, parseISO, isAfter, isBefore, startOfMonth, endOfMonth, addMonths } from "date-fns";

// Default categories
const defaultCategories: Category[] = [
  { id: "cat_salary", name: "Salary", type: "income", color: "#4CAF50" },
  { id: "cat_freelance", name: "Freelance", type: "income", color: "#8BC34A" },
  { id: "cat_investments", name: "Investments", type: "income", color: "#009688" },
  { id: "cat_other_income", name: "Other Income", type: "income", color: "#00BCD4" },
  { id: "cat_food", name: "Food & Dining", type: "expense", color: "#F44336" },
  { id: "cat_housing", name: "Housing", type: "expense", color: "#FF5722" },
  { id: "cat_transportation", name: "Transportation", type: "expense", color: "#FF9800" },
  { id: "cat_utilities", name: "Utilities", type: "expense", color: "#FFC107" },
  { id: "cat_entertainment", name: "Entertainment", type: "expense", color: "#9C27B0" },
  { id: "cat_healthcare", name: "Healthcare", type: "expense", color: "#E91E63" },
  { id: "cat_shopping", name: "Shopping", type: "expense", color: "#673AB7" },
  { id: "cat_other_expense", name: "Other Expense", type: "expense", color: "#3F51B5" },
];

const STORAGE_KEY = "paytrack_user_data";

// Initialize storage with default data if empty
const initializeStorage = (): UserData => {
  const existingData = localStorage.getItem(STORAGE_KEY);
  if (existingData) {
    const data = JSON.parse(existingData);
    
    // Handle migration from older versions that don't have the new fields
    if (!data.creditCards) data.creditCards = [];
    if (!data.creditCardInvoices) data.creditCardInvoices = [];
    if (!data.recurringTransactions) data.recurringTransactions = [];
    
    return data;
  }
  
  // Set up default data
  const defaultData: UserData = {
    transactions: [],
    categories: defaultCategories,
    creditCards: [],
    creditCardInvoices: [],
    recurringTransactions: [],
  };
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
  return defaultData;
};

// Get all user data
export const getUserData = (): UserData => {
  return initializeStorage();
};

// Save all user data
export const saveUserData = (data: UserData): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

// Transaction operations
export const addTransaction = (transaction: Transaction): void => {
  const data = getUserData();
  data.transactions.push(transaction);
  saveUserData(data);
  
  // Update credit card invoice if this transaction uses a credit card
  if (transaction.creditCardId) {
    updateCreditCardInvoiceAmount(transaction.creditCardId);
  }
};

export const updateTransaction = (transaction: Transaction): void => {
  const data = getUserData();
  const oldTransaction = data.transactions.find(t => t.id === transaction.id);
  const index = data.transactions.findIndex((t) => t.id === transaction.id);
  
  if (index !== -1) {
    data.transactions[index] = transaction;
    saveUserData(data);
    
    // Update credit card invoices if the credit card association has changed
    if (oldTransaction?.creditCardId !== transaction.creditCardId) {
      if (oldTransaction?.creditCardId) {
        updateCreditCardInvoiceAmount(oldTransaction.creditCardId);
      }
      if (transaction.creditCardId) {
        updateCreditCardInvoiceAmount(transaction.creditCardId);
      }
    }
  }
};

export const deleteTransaction = (id: string): void => {
  const data = getUserData();
  const transaction = data.transactions.find(t => t.id === id);
  data.transactions = data.transactions.filter((t) => t.id !== id);
  saveUserData(data);
  
  // Update credit card invoice if needed
  if (transaction?.creditCardId) {
    updateCreditCardInvoiceAmount(transaction.creditCardId);
  }
};

export const getAllTransactions = (): Transaction[] => {
  return getUserData().transactions;
};

export const getTransactionsByMonth = (year: number, month: number): Transaction[] => {
  const startDate = startOfMonth(new Date(year, month));
  const endDate = endOfMonth(new Date(year, month));
  
  // Get regular transactions for the month
  const regularTransactions = getAllTransactions().filter(transaction => {
    const transactionDate = parseISO(transaction.date);
    return !transaction.isRecurring && 
           !isBefore(transactionDate, startDate) && 
           !isAfter(transactionDate, endDate);
  });
  
  // Generate recurring transactions for this month
  const recurringTransactions = generateRecurringTransactionsForMonth(year, month);
  
  return [...regularTransactions, ...recurringTransactions];
};

// Category operations
export const addCategory = (category: Category): void => {
  const data = getUserData();
  data.categories.push(category);
  saveUserData(data);
};

export const updateCategory = (category: Category): void => {
  const data = getUserData();
  const index = data.categories.findIndex((c) => c.id === category.id);
  if (index !== -1) {
    data.categories[index] = category;
    saveUserData(data);
  }
};

export const deleteCategory = (id: string): void => {
  const data = getUserData();
  data.categories = data.categories.filter((c) => c.id !== id);
  saveUserData(data);
};

export const getAllCategories = (): Category[] => {
  return getUserData().categories;
};

export const getCategoryById = (id: string): Category | undefined => {
  const categories = getAllCategories();
  return categories.find((c) => c.id === id);
};

// Credit Card operations
export const getAllCreditCards = (): CreditCard[] => {
  return getUserData().creditCards;
};

export const addCreditCard = (card: CreditCard): void => {
  const data = getUserData();
  data.creditCards.push(card);
  saveUserData(data);
};

export const updateCreditCard = (updatedCard: CreditCard): void => {
  const data = getUserData();
  const index = data.creditCards.findIndex((c) => c.id === updatedCard.id);
  if (index !== -1) {
    data.creditCards[index] = updatedCard;
    saveUserData(data);
  }
};

export const deleteCreditCard = (id: string): void => {
  const data = getUserData();
  
  // Remove all transactions associated with this card
  data.transactions = data.transactions.filter(t => t.creditCardId !== id);
  
  // Remove all invoices for this card
  data.creditCardInvoices = data.creditCardInvoices.filter(i => i.cardId !== id);
  
  // Remove all recurring transactions for this card
  data.recurringTransactions = data.recurringTransactions.filter(rt => rt.creditCardId !== id);
  
  // Remove the card itself
  data.creditCards = data.creditCards.filter((c) => c.id !== id);
  
  saveUserData(data);
};

export const getCreditCardById = (id: string): CreditCard | undefined => {
  const cards = getAllCreditCards();
  return cards.find((c) => c.id === id);
};

// Credit Card Invoice operations
export const getAllCreditCardInvoices = (): CreditCardInvoice[] => {
  return getUserData().creditCardInvoices;
};

export const getCreditCardInvoicesByMonth = (month: string): CreditCardInvoice[] => {
  const invoices = getAllCreditCardInvoices();
  return invoices.filter(invoice => invoice.month === month);
};

export const getCreditCardInvoicesByCard = (cardId: string): CreditCardInvoice[] => {
  const invoices = getAllCreditCardInvoices();
  return invoices.filter(invoice => invoice.cardId === cardId);
};

export const getCreditCardInvoice = (cardId: string, month: string): CreditCardInvoice | undefined => {
  const invoices = getAllCreditCardInvoices();
  return invoices.find(invoice => invoice.cardId === cardId && invoice.month === month);
};

export const addCreditCardInvoice = (invoice: CreditCardInvoice): void => {
  const data = getUserData();
  
  // Check if invoice for this card and month already exists
  const existingIndex = data.creditCardInvoices.findIndex(
    i => i.cardId === invoice.cardId && i.month === invoice.month
  );
  
  if (existingIndex === -1) {
    data.creditCardInvoices.push(invoice);
  } else {
    data.creditCardInvoices[existingIndex] = invoice;
  }
  
  saveUserData(data);
};

export const updateCreditCardInvoice = (updatedInvoice: CreditCardInvoice): void => {
  const data = getUserData();
  const index = data.creditCardInvoices.findIndex((i) => i.id === updatedInvoice.id);
  if (index !== -1) {
    data.creditCardInvoices[index] = updatedInvoice;
    saveUserData(data);
  }
};

export const deleteCreditCardInvoice = (id: string): void => {
  const data = getUserData();
  data.creditCardInvoices = data.creditCardInvoices.filter((i) => i.id !== id);
  saveUserData(data);
};

const updateCreditCardInvoiceAmount = (cardId: string): void => {
  // Get all transactions for this card
  const allTransactions = getAllTransactions().filter(t => t.creditCardId === cardId);
  const card = getCreditCardById(cardId);
  
  if (!card) return;
  
  // Group transactions by month
  const transactionsByMonth = allTransactions.reduce<Record<string, Transaction[]>>((acc, transaction) => {
    const date = parseISO(transaction.date);
    const month = format(date, 'yyyy-MM');
    
    if (!acc[month]) {
      acc[month] = [];
    }
    
    acc[month].push(transaction);
    return acc;
  }, {});
  
  // Update or create invoices for each month
  Object.entries(transactionsByMonth).forEach(([month, transactions]) => {
    const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);
    
    const [year, monthNum] = month.split('-').map(Number);
    const closingDate = new Date(year, monthNum - 1, card.closingDay);
    const dueDate = new Date(year, monthNum - 1, card.dueDay);
    
    // If due day is before closing day, it's for the next month
    if (card.dueDay < card.closingDay) {
      dueDate.setMonth(dueDate.getMonth() + 1);
    }
    
    const invoice = getCreditCardInvoice(cardId, month) || {
      id: `inv_${cardId}_${month}`,
      cardId,
      month,
      closingDate: closingDate.toISOString().split('T')[0],
      dueDate: dueDate.toISOString().split('T')[0],
      totalAmount,
      isPaid: false
    };
    
    invoice.totalAmount = totalAmount;
    
    addCreditCardInvoice(invoice);
  });
};

// Recurring Transaction operations
export const getAllRecurringTransactions = (): RecurringTransaction[] => {
  return getUserData().recurringTransactions;
};

export const addRecurringTransaction = (recurring: RecurringTransaction): void => {
  const data = getUserData();
  data.recurringTransactions.push(recurring);
  saveUserData(data);
};

export const updateRecurringTransaction = (updatedTransaction: RecurringTransaction): void => {
  const data = getUserData();
  const index = data.recurringTransactions.findIndex((t) => t.id === updatedTransaction.id);
  if (index !== -1) {
    data.recurringTransactions[index] = updatedTransaction;
    saveUserData(data);
  }
};

export const deleteRecurringTransaction = (id: string): void => {
  const data = getUserData();
  data.recurringTransactions = data.recurringTransactions.filter((t) => t.id !== id);
  saveUserData(data);
  
  // Remove all generated recurring transactions
  data.transactions = data.transactions.filter(t => t.recurringId !== id);
  saveUserData(data);
};

export const getRecurringTransactionById = (id: string): RecurringTransaction | undefined => {
  const transactions = getAllRecurringTransactions();
  return transactions.find((t) => t.id === id);
};

export const generateRecurringTransactionsForMonth = (year: number, month: number): Transaction[] => {
  const recurring = getAllRecurringTransactions();
  const generatedTransactions: Transaction[] = [];
  
  const targetMonth = new Date(year, month);
  const monthStart = startOfMonth(targetMonth);
  const monthEnd = endOfMonth(targetMonth);
  
  recurring.forEach(item => {
    const startDate = parseISO(item.startDate);
    
    // Check if this recurring transaction applies to the target month
    if (startDate <= monthEnd && (!item.endDate || parseISO(item.endDate) >= monthStart)) {
      // Create the date for this month's transaction
      let transactionDate = new Date(year, month, item.dayOfMonth);
      
      // If the day doesn't exist in this month (like Feb 30), use the last day of month
      if (transactionDate.getMonth() !== month) {
        transactionDate = endOfMonth(new Date(year, month, 1));
      }
      
      // Format the date properly
      const formattedDate = format(transactionDate, 'yyyy-MM-dd');
      
      generatedTransactions.push({
        id: `recurring_${item.id}_${year}_${month}`,
        date: formattedDate,
        description: item.description,
        amount: item.amount,
        type: item.type,
        categoryId: item.categoryId,
        isRecurring: true,
        recurringId: item.id,
        creditCardId: item.creditCardId,
      });
    }
  });
  
  return generatedTransactions;
};

// Helper functions for month management
export const formatMonthYearAsString = (date: Date): string => {
  return format(date, 'yyyy-MM');
};

export const getAvailableMonths = (): string[] => {
  const transactions = getAllTransactions();
  const creditCardInvoices = getAllCreditCardInvoices();
  
  const months = new Set<string>();
  
  // Add months from regular transactions
  transactions.forEach(t => {
    const date = parseISO(t.date);
    months.add(format(date, 'yyyy-MM'));
  });
  
  // Add months from credit card invoices
  creditCardInvoices.forEach(i => {
    months.add(i.month);
  });
  
  // Add current month and next month
  const now = new Date();
  months.add(format(now, 'yyyy-MM'));
  months.add(format(addMonths(now, 1), 'yyyy-MM'));
  
  // Sort months chronologically
  return Array.from(months).sort();
};

export const calculateMonthlyBalance = (year: number, month: number): {income: number, expense: number, balance: number} => {
  const transactions = getTransactionsByMonth(year, month);
  
  let income = 0;
  let expense = 0;
  
  transactions.forEach(transaction => {
    if (transaction.type === 'income') {
      income += transaction.amount;
    } else {
      expense += transaction.amount;
    }
  });
  
  return {
    income,
    expense,
    balance: income - expense
  };
};

export const parseMonthString = (monthString: string): { year: number, month: number } => {
  const [year, month] = monthString.split('-').map(Number);
  return { year, month: month - 1 }; // JavaScript months are 0-indexed
};

export const getCurrentMonthString = (): string => {
  return format(new Date(), 'yyyy-MM');
};