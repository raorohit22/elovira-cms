/**
 * @fileoverview Domain Types & Interfaces for CRM Pipeline & Customer Acquisition (Wave 4.2)
 * @module modules/crm/crm.types
 * @description
 * Defines lead tracking, sales funnel conversion, opportunity deal sizing,
 * probability-weighted pipeline calculation, and commercial customer conversion.
 */

export type LeadStatus = 'OPEN' | 'CONTACTED' | 'QUALIFIED' | 'LOST' | 'CONVERTED';
export type LeadSource = 'WEBSITE' | 'REFERRAL' | 'CAMPAIGN' | 'COLD_CALL' | 'PARTNER' | 'OTHER';

export type PipelineStage =
  | 'PROSPECTING'
  | 'QUALIFICATION'
  | 'NEEDS_ANALYSIS'
  | 'PROPOSAL'
  | 'NEGOTIATION'
  | 'CLOSED_WON'
  | 'CLOSED_LOST';

export interface LeadRecord {
  id: string;
  tenantId: string;
  leadName: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  status: LeadStatus;
  source: LeadSource;
  customerId?: string | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface DealRecord {
  id: string;
  tenantId: string;
  customerId: string;
  dealName: string;
  stage: PipelineStage;
  dealAmount: number;
  probabilityPercent: number;
  weightedAmount: number;
  expectedCloseDate?: Date | null;
  leadId?: string | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PipelineStageSummary {
  stage: PipelineStage;
  dealCount: number;
  totalAmount: number;
  weightedAmount: number;
}

export interface PipelineSummary {
  stages: PipelineStageSummary[];
  totalDeals: number;
  totalPipelineValue: number;
  totalWeightedValue: number;
}
