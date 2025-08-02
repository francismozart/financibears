import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { CreditCard, CreditCardInvoice, Transaction } from "@/types";
import {
  getAllCreditCards,
  addCreditCard,
  updateCreditCard,
  deleteCreditCard,
  getCreditCardInvoice,
  getCreditCardInvoicesByMonth,
  getTransactionsByMonth,
  parseMonthString,
  getCurrentMonthString,
  getAvailableMonths,
  updateCreditCardInvoice
} from "@/lib/storage";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CreditCardForm from "@/components/creditCards/CreditCardForm";
import CreditCardList from "@/components/creditCards/CreditCardList";
import CreditCardInvoiceDetails from "@/components/creditCards/CreditCardInvoiceDetails";
import Header from "@/components/layout/header";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { format, add } from "date-fns";

export default function CreditCardsPage() {
  const navigate = useNavigate();
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [currentCard, setCurrentCard] = useState<CreditCard | null>(null);
  const [currentInvoice, setCurrentInvoice] = useState<CreditCardInvoice | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthString());
  const [availableMonths, setAvailableMonths] = useState<string[]>([]);
  const [cardTransactions, setCardTransactions] = useState<Transaction[]>([]);

  // Load credit cards on mount
  useEffect(() => {
    loadCreditCards();
    setAvailableMonths(getAvailableMonths());
  }, []);

  const loadCreditCards = () => {
    const loadedCards = getAllCreditCards();
    setCards(loadedCards);
  };

  const getInvoiceDate = (day: number, monthOffset = 0): string => {
    const { year, month } = parseMonthString(selectedMonth);
    const date = new Date(year, month + monthOffset, day);
    return date.toISOString().split('T')[0];
  };

  const handleAddCard = (card: CreditCard) => {
    addCreditCard(card);
    setIsAddDialogOpen(false);
    loadCreditCards();
    toast.success("Credit card added successfully!");
  };

  const handleUpdateCard = (card: CreditCard) => {
    updateCreditCard(card);
    setIsEditDialogOpen(false);
    loadCreditCards();
    toast.success("Credit card updated successfully!");
  };

  const handleDeleteCard = () => {
    if (currentCard) {
      deleteCreditCard(currentCard.id);
      setIsDeleteDialogOpen(false);
      loadCreditCards();
      toast.success("Credit card deleted successfully!");
    }
  };

  const handleEditCard = (card: CreditCard) => {
    setCurrentCard(card);
    setIsEditDialogOpen(true);
  };

  const handleDeleteConfirm = (card: CreditCard) => {
    setCurrentCard(card);
    setIsDeleteDialogOpen(true);
  };

  const handleViewInvoice = (card: CreditCard) => {
    setCurrentCard(card);
    
    // Load or create invoice for selected month
    const invoice = getCreditCardInvoice(card.id, selectedMonth) || {
      id: `inv_${card.id}_${selectedMonth}`,
      cardId: card.id,
      month: selectedMonth,
      closingDate: getInvoiceDate(card.closingDay),
      dueDate: getInvoiceDate(card.dueDay, card.closingDay < card.dueDay ? 0 : 1),
      totalAmount: 0,
      isPaid: false
    };
    
    setCurrentInvoice(invoice);
    
    // Load transactions for this card in the selected month
    const { year, month: monthNum } = parseMonthString(selectedMonth);
    const transactions = getTransactionsByMonth(year, monthNum)
      .filter(t => t.creditCardId === card.id);
    
    setCardTransactions(transactions);
    setIsInvoiceDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 py-8 md:px-8 md:py-12">
        <div className="flex flex-col md:flex-row items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Credit Cards</h1>
            <p className="text-muted-foreground">
              Manage your credit cards and monthly statements
            </p>
          </div>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Credit Card
          </Button>
        </div>

        <div className="mb-6">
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
        </div>

        <CreditCardList
          cards={cards}
          selectedMonth={selectedMonth}
          onEdit={handleEditCard}
          onDelete={handleDeleteConfirm}
          onViewInvoice={handleViewInvoice}
        />

        {/* Add Card Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Credit Card</DialogTitle>
            </DialogHeader>
            <CreditCardForm
              onSave={handleAddCard}
              onCancel={() => setIsAddDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>

        {/* Edit Card Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Credit Card</DialogTitle>
            </DialogHeader>
            {currentCard && (
              <CreditCardForm
                card={currentCard}
                onSave={handleUpdateCard}
                onCancel={() => setIsEditDialogOpen(false)}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Invoice Dialog */}
        <Dialog 
          open={isInvoiceDialogOpen} 
          onOpenChange={setIsInvoiceDialogOpen}
          className="max-w-3xl"
        >
          <DialogContent className="sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>Credit Card Invoice</DialogTitle>
            </DialogHeader>
            {currentCard && currentInvoice && (
              <CreditCardInvoiceDetails
                card={currentCard}
                invoice={currentInvoice}
                transactions={cardTransactions}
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
                This will delete the credit card and all its associated transactions and invoices.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteCard} className="bg-destructive text-destructive-foreground">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </div>
  );
}