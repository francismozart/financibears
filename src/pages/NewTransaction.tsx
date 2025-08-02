"use client";

import TransactionForm from "@/components/transactions/transaction-form";
import Header from "@/components/layout/header";
import { useNavigate } from "react-router-dom";

export default function NewTransactionPage() {
  const navigate = useNavigate();

  const handleComplete = () => {
    navigate("/transactions");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 py-8 md:px-8 md:py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Add Transaction</h1>
          <p className="text-muted-foreground">
            Record a new income or expense
          </p>
        </div>

        <div className="flex justify-center">
          <TransactionForm onComplete={handleComplete} />
        </div>
      </main>
    </div>
  );
}