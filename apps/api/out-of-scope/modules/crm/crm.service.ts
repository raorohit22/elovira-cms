import { Injectable, Logger, NotFoundException, BadRequestException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { SalesService } from '../sales/sales.service';
import {
  LeadRecord,
  DealRecord,
  LeadStatus,
  PipelineStage,
  PipelineSummary,
  PipelineStageSummary,
} from './crm.types';
import { CreateLeadDto } from './dtos/create-lead.dto';
import { ConvertLeadDto } from './dtos/convert-lead.dto';
import { CreateDealDto } from './dtos/create-deal.dto';
import { UpdateDealStageDto } from './dtos/update-deal-stage.dto';

const STAGE_DEFAULT_PROBABILITIES: Record<PipelineStage, number> = {
  PROSPECTING: 10,
  QUALIFICATION: 25,
  NEEDS_ANALYSIS: 40,
  PROPOSAL: 60,
  NEGOTIATION: 80,
  CLOSED_WON: 100,
  CLOSED_LOST: 0,
};

@Injectable()
export class CrmService {
  private readonly logger = new Logger(CrmService.name);

  // In-memory tenant caches for high performance & unit tests
  private readonly leads = new Map<string, LeadRecord>();
  private readonly deals = new Map<string, DealRecord>();

  constructor(
    private readonly salesService: SalesService,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  // ==========================================================================
  // Leads Management
  // ==========================================================================

  async createLead(tenantId: string, dto: CreateLeadDto): Promise<LeadRecord> {
    const id = `lead_${crypto.randomBytes(8).toString('hex')}`;
    const record: LeadRecord = {
      id,
      tenantId,
      leadName: dto.leadName.trim(),
      email: dto.email.trim().toLowerCase(),
      phone: dto.phone?.trim() || null,
      company: dto.company?.trim() || null,
      status: 'OPEN',
      source: dto.source || 'WEBSITE',
      customerId: null,
      notes: dto.notes?.trim() || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO crm_leads (id, tenant_id, lead_name, email, phone, company, status, source, notes, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [
            id,
            tenantId,
            record.leadName,
            record.email,
            record.phone,
            record.company,
            record.status,
            record.source,
            record.notes,
            record.createdAt,
            record.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[CrmService] DB insert crm_leads failed: ${(err as Error).message}`);
      }
    }

    this.leads.set(id, record);
    this.logger.log(`[CrmService] Created Lead '${record.leadName}' (${record.email}) for tenant: ${tenantId}`);
    return record;
  }

  async updateLeadStatus(tenantId: string, leadId: string, status: LeadStatus): Promise<LeadRecord> {
    const lead = await this.getLead(tenantId, leadId);
    if (lead.status === 'CONVERTED' && status !== 'CONVERTED') {
      throw new BadRequestException(`Cannot alter status of already converted lead '${leadId}'`);
    }

    lead.status = status;
    lead.updatedAt = new Date();

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE crm_leads SET status = $1, updated_at = $2 WHERE id = $3 AND tenant_id = $4`,
          [status, lead.updatedAt, leadId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[CrmService] DB update crm_leads failed: ${(err as Error).message}`);
      }
    }

    this.leads.set(leadId, lead);
    return lead;
  }

  async convertLead(
    tenantId: string,
    leadId: string,
    dto: ConvertLeadDto,
  ): Promise<{ lead: LeadRecord; customerId: string; deal?: DealRecord }> {
    const lead = await this.getLead(tenantId, leadId);
    if (lead.status === 'CONVERTED') {
      throw new BadRequestException(`Lead '${leadId}' is already converted to customer '${lead.customerId}'`);
    }

    let customerId = dto.customerId;

    // If customerId not provided, create a customer in SalesService
    if (!customerId) {
      const code = dto.customerCode || `CUST-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const name = dto.customerName || lead.company || lead.leadName;
      const createdCustomer = await this.salesService.createCustomer(tenantId, {
        customerCode: code,
        customerName: name,
        creditLimit: dto.creditLimit ?? 10000,
        currency: dto.currency ?? 'USD',
      });
      customerId = createdCustomer.id;
    }

    lead.status = 'CONVERTED';
    lead.customerId = customerId;
    lead.updatedAt = new Date();

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE crm_leads SET status = 'CONVERTED', customer_id = $1, updated_at = $2 WHERE id = $3 AND tenant_id = $4`,
          [customerId, lead.updatedAt, leadId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[CrmService] DB update lead converted failed: ${(err as Error).message}`);
      }
    }
    this.leads.set(leadId, lead);

    // Optionally create linked Deal
    let deal: DealRecord | undefined;
    if (dto.createDeal) {
      deal = await this.createDeal(tenantId, {
        customerId,
        dealName: dto.dealName || `Deal with ${lead.leadName}`,
        dealAmount: dto.dealAmount ?? 5000,
        stage: 'QUALIFICATION',
        leadId,
      });
    }

    this.logger.log(`[CrmService] Successfully converted Lead '${lead.leadName}' to Customer '${customerId}'`);
    return { lead, customerId, deal };
  }

  // ==========================================================================
  // Deals & Pipeline Management
  // ==========================================================================

  async createDeal(tenantId: string, dto: CreateDealDto): Promise<DealRecord> {
    const id = `deal_${crypto.randomBytes(8).toString('hex')}`;
    const stage: PipelineStage = dto.stage || 'PROSPECTING';
    const probability = dto.probabilityPercent ?? STAGE_DEFAULT_PROBABILITIES[stage];
    const weightedAmount = Math.round(dto.dealAmount * (probability / 100) * 100) / 100;

    const record: DealRecord = {
      id,
      tenantId,
      customerId: dto.customerId,
      dealName: dto.dealName.trim(),
      stage,
      dealAmount: dto.dealAmount,
      probabilityPercent: probability,
      weightedAmount,
      expectedCloseDate: dto.expectedCloseDate ? new Date(dto.expectedCloseDate) : null,
      leadId: dto.leadId || null,
      notes: dto.notes?.trim() || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO crm_deals (id, tenant_id, customer_id, deal_name, stage, deal_amount, probability_percent, weighted_amount, expected_close_date, lead_id, notes, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
          [
            id,
            tenantId,
            record.customerId,
            record.dealName,
            record.stage,
            record.dealAmount,
            record.probabilityPercent,
            record.weightedAmount,
            record.expectedCloseDate,
            record.leadId,
            record.notes,
            record.createdAt,
            record.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[CrmService] DB insert crm_deals failed: ${(err as Error).message}`);
      }
    }

    this.deals.set(id, record);
    this.logger.log(`[CrmService] Created Deal '${record.dealName}' ($ ${record.dealAmount}) for tenant: ${tenantId}`);
    return record;
  }

  async updateDealStage(tenantId: string, dealId: string, dto: UpdateDealStageDto): Promise<DealRecord> {
    const deal = await this.getDeal(tenantId, dealId);
    deal.stage = dto.stage;

    if (dto.probabilityPercent !== undefined) {
      deal.probabilityPercent = dto.probabilityPercent;
    } else {
      deal.probabilityPercent = STAGE_DEFAULT_PROBABILITIES[dto.stage];
    }

    deal.weightedAmount = Math.round(deal.dealAmount * (deal.probabilityPercent / 100) * 100) / 100;
    deal.updatedAt = new Date();

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE crm_deals SET stage = $1, probability_percent = $2, weighted_amount = $3, updated_at = $4
           WHERE id = $5 AND tenant_id = $6`,
          [deal.stage, deal.probabilityPercent, deal.weightedAmount, deal.updatedAt, dealId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[CrmService] DB update crm_deals failed: ${(err as Error).message}`);
      }
    }

    this.deals.set(dealId, deal);
    return deal;
  }

  async getPipelineSummary(tenantId: string): Promise<PipelineSummary> {
    const allStages: PipelineStage[] = [
      'PROSPECTING',
      'QUALIFICATION',
      'NEEDS_ANALYSIS',
      'PROPOSAL',
      'NEGOTIATION',
      'CLOSED_WON',
      'CLOSED_LOST',
    ];

    const stageMap = new Map<PipelineStage, { count: number; total: number; weighted: number }>();
    for (const st of allStages) {
      stageMap.set(st, { count: 0, total: 0, weighted: 0 });
    }

    let totalDeals = 0;
    let totalPipelineValue = 0;
    let totalWeightedValue = 0;

    let dealsToSummarize: { stage: PipelineStage; dealAmount: number; weightedAmount: number }[] = [];
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{ stage: PipelineStage; deal_amount: number | string; weighted_amount: number | string }>(
        `SELECT stage, deal_amount, weighted_amount FROM crm_deals WHERE tenant_id = $1`,
        [tenantId],
        tenantId,
      );
      dealsToSummarize = res.rows.map((r) => ({
        stage: r.stage,
        dealAmount: Number(r.deal_amount),
        weightedAmount: Number(r.weighted_amount),
      }));
    } else {
      dealsToSummarize = Array.from(this.deals.values())
        .filter((d) => d.tenantId === tenantId)
        .map((d) => ({ stage: d.stage, dealAmount: d.dealAmount, weightedAmount: d.weightedAmount }));
    }

    for (const d of dealsToSummarize) {
      const current = stageMap.get(d.stage);
      if (current) {
        current.count += 1;
        current.total += d.dealAmount;
        current.weighted += d.weightedAmount;

        totalDeals += 1;
        totalPipelineValue += d.dealAmount;
        totalWeightedValue += d.weightedAmount;
      }
    }

    const stages: PipelineStageSummary[] = allStages.map((stage) => {
      const data = stageMap.get(stage)!;
      return {
        stage,
        dealCount: data.count,
        totalAmount: Math.round(data.total * 100) / 100,
        weightedAmount: Math.round(data.weighted * 100) / 100,
      };
    });

    return {
      stages,
      totalDeals,
      totalPipelineValue: Math.round(totalPipelineValue * 100) / 100,
      totalWeightedValue: Math.round(totalWeightedValue * 100) / 100,
    };
  }

  // ==========================================================================
  // Lookups & Queries
  // ==========================================================================

  async getLead(tenantId: string, leadId: string): Promise<LeadRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        lead_name: string;
        email: string;
        phone: string | null;
        company: string | null;
        status: any;
        source: any;
        customer_id: string | null;
        notes: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, lead_name, email, phone, company, status, source, customer_id, notes, created_at, updated_at
         FROM crm_leads
         WHERE id = $1 AND tenant_id = $2`,
        [leadId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Lead '${leadId}' not found for tenant '${tenantId}'`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        leadName: r.lead_name,
        email: r.email,
        phone: r.phone || undefined,
        company: r.company || undefined,
        status: r.status,
        source: r.source,
        customerId: r.customer_id || undefined,
        notes: r.notes || undefined,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const lead = this.leads.get(leadId);
    if (!lead || lead.tenantId !== tenantId) {
      throw new NotFoundException(`Lead '${leadId}' not found for tenant '${tenantId}'`);
    }
    return lead;
  }

  async listLeads(tenantId: string): Promise<LeadRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        lead_name: string;
        email: string;
        phone: string | null;
        company: string | null;
        status: any;
        source: any;
        customer_id: string | null;
        notes: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, lead_name, email, phone, company, status, source, customer_id, notes, created_at, updated_at
         FROM crm_leads
         WHERE tenant_id = $1
         ORDER BY lead_name ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        leadName: r.lead_name,
        email: r.email,
        phone: r.phone || undefined,
        company: r.company || undefined,
        status: r.status,
        source: r.source,
        customerId: r.customer_id || undefined,
        notes: r.notes || undefined,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.leads.values()).filter((l) => l.tenantId === tenantId);
  }

  async getDeal(tenantId: string, dealId: string): Promise<DealRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        customer_id: string;
        deal_name: string;
        stage: any;
        deal_amount: string | number;
        probability_percent: number;
        weighted_amount: string | number;
        expected_close_date: Date;
        lead_id: string | null;
        notes: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, customer_id, deal_name, stage, deal_amount, probability_percent, weighted_amount, expected_close_date, lead_id, notes, created_at, updated_at
         FROM crm_deals
         WHERE id = $1 AND tenant_id = $2`,
        [dealId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Deal '${dealId}' not found for tenant '${tenantId}'`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        customerId: r.customer_id,
        dealName: r.deal_name,
        stage: r.stage,
        dealAmount: Number(r.deal_amount),
        probabilityPercent: Number(r.probability_percent),
        weightedAmount: Number(r.weighted_amount),
        expectedCloseDate: new Date(r.expected_close_date),
        leadId: r.lead_id || undefined,
        notes: r.notes || undefined,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const deal = this.deals.get(dealId);
    if (!deal || deal.tenantId !== tenantId) {
      throw new NotFoundException(`Deal '${dealId}' not found for tenant '${tenantId}'`);
    }
    return deal;
  }

  async listDeals(tenantId: string): Promise<DealRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        customer_id: string;
        deal_name: string;
        stage: any;
        deal_amount: string | number;
        probability_percent: number;
        weighted_amount: string | number;
        expected_close_date: Date;
        lead_id: string | null;
        notes: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, customer_id, deal_name, stage, deal_amount, probability_percent, weighted_amount, expected_close_date, lead_id, notes, created_at, updated_at
         FROM crm_deals
         WHERE tenant_id = $1
         ORDER BY deal_name ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        customerId: r.customer_id,
        dealName: r.deal_name,
        stage: r.stage,
        dealAmount: Number(r.deal_amount),
        probabilityPercent: Number(r.probability_percent),
        weightedAmount: Number(r.weighted_amount),
        expectedCloseDate: new Date(r.expected_close_date),
        leadId: r.lead_id || undefined,
        notes: r.notes || undefined,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.deals.values()).filter((d) => d.tenantId === tenantId);
  }
}
