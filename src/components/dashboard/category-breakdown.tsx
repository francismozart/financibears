"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getAllCategories, getAllTransactions } from "@/lib/storage";
import { formatCurrency } from "@/lib/utils";
import { Category, Transaction } from "@/types";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

interface CategorySum {
  id: string;
  name: string;
  amount: number;
  color: string;
  percentage: number;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: CategorySum;
  }>;
}

export default function CategoryBreakdown() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [incomeData, setIncomeData] = useState<CategorySum[]>([]);
  const [expenseData, setExpenseData] = useState<CategorySum[]>([]);
  const [activeTab, setActiveTab] = useState("expense");

  useEffect(() => {
    const loadedTransactions = getAllTransactions();
    const loadedCategories = getAllCategories();
    
    setTransactions(loadedTransactions);
    setCategories(loadedCategories);
    
    // Process data
    processData(loadedTransactions, loadedCategories);
  }, []);

  const processData = (transactions: Transaction[], categories: Category[]) => {
    // Calculate totals by category
    const incomeCategories = categories.filter(c => c.type === "income");
    const expenseCategories = categories.filter(c => c.type === "expense");
    
    // Calculate income totals
    const incomeSums: Record<string, number> = {};
    let totalIncome = 0;
    
    transactions
      .filter(t => t.type === "income")
      .forEach(t => {
        incomeSums[t.categoryId] = (incomeSums[t.categoryId] || 0) + t.amount;
        totalIncome += t.amount;
      });
      
    // Calculate expense totals
    const expenseSums: Record<string, number> = {};
    let totalExpense = 0;
    
    transactions
      .filter(t => t.type === "expense")
      .forEach(t => {
        expenseSums[t.categoryId] = (expenseSums[t.categoryId] || 0) + t.amount;
        totalExpense += t.amount;
      });
    
    // Format data for charts
    const incomeResults: CategorySum[] = incomeCategories
      .map(category => ({
        id: category.id,
        name: category.name,
        amount: incomeSums[category.id] || 0,
        color: category.color,
        percentage: totalIncome ? (incomeSums[category.id] || 0) / totalIncome * 100 : 0
      }))
      .filter(c => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);
      
    const expenseResults: CategorySum[] = expenseCategories
      .map(category => ({
        id: category.id,
        name: category.name,
        amount: expenseSums[category.id] || 0,
        color: category.color,
        percentage: totalExpense ? (expenseSums[category.id] || 0) / totalExpense * 100 : 0
      }))
      .filter(c => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);
    
    setIncomeData(incomeResults);
    setExpenseData(expenseResults);
  };

  const CustomTooltip = ({ active, payload }: TooltipProps) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border rounded-md shadow-md">
          <p className="font-bold">{data.name}</p>
          <p>{formatCurrency(data.amount)}</p>
          <p>{data.percentage.toFixed(1)}% of total</p>
        </div>
      );
    }
    return null;
  };

  const renderPieChart = (data: CategorySum[]) => {
    if (data.length === 0) {
      return (
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">No data available</p>
        </div>
      );
    }

    return (
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={5}
              dataKey="amount"
              label={({ name, percentage }) => `${name} (${percentage.toFixed(1)}%)`}
              labelLine={false}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const renderCategoryTable = (data: CategorySum[]) => {
    if (data.length === 0) {
      return (
        <div className="mt-4 text-center text-muted-foreground">
          No data available
        </div>
      );
    }

    return (
      <div className="mt-4">
        <div className="space-y-2">
          {data.map((category) => (
            <div key={category.id} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: category.color }}
                />
                <span>{category.name}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="font-medium">{formatCurrency(category.amount)}</span>
                <span className="text-xs text-muted-foreground">
                  {category.percentage.toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader>
        <CardTitle>Spending by Category</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full">
            <TabsTrigger value="expense" className="flex-1">Expenses</TabsTrigger>
            <TabsTrigger value="income" className="flex-1">Income</TabsTrigger>
          </TabsList>
          <TabsContent value="expense" className="mt-4">
            {renderPieChart(expenseData)}
            {renderCategoryTable(expenseData)}
          </TabsContent>
          <TabsContent value="income" className="mt-4">
            {renderPieChart(incomeData)}
            {renderCategoryTable(incomeData)}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}