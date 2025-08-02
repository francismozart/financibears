import React, { useState } from "react";
import { format } from "date-fns";
import { CreditCard, CreditCardInvoice, Transaction } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { getCategoryById, updateCreditCardInvoice } from "@/lib/storage";

interface CreditCardInvoiceDetailsProps {
  card: CreditCard;
  invoice: CreditCardInvoice;
  transactions: Transaction[];
}

export const CreditCardInvoiceDetails: React.FC<CreditCardInvoiceDetailsProps> = ({
  card,
  invoice,
  transactions,
}) => {
  const [isPaid, setIsPaid] = useState(invoice.isPaid);

  const handlePaidChange = (checked: boolean) => {
    setIsPaid(checked);
    
    const updatedInvoice: CreditCardInvoice = {
      ...invoice,
      isPaid: checked,
      paidDate: checked ? new Date().toISOString().split('T')[0] : undefined,
    };
    
    updateCreditCardInvoice(updatedInvoice);
  };

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div
          className="h-2"
          style={{ backgroundColor: card.color }}
        />
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{card.name} - Invoice</span>
            <span className={isPaid ? "text-green-600" : "text-amber-600"}>
              {isPaid ? "PAID" : "UNPAID"}
            </span>
          </CardTitle>
          <CardDescription>
            Statement period ending: {format(new Date(invoice.closingDate), "MMMM d, yyyy")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Payment Due Date</p>
              <p className="text-lg font-medium">
                {format(new Date(invoice.dueDate), "MMMM d, yyyy")}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Amount Due</p>
              <p className="text-lg font-medium">
                ${invoice.totalAmount.toFixed(2)}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 pt-2">
            <Switch 
              id="payment-status" 
              checked={isPaid} 
              onCheckedChange={handlePaidChange}
            />
            <Label htmlFor="payment-status">
              Mark as paid
            </Label>
          </div>
          
          {isPaid && invoice.paidDate && (
            <p className="text-sm text-muted-foreground">
              Paid on: {format(new Date(invoice.paidDate), "MMMM d, yyyy")}
            </p>
          )}
        </CardContent>
      </Card>
      
      <div>
        <h3 className="text-lg font-medium mb-4">Transactions</h3>
        {transactions.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction) => {
                const category = getCategoryById(transaction.categoryId);
                
                return (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      {format(new Date(transaction.date), "MMM dd")}
                    </TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <div 
                          className="w-3 h-3 rounded-full mr-2" 
                          style={{ backgroundColor: category?.color || "#ccc" }}
                        />
                        {category?.name || "Unknown"}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      ${transaction.amount.toFixed(2)}
                    </TableCell>
                  </TableRow>
                );
              })}
              <TableRow>
                <TableCell colSpan={3} className="text-right font-medium">Total</TableCell>
                <TableCell className="text-right font-medium">
                  ${invoice.totalAmount.toFixed(2)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        ) : (
          <p className="text-center text-muted-foreground py-4">
            No transactions for this invoice.
          </p>
        )}
      </div>
    </div>
  );
};

export default CreditCardInvoiceDetails;