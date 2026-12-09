/**
 * @fileoverview Community Medical Camp & Outreach Repository
 * @module apps/clinic/modules/31-specialty-clinical/camps.repository
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';
import { CreateCampScreeningInput, CreateMedicalCampInput } from './specialty-clinical.types';

@Injectable()
export class CampsRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async listCamps(tenantId: string) {
    const res = await this.dbService.query(
      `SELECT * FROM his_medical_camps WHERE tenant_id = $1 ORDER BY start_date DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async findCampById(tenantId: string, campId: string) {
    const res = await this.dbService.query<{
      id: string;
      latitude: string | number | null;
      longitude: string | number | null;
      geofence_radius_meters: number | null;
    }>(
      `SELECT * FROM his_medical_camps WHERE id = $1 AND tenant_id = $2 LIMIT 1`,
      [campId, tenantId],
      tenantId,
    );
    return res.rows[0] || null;
  }

  async createCamp(tenantId: string, dto: CreateMedicalCampInput) {
    const docRes = await this.dbService.query<{ first_name: string; last_name: string }>(
      `SELECT first_name, last_name FROM cln_practitioners WHERE id = $1 AND tenant_id = $2 LIMIT 1`,
      [dto.leadPhysicianId, tenantId],
      tenantId,
    );
    const leadName = docRes.rows[0]
      ? `Dr. ${docRes.rows[0].first_name} ${docRes.rows[0].last_name}`.trim()
      : 'Camp Lead Physician';

    const id = `camp_${crypto.randomBytes(6).toString('hex')}`;
    const code = dto.campCode || `CMP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const res = await this.dbService.query(
      `INSERT INTO his_medical_camps
       (id, tenant_id, branch_id, camp_code, name, camp_type, venue_address, target_village_or_ward,
        latitude, longitude, geofence_radius_meters, start_date, end_date, lead_physician_id,
        lead_physician_name, target_beneficiaries, budget_allocated, sponsoring_ngo_or_partner, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
       RETURNING *`,
      [
        id,
        tenantId,
        dto.branchId || 'br_main_system',
        code,
        dto.name,
        dto.campType,
        dto.venueAddress,
        dto.targetVillageOrWard,
        dto.latitude ?? null,
        dto.longitude ?? null,
        dto.geofenceRadiusMeters ?? 500,
        dto.startDate,
        dto.endDate,
        dto.leadPhysicianId,
        leadName,
        dto.targetBeneficiaries ?? 100,
        dto.budgetAllocated ?? 0,
        dto.sponsoringNgoOrPartner || null,
        dto.status || 'ACTIVE',
      ],
      tenantId,
    );
    return res.rows[0];
  }

  async updateCamp(tenantId: string, campId: string, patch: { status?: string; budgetSpent?: number; concludedNotes?: string }) {
    const res = await this.dbService.query(
      `UPDATE his_medical_camps SET
        status = COALESCE($3, status),
        budget_spent = COALESCE($4, budget_spent),
        concluded_notes = COALESCE($5, concluded_notes),
        updated_at = NOW()
       WHERE id = $1 AND tenant_id = $2
       RETURNING *`,
      [campId, tenantId, patch.status ?? null, patch.budgetSpent ?? null, patch.concludedNotes ?? null],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Medical camp '${campId}' not found`);
    return res.rows[0];
  }

  async listCampScreenings(tenantId: string, campId: string) {
    const res = await this.dbService.query(
      `SELECT * FROM his_camp_beneficiary_screenings WHERE camp_id = $1 AND tenant_id = $2 ORDER BY screened_at DESC`,
      [campId, tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createCampScreening(tenantId: string, campId: string, dto: CreateCampScreeningInput) {
    const docRes = await this.dbService.query<{ first_name: string; last_name: string }>(
      `SELECT first_name, last_name FROM cln_practitioners WHERE id = $1 AND tenant_id = $2 LIMIT 1`,
      [dto.screenedByPhysicianId, tenantId],
      tenantId,
    );
    const docName = docRes.rows[0]
      ? `Dr. ${docRes.rows[0].first_name} ${docRes.rows[0].last_name}`.trim()
      : 'Camp Screener';

    return this.dbService.transaction(async (client) => {
      const id = `cscr_${crypto.randomBytes(6).toString('hex')}`;
      const tokenNumber = `C-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const scrRes = await client.query(
        `INSERT INTO his_camp_beneficiary_screenings
         (id, camp_id, tenant_id, token_number, beneficiary_name, masked_national_id, age_years,
          gender, phone_contact, village_or_district, chief_complaints, vitals_json,
          screening_outcome, referral_urgency, referral_hospital_branch_id, referral_department,
          referral_notes, dispensed_medications_json, screened_by_physician_id, screened_by_physician_name)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
         RETURNING *`,
        [
          id,
          campId,
          tenantId,
          tokenNumber,
          dto.beneficiaryName,
          dto.maskedNationalId || null,
          dto.ageYears,
          dto.gender,
          dto.phoneContact,
          dto.villageOrDistrict,
          dto.chiefComplaints,
          JSON.stringify(dto.vitals || {}),
          dto.screeningOutcome,
          dto.referralUrgency || 'NONE',
          dto.referralHospitalBranchId || null,
          dto.referralDepartment || null,
          dto.referralNotes || null,
          JSON.stringify(dto.dispensedMedications || []),
          dto.screenedByPhysicianId,
          docName,
        ],
      );
      await client.query(
        `UPDATE his_medical_camps
         SET actual_beneficiaries_screened = actual_beneficiaries_screened + 1, updated_at = NOW()
         WHERE id = $1 AND tenant_id = $2`,
        [campId, tenantId],
      );
      return scrRes.rows[0];
    }, tenantId);
  }
}
