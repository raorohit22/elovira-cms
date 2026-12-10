import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';
import { ClinicOperationsRepository } from '../../repositories/clinic-operations.repository';
import { ClinicRepository } from '../../repositories/clinic.repository';

export interface SpecializationDto {
  name: string;
  description?: string;
  image?: string;
  status?: string;
}

@Injectable()
export class TariffsService {
  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly operationsRepository?: ClinicOperationsRepository,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  async listTariffs(tenantId: string, category?: string) {
    return this.operationsRepository ? this.operationsRepository.listTariffs(tenantId, category) : [];
  }

  async createTariff(
    tenantId: string,
    dto: { name: string; code?: string; category: string; description?: string; price: number; isActive?: boolean },
  ) {
    if (!this.operationsRepository) throw new NotFoundException('Operations repository unavailable');
    return this.operationsRepository.createTariff(tenantId, dto);
  }

  async updateTariff(
    tenantId: string,
    id: string,
    dto: { name?: string; category?: string; description?: string; price?: number; isActive?: boolean },
  ) {
    if (!this.operationsRepository) throw new NotFoundException('Operations repository unavailable');
    const updated = await this.operationsRepository.updateTariff(tenantId, id, dto);
    if (!updated) throw new NotFoundException(`Service tariff '${id}' not found`);
    return updated;
  }

  async deleteTariff(tenantId: string, id: string) {
    if (!this.operationsRepository) throw new NotFoundException('Operations repository unavailable');
    const ok = await this.operationsRepository.deleteTariff(tenantId, id);
    if (!ok) throw new NotFoundException(`Service tariff '${id}' not found`);
    return { deleted: true, id };
  }

  async listSpecializations(tenantId: string) {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<Record<string, unknown>>(
        `SELECT s.id, s.name, s.description, s.image_url AS image, s.status, s.created_at AS "createdAt",
                COUNT(p.id)::int AS "doctorCount"
         FROM cln_specializations s
         LEFT JOIN cln_practitioners p ON p.tenant_id = s.tenant_id AND LOWER(p.specialty) = LOWER(s.name)
         WHERE s.tenant_id = $1
         GROUP BY s.id, s.name, s.description, s.image_url, s.status, s.created_at
         ORDER BY s.name ASC`,
        [tenantId],
        tenantId,
      );
      if (res.rows.length > 0) return res.rows;
    }
    return this.operationsRepository ? this.operationsRepository.listSpecializations(tenantId) : [];
  }

  async createSpecialization(tenantId: string, dto: SpecializationDto) {
    if (!this.dbService?.getPool?.()) throw new NotFoundException('Database unavailable');
    const id = `spec_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_specializations (id, tenant_id, name, description, image_url, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, description, image_url AS image, status, created_at AS "createdAt"`,
      [id, tenantId, dto.name.trim(), dto.description || '', dto.image || null, dto.status || 'Active'],
      tenantId,
    );
    return { ...res.rows[0], doctorCount: 0 };
  }

  async updateSpecialization(tenantId: string, id: string, dto: Partial<SpecializationDto>) {
    if (!this.dbService?.getPool?.()) throw new NotFoundException('Database unavailable');
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cln_specializations
       SET name = COALESCE($1, name), description = COALESCE($2, description),
           image_url = COALESCE($3, image_url), status = COALESCE($4, status), updated_at = NOW()
       WHERE tenant_id = $5 AND id = $6
       RETURNING id, name, description, image_url AS image, status, created_at AS "createdAt"`,
      [dto.name ?? null, dto.description ?? null, dto.image ?? null, dto.status ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Specialization '${id}' not found`);
    return res.rows[0];
  }

  async deleteSpecialization(tenantId: string, id: string) {
    if (!this.dbService?.getPool?.()) throw new NotFoundException('Database unavailable');
    await this.dbService.query(`DELETE FROM cln_specializations WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }
}
