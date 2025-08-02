import React from "react";
import { format, parseISO } from "date-fns";
import { RecurringTransaction } from "@/types";
import { getCategoryById, getCreditCardById } from "@/lib/storage";
import { 
  Card,
  CardContent,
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
import { CalendarIcon, CreditCardIcon, PencilIcon, TrashIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface RecurringTransactionListProps {
  transactions: RecurringTransaction[];
  onEdit: (transaction: RecurringTransaction) => void;
  onDelete: (id: string) => void;
}

const RecurringTransactionList: React.FC<RecurringTransactionListProps> = ({
  transactions,
  onEdit,
  onDelete,
}) => {
  if (transactions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Recurring Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground py-8">
            You have no recurring transactions yet. Add one to get started.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recurring Transactions</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Description</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Schedule</TableHead>
              <TableHead>Payment Method</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((transaction) => {
              const category = getCategoryById(transaction.categoryId);
              const creditCard = transaction.creditCardId 
                ? getCreditCardById(transaction.creditCardId) 
                : null;
              
              return (
                <TableRow key={transaction.id}>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell>
                    <span className={transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}>
                      {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
                    </span>
                  </TableCell>
                  <TableCell>
                    {category && (
                      <div className="flex items-center">
                        <div 
                          className="w-3 h-3 rounded-full mr-2" 
                          style={{ backgroundColor: category.color }}
                        />
                        {category.name}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="flex items-center">
                        <CalendarIcon className="h-3 w-3 mr-1" />
                        Day {transaction.dayOfMonth} of each month
                      </span>
                      <span className="text-xs text-muted-foreground mt-1">
                        From {format(parseISO(transaction.startDate), 'MMM d, yyyy')}
                        {transaction.endDate ? ` to ${format(parseISO(transaction.endDate), 'MMM d, yyyy')}` : ''}
                      </span>
                      {!transaction.endDate && (
                        <Badge variant="outline" className="w-fit mt-1">Indefinite</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {creditCard ? (
                      <div className="flex items-center">
                        <CreditCardIcon className="h-3 w-3 mr-1" />
                        <span>{creditCard.name}</span>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Direct payment</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onEdit(transaction)}
                      >
                        <PencilIcon className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onDelete(transaction.id)}
                      >
                        <TrashIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default RecurringTransactionList;