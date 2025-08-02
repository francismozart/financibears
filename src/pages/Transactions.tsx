"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import TransactionList from "@/components/transactions/transaction-list";
import Header from "@/components/layout/header";
import { Link } from "react-router-dom";
import { PlusCircle } from "lucide-react";

export default function TransactionsPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleUpdate = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 py-8 md:px-8 md:py-12">
        <div className="flex flex-col md:flex-row items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
            <p className="text-muted-foreground">
              View and manage your financial transactions
            </p>
          </div>
          <Link to="/transactions/new">
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Transaction
            </Button>
          </Link>
        </div>

        <TransactionList key={`transactions-${refreshKey}`} onUpdate={handleUpdate} />
      </main>
    </div>
  );
}