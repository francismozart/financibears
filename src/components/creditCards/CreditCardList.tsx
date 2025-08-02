import React from "react";
import { CreditCard } from "@/types";
import {
  getCreditCardById,
  getTransactionsByMonth,
  parseMonthString
} from "@/lib/storage";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PencilIcon, TrashIcon, CreditCardIcon } from "lucide-react";

interface CreditCardListProps {
  cards: CreditCard[];
  selectedMonth: string;
  onEdit: (card: CreditCard) => void;
  onDelete: (id: string) => void;
  onViewInvoice: (card: CreditCard) => void;
}

export const CreditCardList: React.FC<CreditCardListProps> = ({
  cards,
  selectedMonth,
  onEdit,
  onDelete,
  onViewInvoice,
}) => {
  const { year, month } = parseMonthString(selectedMonth);

  const calculateCardSpending = (cardId: string): number => {
    const transactions = getTransactionsByMonth(year, month);
    return transactions
      .filter(t => t.creditCardId === cardId)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {cards.length === 0 ? (
        <p className="text-muted-foreground col-span-3 text-center py-8">
          No credit cards added yet. Add your first card to get started.
        </p>
      ) : (
        cards.map((card) => {
          const spending = calculateCardSpending(card.id);
          const utilization = (spending / card.limit) * 100;
          
          return (
            <Card key={card.id} className="overflow-hidden">
              <div
                className="h-2"
                style={{ backgroundColor: card.color }}
              />
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center">
                      <CreditCardIcon className="h-5 w-5 mr-2" />
                      {card.name}
                    </CardTitle>
                    <CardDescription>
                      **** **** **** {card.number}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Limit:</span>
                    <span>${card.limit.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Current spending:
                    </span>
                    <span>${spending.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Utilization:</span>
                    <span>{utilization.toFixed(1)}%</span>
                  </div>
                  <div className="mt-2 bg-muted rounded-full h-2">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${Math.min(100, utilization)}%`,
                        backgroundColor: card.color,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-sm pt-2">
                    <span className="text-muted-foreground">
                      Statement closes:
                    </span>
                    <span>Day {card.closingDay}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Payment due:
                    </span>
                    <span>Day {card.dueDay}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onViewInvoice(card)}
                >
                  View Invoice
                </Button>
                <div className="flex space-x-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => onEdit(card)}
                  >
                    <PencilIcon className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => onDelete(card.id)}
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              </CardFooter>
            </Card>
          );
        })
      )}
    </div>
  );
};

export default CreditCardList;