import React, { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { HexColorPicker } from "react-colorful";
import { CreditCard } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface CreditCardFormProps {
  card?: CreditCard;
  onSave: (card: CreditCard) => void;
  onCancel: () => void;
}

export const CreditCardForm: React.FC<CreditCardFormProps> = ({
  card,
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState(card?.name || "");
  const [number, setNumber] = useState(card?.number || "");
  const [limit, setLimit] = useState(card?.limit?.toString() || "");
  const [closingDay, setClosingDay] = useState(card?.closingDay?.toString() || "");
  const [dueDay, setDueDay] = useState(card?.dueDay?.toString() || "");
  const [color, setColor] = useState(card?.color || "#ff5722");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const savedCard: CreditCard = {
      id: card?.id || uuidv4(),
      name,
      number,
      limit: parseFloat(limit),
      closingDay: parseInt(closingDay),
      dueDay: parseInt(dueDay),
      color,
    };
    
    onSave(savedCard);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Card Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Card Name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="number">Card Number (last 4 digits)</Label>
        <Input
          id="number"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="Last 4 digits"
          maxLength={4}
          pattern="[0-9]{4}"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="limit">Credit Limit</Label>
        <Input
          id="limit"
          type="number"
          value={limit}
          onChange={(e) => setLimit(e.target.value)}
          placeholder="Credit Limit"
          min="0"
          step="0.01"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="closingDay">Statement Closing Day</Label>
          <Input
            id="closingDay"
            type="number"
            value={closingDay}
            onChange={(e) => setClosingDay(e.target.value)}
            placeholder="Day of month (1-31)"
            min="1"
            max="31"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="dueDay">Payment Due Day</Label>
          <Input
            id="dueDay"
            type="number"
            value={dueDay}
            onChange={(e) => setDueDay(e.target.value)}
            placeholder="Day of month (1-31)"
            min="1"
            max="31"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Card Color</Label>
        <div className="flex items-center space-x-4">
          <div 
            className="w-10 h-10 rounded-md border"
            style={{ backgroundColor: color }}
          />
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                Change color
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-3">
              <HexColorPicker color={color} onChange={setColor} />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {card ? "Update Card" : "Add Card"}
        </Button>
      </div>
    </form>
  );
};

export default CreditCardForm;