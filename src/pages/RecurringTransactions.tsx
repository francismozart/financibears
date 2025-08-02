import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { RecurringTransaction } from "@/types";
import {
  getAllRecurringTransactions,
  addRecurringTransaction,
  updateRecurringTransaction,
  deleteRecurringTransaction
} from "@/lib/storage";
import RecurringTransactionForm from "@/components/recurring/RecurringTransactionForm";
import RecurringTransactionList from "@/components/recurring/RecurringTransactionList";
import Header from "@/components/layout/header";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

export default function RecurringTransactionsPage() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<RecurringTransaction[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [currentTransaction, setCurrentTransaction] = useState<RecurringTransaction | null>(null);

  // Load recurring transactions on mount
  useEffect(() => {
    loadRecurringTransactions();
  }, []);

  const loadRecurringTransactions = () => {
    const loadedTransactions = getAllRecurringTransactions();
    setTransactions(loadedTransactions);
  };

  const handleAddTransaction = (transaction: RecurringTransaction) => {
    addRecurringTransaction(transaction);
    setIsAddDialogOpen(false);
    loadRecurringTransactions();
    toast.success("Recurring transaction added successfully!");
  };

  const handleUpdateTransaction = (transaction: RecurringTransaction) => {
    updateRecurringTransaction(transaction);
    setIsEditDialogOpen(false);
    loadRecurringTransactions();
    toast.success("Recurring transaction updated successfully!");
  };

  const handleDeleteTransaction = () => {
    if (currentTransaction) {
      deleteRecurringTransaction(currentTransaction.id);
      setIsDeleteDialogOpen(false);
      loadRecurringTransactions();
      toast.success("Recurring transaction deleted successfully!");
    }
  };

  const handleEditTransaction = (transaction: RecurringTransaction) => {
    setCurrentTransaction(transaction);
    setIsEditDialogOpen(true);
  };

  const handleDeleteConfirm = (id: string) => {
    const transaction = transactions.find(t => t.id === id);
    if (transaction) {
      setCurrentTransaction(transaction);
      setIsDeleteDialogOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 py-8 md:px-8 md:py-12">
        <div className="flex flex-col md:flex-row items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Recurring Transactions</h1>
            <p className="text-muted-foreground">
              Set up and manage your recurring income and expenses
            </p>
          </div>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Recurring Transaction
          </Button>
        </div>

        <RecurringTransactionList
          transactions={transactions}
          onEdit={handleEditTransaction}
          onDelete={handleDeleteConfirm}
        />

        {/* Add Transaction Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Recurring Transaction</DialogTitle>
            </DialogHeader>
            <RecurringTransactionForm
              onSave={handleAddTransaction}
              onCancel={() => setIsAddDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>

        {/* Edit Transaction Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Recurring Transaction</DialogTitle>
            </DialogHeader>
            {currentTransaction && (
              <RecurringTransactionForm
                transaction={currentTransaction}
                onSave={handleUpdateTransaction}
                onCancel={() => setIsEditDialogOpen(false)}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will delete this recurring transaction and remove all future instances.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteTransaction} className="bg-destructive text-destructive-foreground">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </div>
  );
}