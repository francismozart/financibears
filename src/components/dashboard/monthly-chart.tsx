"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllTransactions } from "@/lib/storage";
import { calculateMonthlyBalances, formatCurrency, getMonthName } from "@/lib/utils";
import { MonthlyBalance } from "@/types";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface ChartDataItem {
  name: string;
  Income: number;
  Expenses: number;
  Balance: number;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  label?: string;
}

export default function MonthlyChart() {
  const [monthlyData, setMonthlyData] = useState<MonthlyBalance[]>([]);

  useEffect(() => {
    const transactions = getAllTransactions();
    const balances = calculateMonthlyBalances(transactions);
    setMonthlyData(balances);
  }, []);

  // Format data for chart
  const chartData: ChartDataItem[] = monthlyData.map(data => ({
    name: getMonthName(data.month),
    Income: data.income,
    Expenses: data.expense,
    Balance: data.balance
  }));

  const formatYAxis = (value: number) => {
    if (value >= 1000) {
      return `$${value / 1000}k`;
    }
    return `$${value}`;
  };

  const CustomTooltip = ({ active, payload, label }: TooltipProps) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border rounded-md shadow-md">
          <p className="font-bold mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={`item-${index}`} style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle>Monthly Income & Expenses</CardTitle>
      </CardHeader>
      <CardContent className="pl-2">
        {monthlyData.length === 0 ? (
          <div className="flex items-center justify-center h-80">
            <p className="text-muted-foreground">No data available. Add transactions to see your monthly chart.</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={formatYAxis} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="Income" fill="#4CAF50" />
              <Bar dataKey="Expenses" fill="#F44336" />
              <Bar dataKey="Balance" fill="#2196F3" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}