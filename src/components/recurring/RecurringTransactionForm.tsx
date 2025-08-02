import React, { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { format } from "date-fns";
import { RecurringTransaction, TransactionType } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import {
  getAllCategories,
  getAllCreditCards,
} from "@/lib/storage";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface RecurringTransactionFormProps {
  transaction?: RecurringTransaction;
  onSave: (transaction: RecurringTransaction) => void;
  onCancel: () => void;
}

export const RecurringTransactionForm: React.FC<RecurringTransactionFormProps> = ({
  transaction,
  onSave,
  onCancel,
}) => {
  const [description, setDescription] = useState(transaction?.description || "");
  const [amount, setAmount] = useState(transaction?.amount?.toString() || "");
  const [type, setType] = useState<TransactionType>(transaction?.type || "expense");
  const [categoryId, setCategoryId] = useState(transaction?.categoryId || "");
  const [dayOfMonth, setDayOfMonth] = useState(transaction?.dayOfMonth?.toString() || "1");
  const [startDate, setStartDate] = useState<Date | undefined>(
    transaction?.startDate ? new Date(transaction.startDate) : new Date()
  );
  const [hasEndDate, setHasEndDate] = useState(!!transaction?.endDate);
  const [endDate, setEndDate] = useState<Date | undefined>(
    transaction?.endDate ? new Date(transaction.endDate) : undefined
  );
  const [creditCardId, setCreditCardId] = useState(transaction?.creditCardId || "");
  const [useCreditCard, setUseCreditCard] = useState(!!transaction?.creditCardId);

  // Load categories and credit cards
  const [categories, setCategories] = useState([]);
  const [creditCards, setCreditCards] = useState([]);

  useEffect(() => {
    setCategories(getAllCategories());
    setCreditCards(getAllCreditCards());
  }, []);

  // Filter categories based on transaction type
  const filteredCategories = categories.filter(
    (category) => category.type === type
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const savedTransaction: RecurringTransaction = {
      id: transaction?.id || uuidv4(),
      description,
      amount: parseFloat(amount),
      type,
      categoryId,
      startDate: startDate?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
      endDate: hasEndDate && endDate ? endDate.toISOString().split('T')[0] : undefined,
      frequency: "monthly",
      dayOfMonth: parseInt(dayOfMonth),
      creditCardId: useCreditCard ? creditCardId : undefined,
    };
    
    onSave(savedTransaction);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Recurring transaction description"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="amount">Amount</Label>
        <Input
          id="amount"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          min="0.01"
          step="0.01"
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Transaction Type</Label>
        <RadioGroup 
          value={type} 
          onValueChange={(value: TransactionType) => {
            setType(value);
            setCategoryId("");
          }}
          className="flex flex-row space-x-4"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="expense" id="expense" />
            <Label htmlFor="expense">Expense</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="income" id="income" />
            <Label htmlFor="income">Income</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Select 
          value={categoryId} 
          onValueChange={setCategoryId}
          required
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a category" />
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

      <div className="space-y-2">
        <Label htmlFor="dayOfMonth">Day of Month</Label>
        <Input
          id="dayOfMonth"
          type="number"
          value={dayOfMonth}
          onChange={(e) => setDayOfMonth(e.target.value)}
          placeholder="Day of month (1-31)"
          min="1"
          max="31"
          required
        />
        <p className="text-xs text-muted-foreground">
          The day of each month when this transaction occurs
        </p>
      </div>

      <div className="space-y-2">
        <Label>Start Date</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant={"outline"}
              className="w-full justify-start text-left font-normal"
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {startDate ? format(startDate, "PPP") : "Pick a date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={startDate}
              onSelect={setStartDate}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox 
          id="has-end-date" 
          checked={hasEndDate} 
          onCheckedChange={(checked) => setHasEndDate(!!checked)} 
        />
        <Label htmlFor="has-end-date">Set an end date</Label>
      </div>

      {hasEndDate && (
        <div className="space-y-2">
          <Label>End Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className="w-full justify-start text-left font-normal"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {endDate ? format(endDate, "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={endDate}
                onSelect={setEndDate}
                initialFocus
                disabled={(date) => date < (startDate || new Date())}
              />
            </PopoverContent>
          </Popover>
        </div>
      )}

      {type === "expense" && (
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="use-credit-card" 
              checked={useCreditCard} 
              onCheckedChange={(checked) => {
                setUseCreditCard(!!checked);
                if (!checked) setCreditCardId("");
              }} 
            />
            <Label htmlFor="use-credit-card">Pay with credit card</Label>
          </div>

          {useCreditCard && creditCards.length > 0 && (
            <Select 
              value={creditCardId} 
              onValueChange={setCreditCardId}
              disabled={!useCreditCard}
              required={useCreditCard}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a credit card" />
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
          )}

          {useCreditCard && creditCards.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No credit cards available. Add a credit card first.
            </p>
          )}
        </div>
      )}

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {transaction ? "Update" : "Add"} Recurring Transaction
        </Button>
      </div>
    </form>
  );
};

export default RecurringTransactionForm;