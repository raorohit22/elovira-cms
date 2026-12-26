/**
 * @fileoverview Shared Row & Record Interfaces for Diagnostics, Pharmacy & Radiology
 * @module apps/clinic/repositories/diagnostics-pharmacy.types
 */

export interface PharmacyStockRow {
  id: string;
  item_code: string;
  item_name: string;
  generic_name: string | null;
  dosage_form: string;
  drug_category_code?: string | null;
  route_code?: string | null;
  uom?: string | null;
  supplier_id?: string | null;
  supplier_name?: string | null;
  manufacturer_name?: string | null;
  status?: string | null;
  strength: string | null;
  unit_price: string | number;
  current_stock: string | number;
  reorder_level: string | number;
  batch_number: string | null;
  expiry_date: string | null;
  batch_qty: string | number | null;
}

export interface RadiologyRow {
  id: string;
  order_number: string;
  accession_number: string;
  patient_id: string;
  patient_name: string;
  patient_mrn: string;
  ordering_physician_name: string;
  modality: string;
  procedure_code: string;
  procedure_name: string;
  body_part_examined: string;
  clinical_history: string;
  scheduled_time: string | null;
  urgency: string;
  status: string;
  dicom_study_json: Record<string, unknown> | null;
  dicom_metadata_json?: Record<string, unknown> | null;
  dicom_study_uid?: string | null;
  study_file_id?: string | null;
  report_json: Record<string, unknown> | null;
  created_at: string;
}

export interface SupplierRow {
  id: string;
  vendor_code: string;
  company_name: string;
  category: string;
  category_code?: string | null;
  contact_person: string;
  email: string;
  phone: string;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  contract_date?: string | null;
  status?: string | null;
  payment_terms: string;
  tier: string;
  rating_score: string | number;
  is_active: boolean;
  order_count?: string | number;
}

export interface PurchaseOrderRow {
  id: string;
  po_number: string;
  supplier_id: string;
  supplier_name: string;
  delivery_location: string;
  delivery_deadline: string;
  requires_cold_chain: boolean;
  gross_amount: string | number;
  net_amount: string | number;
  status: string;
  lines: Array<{ itemCode: string; itemName: string; qty: number; unitPrice: number; amount: number }>;
  created_at: string;
}

export interface StockTransferRow {
  id: string;
  transfer_number: string;
  source_store_id: string;
  target_store_id: string;
  item_code: string;
  item_name: string | null;
  batch_number: string;
  requested_qty: number;
  transferred_qty: number | null;
  status: string;
  requested_by: string;
  created_at: string;
}

export interface ExpiryAlertRow {
  id: string;
  item_name: string;
  batch_number: string;
  quantity: string | number;
  expiry_date: string;
  days_remaining: number;
  unit_price: string | number;
}
