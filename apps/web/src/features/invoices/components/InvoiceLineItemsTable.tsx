/**
 * @file InvoiceLineItemsTable.tsx
 * @description Line items table editor extracted from InvoiceForm for billing modularity.
 * @module features/invoices/components/InvoiceLineItemsTable
 */

import React from "react";
import { Plus, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface LineItemDraft {
  id: string;
  itemType: string;
  itemCode: string;
  description: string;
  unitPrice: number;
  quantity: number;
}

interface InvoiceLineItemsTableProps {
  items: LineItemDraft[];
  onUpdate: (id: string, patch: Partial<LineItemDraft>) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
}

export const InvoiceLineItemsTable: React.FC<InvoiceLineItemsTableProps> = ({
  items,
  onUpdate,
  onAdd,
  onRemove,
}) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border border-slate-200 dark:border-slate-800 text-xs text-left">
        <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300">
          <tr>
            <th className="px-3 py-2.5">Type</th>
            <th className="px-3 py-2.5">Description</th>
            <th className="px-3 py-2.5 w-28">Unit Cost</th>
            <th className="px-3 py-2.5 w-20">Qty</th>
            <th className="px-3 py-2.5 w-28">Line Total</th>
            <th className="px-3 py-2.5 w-12"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {items.map((item) => (
            <tr key={item.id}>
              <td className="px-3 py-2">
                <Select
                  value={item.itemType}
                  onValueChange={(v) => onUpdate(item.id, { itemType: v })}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CONSULTATION">CONSULTATION</SelectItem>
                    <SelectItem value="LAB">LAB</SelectItem>
                    <SelectItem value="PHARMACY">PHARMACY</SelectItem>
                    <SelectItem value="PROCEDURE">PROCEDURE</SelectItem>
                  </SelectContent>
                </Select>
              </td>
              <td className="px-3 py-2">
                <Input
                  value={item.description}
                  onChange={(e) => onUpdate(item.id, { description: e.target.value })}
                  className="h-8 text-xs"
                />
              </td>
              <td className="px-3 py-2">
                <Input
                  type="number"
                  min="0"
                  value={item.unitPrice}
                  onChange={(e) =>
                    onUpdate(item.id, { unitPrice: Number(e.target.value) })
                  }
                  className="h-8 text-xs"
                />
              </td>
              <td className="px-3 py-2">
                <Input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) =>
                    onUpdate(item.id, { quantity: Number(e.target.value) })
                  }
                  className="h-8 text-xs"
                />
              </td>
              <td className="px-3 py-2 font-mono font-semibold">
                ${(item.unitPrice * item.quantity).toFixed(2)}
              </td>
              <td className="px-3 py-2 text-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={items.length <= 1}
                  onClick={() => onRemove(item.id)}
                  className="h-7 w-7 text-slate-400 hover:text-rose-500"
                >
                  <Trash className="h-3.5 w-3.5" />
                </Button>
              </td>
            </tr>
          ))}
          <tr>
            <td colSpan={6} className="px-3 py-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onAdd}
                className="text-xs text-primary p-0 h-auto"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Item
              </Button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};
