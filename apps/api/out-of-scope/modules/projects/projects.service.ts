/**
 * @fileoverview Enterprise Project Management & Timesheet Billing Service
 * @module modules/projects/projects.service
 * @description
 * Complete project portfolio and delivery management inspired by ERPNext:
 * - Projects with budgets, milestones, and costing variance
 * - Work Breakdown Structure (WBS) with Task dependencies
 * - Activity Costing & Billing Rates
 * - Timesheet logging with automated labor cost tracking
 * - Billable Timesheet conversion into commercial Sales Invoices
 */

import { Injectable, Logger, NotFoundException, BadRequestException, ConflictException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { SalesService } from '../sales/sales.service';
import {
  ProjectRecord,
  TaskRecord,
  TaskDependencyRecord,
  ActivityTypeRecord,
  TimesheetRecord,
  TimesheetEntryRecord,
  ProjectStatus,
} from './projects.types';
import {
  CreateProjectDto,
  CreateTaskDto,
  AddTaskDependencyDto,
  CreateActivityTypeDto,
  SubmitTimesheetDto,
  BillTimesheetDto,
} from './projects.dto';

@Injectable()
export class ProjectsService {
  private readonly logger = new Logger(ProjectsService.name);

  // In-memory test doubles for detached unit testing
  private readonly projects = new Map<string, ProjectRecord>();
  private readonly tasks = new Map<string, TaskRecord>();
  private readonly dependencies = new Map<string, TaskDependencyRecord>();
  private readonly activityTypes = new Map<string, ActivityTypeRecord>();
  private readonly timesheets = new Map<string, TimesheetRecord>();

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly salesService?: SalesService,
  ) {}

  // ==========================================================================
  // Project Master Lifecycle
  // ==========================================================================

  async createProject(tenantId: string, dto: CreateProjectDto): Promise<ProjectRecord> {
    const code = dto.projectCode.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const existing = await this.dbService.query<{ id: string }>(
        'SELECT id FROM prj_projects WHERE project_code = $1 AND tenant_id = $2',
        [code, tenantId],
        tenantId,
      );
      if (existing.rows.length > 0) {
        throw new ConflictException(`Project code '${code}' already exists`);
      }
    } else {
      for (const p of this.projects.values()) {
        if (p.tenantId === tenantId && p.projectCode.toUpperCase() === code) {
          throw new ConflictException(`Project code '${code}' already exists`);
        }
      }
    }

    const id = `prj_${crypto.randomBytes(8).toString('hex')}`;
    const record: ProjectRecord = {
      id,
      tenantId,
      projectCode: code,
      projectName: dto.projectName.trim(),
      customerId: dto.customerId || null,
      projectType: dto.projectType || 'CLIENT',
      status: 'IN_PROGRESS',
      priority: dto.priority || 'MEDIUM',
      startDate: new Date(dto.startDate),
      expectedEndDate: dto.expectedEndDate ? new Date(dto.expectedEndDate) : null,
      actualEndDate: null,
      estimatedCost: dto.estimatedCost || 0,
      totalBudget: dto.totalBudget || 0,
      actualLaborCost: 0,
      actualMaterialCost: 0,
      billingRate: dto.billingRate || 0,
      percentComplete: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO prj_projects (id, tenant_id, project_code, project_name, customer_id, project_type, status, priority, start_date, expected_end_date, estimated_cost, total_budget, actual_labor_cost, actual_material_cost, billing_rate, percent_complete, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
        [
          id,
          tenantId,
          record.projectCode,
          record.projectName,
          record.customerId,
          record.projectType,
          record.status,
          record.priority,
          record.startDate,
          record.expectedEndDate,
          record.estimatedCost,
          record.totalBudget,
          0,
          0,
          record.billingRate,
          0,
          record.createdAt,
          record.updatedAt,
        ],
        tenantId,
      );
    }

    this.projects.set(id, record);
    this.logger.log(`[ProjectsService] Created project '${record.projectName}' (${record.projectCode})`);
    return record;
  }

  async getProject(tenantId: string, id: string): Promise<ProjectRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        project_code: string;
        project_name: string;
        customer_id: string | null;
        project_type: any;
        status: any;
        priority: any;
        start_date: Date;
        expected_end_date: Date | null;
        actual_end_date: Date | null;
        estimated_cost: string | number;
        total_budget: string | number;
        actual_labor_cost: string | number;
        actual_material_cost: string | number;
        billing_rate: string | number;
        percent_complete: string | number;
        created_at: Date;
        updated_at: Date;
      }>(
        'SELECT * FROM prj_projects WHERE id = $1 AND tenant_id = $2',
        [id, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Project '${id}' not found`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        projectCode: r.project_code,
        projectName: r.project_name,
        customerId: r.customer_id,
        projectType: r.project_type,
        status: r.status,
        priority: r.priority,
        startDate: new Date(r.start_date),
        expectedEndDate: r.expected_end_date ? new Date(r.expected_end_date) : null,
        actualEndDate: r.actual_end_date ? new Date(r.actual_end_date) : null,
        estimatedCost: Number(r.estimated_cost),
        totalBudget: Number(r.total_budget),
        actualLaborCost: Number(r.actual_labor_cost),
        actualMaterialCost: Number(r.actual_material_cost),
        billingRate: Number(r.billing_rate),
        percentComplete: Number(r.percent_complete),
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const p = this.projects.get(id);
    if (!p || p.tenantId !== tenantId) {
      throw new NotFoundException(`Project '${id}' not found`);
    }
    return p;
  }

  async listProjects(tenantId: string, status?: ProjectStatus): Promise<ProjectRecord[]> {
    if (this.dbService?.getPool?.()) {
      let sql = 'SELECT * FROM prj_projects WHERE tenant_id = $1';
      const params: any[] = [tenantId];
      if (status) {
        params.push(status);
        sql += ` AND status = $${params.length}`;
      }
      sql += ' ORDER BY created_at DESC';

      const res = await this.dbService.query<any>(sql, params, tenantId);
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        projectCode: r.project_code,
        projectName: r.project_name,
        customerId: r.customer_id,
        projectType: r.project_type,
        status: r.status,
        priority: r.priority,
        startDate: new Date(r.start_date),
        expectedEndDate: r.expected_end_date ? new Date(r.expected_end_date) : null,
        actualEndDate: r.actual_end_date ? new Date(r.actual_end_date) : null,
        estimatedCost: Number(r.estimated_cost),
        totalBudget: Number(r.total_budget),
        actualLaborCost: Number(r.actual_labor_cost),
        actualMaterialCost: Number(r.actual_material_cost),
        billingRate: Number(r.billing_rate),
        percentComplete: Number(r.percent_complete),
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.projects.values()).filter((p) => {
      if (p.tenantId !== tenantId) return false;
      if (status && p.status !== status) return false;
      return true;
    });
  }

  // ==========================================================================
  // Task Hierarchy & Dependencies
  // ==========================================================================

  async createTask(tenantId: string, dto: CreateTaskDto): Promise<TaskRecord> {
    await this.getProject(tenantId, dto.projectId);

    const id = `tsk_${crypto.randomBytes(8).toString('hex')}`;
    const record: TaskRecord = {
      id,
      tenantId,
      projectId: dto.projectId,
      parentTaskId: dto.parentTaskId || null,
      taskName: dto.taskName.trim(),
      description: dto.description || null,
      priority: dto.priority || 'MEDIUM',
      status: 'OPEN',
      isMilestone: dto.isMilestone || false,
      expectedDurationDays: dto.expectedDurationDays || 1,
      progressPercent: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO prj_tasks (id, tenant_id, project_id, parent_task_id, task_name, description, priority, status, is_milestone, expected_duration_days, progress_percent, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [
          id,
          tenantId,
          record.projectId,
          record.parentTaskId,
          record.taskName,
          record.description,
          record.priority,
          record.status,
          record.isMilestone,
          record.expectedDurationDays,
          record.progressPercent,
          record.createdAt,
          record.updatedAt,
        ],
        tenantId,
      );
    }

    this.tasks.set(id, record);
    this.logger.log(`[ProjectsService] Created task '${record.taskName}' in project ${record.projectId}`);
    return record;
  }

  async addDependency(tenantId: string, dto: AddTaskDependencyDto): Promise<TaskDependencyRecord> {
    const id = `dep_${crypto.randomBytes(8).toString('hex')}`;
    const record: TaskDependencyRecord = {
      id,
      tenantId,
      predecessorTaskId: dto.predecessorTaskId,
      successorTaskId: dto.successorTaskId,
      dependencyType: dto.dependencyType || 'FINISH_TO_START',
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO prj_task_dependencies (id, tenant_id, predecessor_task_id, successor_task_id, dependency_type, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [id, tenantId, record.predecessorTaskId, record.successorTaskId, record.dependencyType, record.createdAt],
        tenantId,
      );
    }

    this.dependencies.set(id, record);
    return record;
  }

  // ==========================================================================
  // Activity Types & Timesheets
  // ==========================================================================

  async createActivityType(tenantId: string, dto: CreateActivityTypeDto): Promise<ActivityTypeRecord> {
    const name = dto.activityName.trim();
    const id = `act_${crypto.randomBytes(8).toString('hex')}`;
    const record: ActivityTypeRecord = {
      id,
      tenantId,
      activityName: name,
      standardCostingRate: dto.standardCostingRate,
      standardBillingRate: dto.standardBillingRate,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO prj_activity_types (id, tenant_id, activity_name, standard_costing_rate, standard_billing_rate, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [id, tenantId, record.activityName, record.standardCostingRate, record.standardBillingRate, record.createdAt],
        tenantId,
      );
    }

    this.activityTypes.set(id, record);
    return record;
  }

  async submitTimesheet(tenantId: string, dto: SubmitTimesheetDto): Promise<TimesheetRecord> {
    const project = await this.getProject(tenantId, dto.projectId);
    const code = dto.timesheetCode.trim().toUpperCase();

    const id = `ts_${crypto.randomBytes(8).toString('hex')}`;
    let totalBillableHours = 0;
    let totalNonBillableHours = 0;
    let totalBillableAmount = 0;
    let totalCostingAmount = 0;

    const entries: TimesheetEntryRecord[] = [];

    for (const item of dto.entries) {
      const isBillable = item.isBillable !== false;
      const bRate = item.billingRate || project.billingRate || 100;
      const cRate = item.costingRate || 50;

      if (isBillable) {
        totalBillableHours += item.hours;
        totalBillableAmount += Math.round(item.hours * bRate * 100) / 100;
      } else {
        totalNonBillableHours += item.hours;
      }
      totalCostingAmount += Math.round(item.hours * cRate * 100) / 100;

      const entryId = `tse_${crypto.randomBytes(8).toString('hex')}`;
      const entry: TimesheetEntryRecord = {
        id: entryId,
        tenantId,
        timesheetId: id,
        activityTypeId: item.activityTypeId,
        taskId: item.taskId || null,
        fromTime: new Date(item.fromTime),
        toTime: new Date(item.toTime),
        hours: item.hours,
        billingRate: bRate,
        costingRate: cRate,
        isBillable,
        createdAt: new Date(),
      };
      entries.push(entry);
    }

    const record: TimesheetRecord = {
      id,
      tenantId,
      timesheetCode: code,
      employeeId: dto.employeeId,
      projectId: dto.projectId,
      startDate: new Date(dto.startDate),
      endDate: new Date(dto.endDate),
      status: 'SUBMITTED',
      totalBillableHours,
      totalNonBillableHours,
      totalBillableAmount,
      totalCostingAmount,
      salesInvoiceId: null,
      entries,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO prj_timesheets (id, tenant_id, timesheet_code, employee_id, project_id, start_date, end_date, status, total_billable_hours, total_non_billable_hours, total_billable_amount, total_costing_amount, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          id,
          tenantId,
          record.timesheetCode,
          record.employeeId,
          record.projectId,
          record.startDate,
          record.endDate,
          record.status,
          record.totalBillableHours,
          record.totalNonBillableHours,
          record.totalBillableAmount,
          record.totalCostingAmount,
          record.createdAt,
          record.updatedAt,
        ],
        tenantId,
      );

      for (const e of entries) {
        await this.dbService.query(
          `INSERT INTO prj_timesheet_entries (id, tenant_id, timesheet_id, activity_type_id, task_id, from_time, to_time, hours, billing_rate, costing_rate, is_billable, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
          [e.id, tenantId, id, e.activityTypeId, e.taskId, e.fromTime, e.toTime, e.hours, e.billingRate, e.costingRate, e.isBillable, e.createdAt],
          tenantId,
        );
      }

      // Update project actual labor cost
      await this.dbService.query(
        'UPDATE prj_projects SET actual_labor_cost = actual_labor_cost + $1, updated_at = NOW() WHERE id = $2 AND tenant_id = $3',
        [totalCostingAmount, dto.projectId, tenantId],
        tenantId,
      );
    }

    project.actualLaborCost += totalCostingAmount;
    this.timesheets.set(id, record);
    this.logger.log(`[ProjectsService] Submitted timesheet ${record.timesheetCode} (${totalBillableHours} billable hrs, $${totalBillableAmount})`);
    return record;
  }

  async getTimesheet(tenantId: string, id: string): Promise<TimesheetRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        timesheet_code: string;
        employee_id: string;
        project_id: string;
        start_date: Date;
        end_date: Date;
        status: any;
        total_billable_hours: string | number;
        total_non_billable_hours: string | number;
        total_billable_amount: string | number;
        total_costing_amount: string | number;
        sales_invoice_id: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        'SELECT * FROM prj_timesheets WHERE id = $1 AND tenant_id = $2',
        [id, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Timesheet '${id}' not found`);
      }
      const r = res.rows[0];

      const entriesRes = await this.dbService.query<{
        id: string;
        tenant_id: string;
        timesheet_id: string;
        activity_type_id: string;
        task_id: string | null;
        from_time: Date;
        to_time: Date;
        hours: string | number;
        billing_rate: string | number;
        costing_rate: string | number;
        is_billable: boolean;
        created_at: Date;
      }>(
        'SELECT * FROM prj_timesheet_entries WHERE timesheet_id = $1 AND tenant_id = $2',
        [id, tenantId],
        tenantId,
      );

      return {
        id: r.id,
        tenantId: r.tenant_id,
        timesheetCode: r.timesheet_code,
        employeeId: r.employee_id,
        projectId: r.project_id,
        startDate: new Date(r.start_date),
        endDate: new Date(r.end_date),
        status: r.status,
        totalBillableHours: Number(r.total_billable_hours),
        totalNonBillableHours: Number(r.total_non_billable_hours),
        totalBillableAmount: Number(r.total_billable_amount),
        totalCostingAmount: Number(r.total_costing_amount),
        salesInvoiceId: r.sales_invoice_id,
        entries: entriesRes.rows.map((e) => ({
          id: e.id,
          tenantId: e.tenant_id,
          timesheetId: e.timesheet_id,
          activityTypeId: e.activity_type_id,
          taskId: e.task_id,
          fromTime: new Date(e.from_time),
          toTime: new Date(e.to_time),
          hours: Number(e.hours),
          billingRate: Number(e.billing_rate),
          costingRate: Number(e.costing_rate),
          isBillable: e.is_billable,
          createdAt: new Date(e.created_at),
        })),
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const ts = this.timesheets.get(id);
    if (!ts || ts.tenantId !== tenantId) {
      throw new NotFoundException(`Timesheet '${id}' not found`);
    }
    return ts;
  }

  // ==========================================================================
  // Commercial Timesheet-to-Invoice Conversion
  // ==========================================================================

  async billTimesheet(tenantId: string, timesheetId: string, dto: BillTimesheetDto = {}) {
    const ts = await this.getTimesheet(tenantId, timesheetId);
    if (ts.status === 'BILLED') {
      throw new BadRequestException('Timesheet is already billed');
    }
    if (ts.totalBillableAmount <= 0) {
      throw new BadRequestException('Cannot bill a timesheet with zero billable amount');
    }

    const project = await this.getProject(tenantId, ts.projectId);
    let invoiceId: string = `inv_${crypto.randomBytes(8).toString('hex')}`;

    // If SalesService is linked and project has customer, generate billable sales order
    if (this.salesService && project.customerId) {
      try {
        const so = await this.salesService.createSalesOrder(tenantId, {
          soNumber: `SO-TS-${ts.timesheetCode}`,
          customerId: project.customerId,
          orderDate: new Date().toISOString(),
          items: [
            {
              itemId: 'itm_timesheet_service',
              qty: ts.totalBillableHours,
              unitPrice: Math.round((ts.totalBillableAmount / ts.totalBillableHours) * 100) / 100,
            },
          ],
        });
        invoiceId = so.id;
      } catch (err: any) {
        this.logger.warn(`Could not auto-link commercial Sales Order: ${err?.message}`);
      }
    }

    ts.status = 'BILLED';
    ts.salesInvoiceId = invoiceId;

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        "UPDATE prj_timesheets SET status = 'BILLED', sales_invoice_id = $1, updated_at = NOW() WHERE id = $2 AND tenant_id = $3",
        [invoiceId, timesheetId, tenantId],
        tenantId,
      );
    }

    this.timesheets.set(timesheetId, ts);
    this.logger.log(`[ProjectsService] Billed timesheet ${ts.timesheetCode} for $${ts.totalBillableAmount} (Invoice/SO: ${invoiceId})`);
    return {
      timesheetId,
      status: 'BILLED',
      billedAmount: ts.totalBillableAmount,
      billedHours: ts.totalBillableHours,
      invoiceId,
    };
  }
}
