"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { getAllTransactions } from "@/lib/storage";
import SummaryCards from "@/components/dashboard/summary-cards";
import MonthlyChart from "@/components/dashboard/monthly-chart";
import CategoryBreakdown from "@/components/dashboard/category-breakdown";
import Header from "@/components/layout/header";
import { PlusCircle } from "lucide-react";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [hasTransactions, setHasTransactions] = useState(false);

  const refreshData = () => {
    setRefreshKey(prev => prev + 1);
  };

  useEffect(() => {
    const transactions = getAllTransactions();
    setHasTransactions(transactions.length > 0);
  }, [refreshKey]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 py-8 md:px-8 md:py-12">
        <div className="flex flex-col md:flex-row items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              Your financial overview and summary
            </p>
          </div>
          <Link to="/transactions/new">
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Transaction
            </Button>
          </Link>
        </div>

        <div className="space-y-8">
          <SummaryCards key={`summary-${refreshKey}`} />

          {hasTransactions ? (
            <>
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <MonthlyChart key={`chart-${refreshKey}`} />
                <CategoryBreakdown key={`breakdown-${refreshKey}`} />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="max-w-md space-y-4">
                <h2 className="text-2xl font-bold">No transactions yet</h2>
                <p className="text-muted-foreground">
                  Start adding your income and expenses to see your financial summary and charts
                </p>
                <Link to="/transactions/new">
                  <Button size="lg">
                    <PlusCircle className="mr-2 h-5 w-5" />
                    Add Your First Transaction
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}