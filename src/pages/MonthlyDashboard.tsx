import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import {
  getTransactionsByMonth,
  parseMonthString,
  getAllCategories,
  getAllCreditCards,
  calculateMonthlyBalance,
  getCurrentMonthString,
  getAvailableMonths
} from "@/lib/storage";
import Header from "@/components/layout/header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

export default function MonthlyDashboardPage() {
  const navigate = useNavigate();
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthString());
  const [availableMonths, setAvailableMonths] = useState<string[]>([]);
  const [monthlyData, setMonthlyData] = useState({
    transactions: [],
    balance: { income: 0, expense: 0, balance: 0 }
  });
  const [categories, setCategories] = useState([]);
  const [creditCards, setCreditCards] = useState([]);

  useEffect(() => {
    setAvailableMonths(getAvailableMonths());
    setCategories(getAllCategories());
    setCreditCards(getAllCreditCards());
    loadMonthlyData(selectedMonth);
  }, []);

  useEffect(() => {
    loadMonthlyData(selectedMonth);
  }, [selectedMonth]);

  const loadMonthlyData = (monthStr: string) => {
    const { year, month } = parseMonthString(monthStr);
    const transactions = getTransactionsByMonth(year, month);
    const balance = calculateMonthlyBalance(year, month);
    
    setMonthlyData({
      transactions,
      balance
    });
  };

  // Prepare data for expense chart
  const prepareExpensesChartData = () => {
    const expenseTransactions = monthlyData.transactions.filter(t => t.type === 'expense');
    const expensesByCategory = {};
    
    expenseTransactions.forEach(transaction => {
      const category = categories.find(c => c.id === transaction.categoryId);
      if (category) {
        if (!expensesByCategory[category.id]) {
          expensesByCategory[category.id] = 0;
        }
        expensesByCategory[category.id] += transaction.amount;
      }
    });
    
    return Object.entries(expensesByCategory).map(([categoryId, amount]) => {
      const category = categories.find(c => c.id === categoryId);
      return {
        name: category?.name || 'Unknown',
        value: amount,
        color: category?.color || '#ccc'
      };
    }).sort((a, b) => b.value - a.value);
  };

  // Prepare data for income chart
  const prepareIncomeChartData = () => {
    const incomeTransactions = monthlyData.transactions.filter(t => t.type === 'income');
    const incomeByCategory = {};
    
    incomeTransactions.forEach(transaction => {
      const category = categories.find(c => c.id === transaction.categoryId);
      if (category) {
        if (!incomeByCategory[category.id]) {
          incomeByCategory[category.id] = 0;
        }
        incomeByCategory[category.id] += transaction.amount;
      }
    });
    
    return Object.entries(incomeByCategory).map(([categoryId, amount]) => {
      const category = categories.find(c => c.id === categoryId);
      return {
        name: category?.name || 'Unknown',
        value: amount,
        color: category?.color || '#ccc'
      };
    }).sort((a, b) => b.value - a.value);
  };

  // Prepare data for credit card chart
  const prepareCreditCardData = () => {
    if (creditCards.length === 0) return [];
    
    return creditCards.map(card => {
      const cardTransactions = monthlyData.transactions.filter(t => t.creditCardId === card.id);
      const totalSpent = cardTransactions.reduce((sum, t) => sum + t.amount, 0);
      const utilization = (totalSpent / card.limit) * 100;
      
      return {
        name: card.name,
        spent: totalSpent,
        limit: card.limit,
        utilization,
        color: card.color
      };
    });
  };

  const expenseChartData = prepareExpensesChartData();
  const incomeChartData = prepareIncomeChartData();
  const creditCardData = prepareCreditCardData();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 py-8 md:px-8 md:py-12">
        <div className="flex flex-col md:flex-row items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Monthly Dashboard
            </h1>
            <p className="text-muted-foreground">
              Financial overview for 
              <span className="font-medium ml-1">
                {format(new Date(parseMonthString(selectedMonth).year, parseMonthString(selectedMonth).month, 1), "MMMM yyyy")}
              </span>
            </p>
          </div>
          <div className="flex space-x-3">
            <Select
              value={selectedMonth}
              onValueChange={setSelectedMonth}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select a month" />
              </SelectTrigger>
              <SelectContent>
                {availableMonths.map((month) => {
                  const { year, month: monthNum } = parseMonthString(month);
                  const date = new Date(year, monthNum);
                  return (
                    <SelectItem key={month} value={month}>
                      {format(date, "MMMM yyyy")}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            <Button onClick={() => navigate('/transactions/new')}>
              <PlusCircle className="mr-2 h-4 w-4" />
              New Transaction
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 mb-8 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Income</CardTitle>
              <ArrowUpCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${monthlyData.balance.income.toFixed(2)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Expenses</CardTitle>
              <ArrowDownCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${monthlyData.balance.expense.toFixed(2)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Balance</CardTitle>
              <div className={`h-4 w-4 rounded-full ${monthlyData.balance.balance >= 0 ? 'bg-green-500' : 'bg-red-500'}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${monthlyData.balance.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${monthlyData.balance.balance.toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Charts */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Monthly Overview</CardTitle>
              <CardDescription>
                Breakdown of your income and expenses
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <Tabs defaultValue="expenses">
                <TabsList className="mb-4">
                  <TabsTrigger value="expenses">Expenses</TabsTrigger>
                  <TabsTrigger value="income">Income</TabsTrigger>
                  {creditCards.length > 0 && (
                    <TabsTrigger value="creditCards">Credit Cards</TabsTrigger>
                  )}
                </TabsList>
                <TabsContent value="expenses">
                  {expenseChartData.length > 0 ? (
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={expenseChartData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            label={(entry) => `${entry.name}: $${entry.value.toFixed(2)}`}
                            labelLine={false}
                          >
                            {expenseChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center">
                      <p className="text-muted-foreground">No expense data for this month</p>
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="income">
                  {incomeChartData.length > 0 ? (
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={incomeChartData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            label={(entry) => `${entry.name}: $${entry.value.toFixed(2)}`}
                            labelLine={false}
                          >
                            {incomeChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center">
                      <p className="text-muted-foreground">No income data for this month</p>
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="creditCards">
                  {creditCardData.length > 0 ? (
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={creditCardData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip 
                            formatter={(value, name) => [
                              name === 'spent' ? `$${value.toFixed(2)}` : 
                              name === 'limit' ? `$${value.toFixed(2)}` : 
                              `${value.toFixed(1)}%`, 
                              name === 'spent' ? 'Spent' : 
                              name === 'limit' ? 'Limit' : 
                              'Utilization'
                            ]}
                          />
                          <Legend />
                          <Bar name="Spent" dataKey="spent" fill="#8884d8" />
                          <Bar name="Limit" dataKey="limit" fill="#82ca9d" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center">
                      <p className="text-muted-foreground">No credit card data available</p>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Transactions Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>
                Your latest transactions this month
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {monthlyData.transactions.length > 0 ? (
                  monthlyData.transactions
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .slice(0, 5)
                    .map((transaction) => {
                      const category = categories.find(c => c.id === transaction.categoryId);
                      return (
                        <div 
                          key={transaction.id} 
                          className="flex items-center justify-between p-4"
                        >
                          <div className="flex items-center space-x-3">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: category?.color || '#ccc' }}
                            />
                            <div>
                              <p className="font-medium">{transaction.description}</p>
                              <p className="text-sm text-muted-foreground">
                                {format(new Date(transaction.date), 'MMM d, yyyy')}
                                {transaction.isRecurring && " • Recurring"}
                              </p>
                            </div>
                          </div>
                          <p className={`font-medium ${
                            transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
                          </p>
                        </div>
                      );
                    })
                ) : (
                  <div className="p-4 text-center text-muted-foreground">
                    No transactions for this month
                  </div>
                )}
              </div>
              {monthlyData.transactions.length > 5 && (
                <div className="p-4">
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => navigate('/transactions')}
                  >
                    View All Transactions
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}