/**
 * @file InvoiceLineItemsTable.tsx
 * @description Line items table editor extracted from InvoiceForm for billing modularity.
 * @module features/invoices/components/InvoiceLineItemsTable
 */

import React from "react";
import { Plus, Trash } from "lucide-react";
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@elovira/ui";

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
    <Table className="border border-slate-200 dark:border-slate-800 text-xs text-left">
      <TableHeader className="bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300">
        <TableRow className="hover:bg-transparent">
          <TableHead className="px-3 py-2.5 h-auto">Type</TableHead>
          <TableHead className="px-3 py-2.5 h-auto">Description</TableHead>
          <TableHead className="px-3 py-2.5 h-auto w-28">Unit Cost</TableHead>
          <TableHead className="px-3 py-2.5 h-auto w-20">Qty</TableHead>
          <TableHead className="px-3 py-2.5 h-auto w-28">Line Total</TableHead>
          <TableHead className="px-3 py-2.5 h-auto w-12"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="divide-y divide-slate-200 dark:divide-slate-800">
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="px-3 py-2">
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
            </TableCell>
            <TableCell className="px-3 py-2">
              <Input
                value={item.description}
                onChange={(e) => onUpdate(item.id, { description: e.target.value })}
                className="h-8 text-xs"
              />
            </TableCell>
            <TableCell className="px-3 py-2">
              <Input
                type="number"
                min="0"
                value={item.unitPrice}
                onChange={(e) =>
                  onUpdate(item.id, { unitPrice: Number(e.target.value) })
                }
                className="h-8 text-xs"
              />
            </TableCell>
            <TableCell className="px-3 py-2">
              <Input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) =>
                  onUpdate(item.id, { quantity: Number(e.target.value) })
                }
                className="h-8 text-xs"
              />
            </TableCell>
            <TableCell className="px-3 py-2 font-mono font-semibold">
              ${(item.unitPrice * item.quantity).toFixed(2)}
            </TableCell>
            <TableCell className="px-3 py-2 text-center">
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
            </TableCell>
          </TableRow>
        ))}
        <TableRow>
          <TableCell colSpan={6} className="px-3 py-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onAdd}
              className="text-xs text-primary p-0 h-auto"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Add Item
            </Button>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
};
