"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { addTransaction, getAllCategories, getAllCreditCards, updateTransaction } from "@/lib/storage";
import { cn, formatDate, generateId } from "@/lib/utils";
import { Transaction, TransactionType } from "@/types";
import { format } from "date-fns";
import { Calendar as CalendarIcon, CreditCard } from "lucide-react";

interface TransactionFormProps {
  transaction?: Transaction;
  onComplete: () => void;
}

export default function TransactionForm({ transaction, onComplete }: TransactionFormProps) {
  const [date, setDate] = useState<Date>(transaction ? new Date(transaction.date) : new Date());
  const [amount, setAmount] = useState(transaction?.amount.toString() || "");
  const [description, setDescription] = useState(transaction?.description || "");
  const [type, setType] = useState<TransactionType>(transaction?.type || "expense");
  const [categoryId, setCategoryId] = useState(transaction?.categoryId || "");
  const [useCreditCard, setUseCreditCard] = useState(!!transaction?.creditCardId);
  const [creditCardId, setCreditCardId] = useState(transaction?.creditCardId || "");
  const [categories, setCategories] = useState([]);
  const [creditCards, setCreditCards] = useState([]);

  // Load data on mount
  useEffect(() => {
    setCategories(getAllCategories());
    setCreditCards(getAllCreditCards());
  }, []);

  // Filter categories by type
  const filteredCategories = categories.filter((category) => category.type === type);

  useEffect(() => {
    // Reset category when type changes
    setCategoryId("");
    
    // Reset credit card fields when changing to income
    if (type === "income") {
      setUseCreditCard(false);
      setCreditCardId("");
    }
  }, [type]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newTransaction: Transaction = {
      id: transaction?.id || generateId(),
      amount: parseFloat(amount),
      description,
      date: date.toISOString(),
      type,
      categoryId,
      creditCardId: type === "expense" && useCreditCard ? creditCardId : undefined,
    };

    if (transaction) {
      updateTransaction(newTransaction);
    } else {
      addTransaction(newTransaction);
    }
    
    onComplete();
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>{transaction ? "Edit Transaction" : "Add New Transaction"}</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="type">Transaction Type</Label>
            <Select
              value={type}
              onValueChange={(value: TransactionType) => setType(value)}
              required
            >
              <SelectTrigger id="type">
                <SelectValue placeholder="Select Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className="w-full justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(date) => date && setDate(date)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select
              value={categoryId}
              onValueChange={setCategoryId}
              required
            >
              <SelectTrigger id="category">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                {filteredCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center">
                      <div 
                        className="w-3 h-3 rounded-full mr-2" 
                        style={{ backgroundColor: category.color }}
                      />
                      {category.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {type === "expense" && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="use-credit-card" 
                  checked={useCreditCard} 
                  onCheckedChange={(checked) => {
                    setUseCreditCard(!!checked);
                    if (!checked) setCreditCardId("");
                  }} 
                  disabled={creditCards.length === 0}
                />
                <div className="grid gap-1.5 leading-none">
                  <Label 
                    htmlFor="use-credit-card" 
                    className={cn("flex items-center gap-1", 
                      creditCards.length === 0 ? "text-muted-foreground" : ""
                    )}
                  >
                    <CreditCard className="h-4 w-4" />
                    Pay with credit card
                  </Label>
                  {creditCards.length === 0 && (
                    <p className="text-xs text-muted-foreground">
                      Add a credit card first in the Credit Cards section
                    </p>
                  )}
                </div>
              </div>

              {useCreditCard && creditCards.length > 0 && (
                <div className="pl-6">
                  <Select
                    value={creditCardId}
                    onValueChange={setCreditCardId}
                    required={useCreditCard}
                    disabled={!useCreditCard}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a card" />
                    </SelectTrigger>
                    <SelectContent>
                      {creditCards.map((card) => (
                        <SelectItem key={card.id} value={card.id}>
                          <div className="flex items-center">
                            <div 
                              className="w-3 h-3 rounded-full mr-2" 
                              style={{ backgroundColor: card.color }}
                            />
                            {card.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Enter transaction details"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
        </CardContent>
        <CardFooter className="justify-between">
          <Button type="button" variant="outline" onClick={onComplete}>
            Cancel
          </Button>
          <Button type="submit">
            {transaction ? "Update" : "Add"} Transaction
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}