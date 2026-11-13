/**
 * @fileoverview Inventory management hooks
 * @module lib/hooks/use-inventory
 * @description React Query hooks for inventory, stock, and purchase order management.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Inventory item entity */
export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  reorderLevel: number;
  unitPrice: number;
  supplier?: string;
  location?: string;
  expiryDate?: string;
  batchNumber?: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'expired';
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

/** Purchase order entity */
export interface PurchaseOrder {
  id: string;
  orderNumber: string;
  supplierId: string;
  supplierName?: string;
  items: PurchaseOrderItem[];
  totalAmount: number;
  status: 'draft' | 'submitted' | 'approved' | 'received' | 'cancelled';
  orderedAt: string;
  expectedDelivery?: string;
  receivedAt?: string;
}

/** Line item within a purchase order */
export interface PurchaseOrderItem {
  inventoryItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

/** Payload for creating an inventory item */
export interface CreateInventoryPayload {
  name: string;
  sku: string;
  category: string;
  quantity: number;
  reorderLevel: number;
  unitPrice: number;
  supplier?: string;
  location?: string;
  expiryDate?: string;
  batchNumber?: string;
}

/** Payload for stock adjustment */
export interface StockAdjustmentPayload {
  itemId: string;
  adjustmentType: 'add' | 'remove' | 'set';
  quantity: number;
  reason: string;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

const INVENTORY_KEY = ['inventory'] as const;
const PO_KEY = ['purchase-orders'] as const;

/** Fetch paginated inventory items */
export function useInventory(
  page = 1,
  limit = 50,
  filters?: { category?: string; status?: string; search?: string },
) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (filters?.category) params.append('category', filters.category);
  if (filters?.status) params.append('status', filters.status);
  if (filters?.search) params.append('search', filters.search);

  return useQuery<PaginatedResponse<InventoryItem>>({
    queryKey: [...INVENTORY_KEY, { page, limit, ...filters }],
    queryFn: () =>
      apiClient.get<PaginatedResponse<InventoryItem>>(
        `/inventory?${params}`,
      ),
  });
}

/** Fetch a single inventory item */
export function useInventoryItem(id: string) {
  return useQuery<InventoryItem>({
    queryKey: [...INVENTORY_KEY, id],
    queryFn: () => apiClient.get<InventoryItem>(`/inventory/${id}`),
    enabled: !!id,
  });
}

/** Create a new inventory item */
export function useCreateInventoryItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateInventoryPayload) =>
      apiClient.post<InventoryItem>('/inventory', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: INVENTORY_KEY }),
  });
}

/** Update an inventory item */
export function useUpdateInventoryItem(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<CreateInventoryPayload>) =>
      apiClient.patch<InventoryItem>(`/inventory/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEY });
      qc.invalidateQueries({ queryKey: [...INVENTORY_KEY, id] });
    },
  });
}

/** Adjust stock levels */
export function useAdjustStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: StockAdjustmentPayload) =>
      apiClient.post<void>('/inventory/adjust', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: INVENTORY_KEY }),
  });
}

/** Fetch low-stock alerts */
export function useLowStockAlerts() {
  return useQuery<InventoryItem[]>({
    queryKey: [...INVENTORY_KEY, 'low-stock'],
    queryFn: () =>
      apiClient.get<InventoryItem[]>('/inventory?status=low-stock'),
  });
}

/** Fetch purchase orders */
export function usePurchaseOrders(page = 1, limit = 20) {
  return useQuery<PaginatedResponse<PurchaseOrder>>({
    queryKey: [...PO_KEY, { page, limit }],
    queryFn: () =>
      apiClient.get<PaginatedResponse<PurchaseOrder>>(
        `/inventory/purchase-orders?page=${page}&limit=${limit}`,
      ),
  });
}

/** Create a purchase order */
export function useCreatePurchaseOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (
      payload: Omit<PurchaseOrder, 'id' | 'orderNumber' | 'status' | 'orderedAt' | 'receivedAt'>,
    ) => apiClient.post<PurchaseOrder>('/inventory/purchase-orders', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: PO_KEY }),
  });
}
