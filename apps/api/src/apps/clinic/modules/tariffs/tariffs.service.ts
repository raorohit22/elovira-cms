import { ConflictException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';
import { ClinicOperationsRepository } from '../../repositories/clinic-operations.repository';
import { ClinicRepository } from '../../repositories/clinic.repository';

export interface SpecializationDto {
  code?: string;
  name: string;
  description?: string;
  image?: string;
  status?: string;
}

function slugUpper(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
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
    if (this.dbService?.getPool?.()) {
      const trf = await this.dbService.query<{ code: string; name: string }>(
        `SELECT code, name FROM cln_tariffs WHERE tenant_id = $1 AND id = $2`,
        [tenantId, id],
        tenantId,
      );
      if (trf.rows[0]) {
        const used = await this.dbService.query<{ cnt: string }>(
          `SELECT COUNT(*)::text AS cnt FROM cln_invoice_items WHERE tenant_id = $1 AND UPPER(item_code) = UPPER($2)`,
          [tenantId, trf.rows[0].code],
          tenantId,
        );
        if (Number(used.rows[0]?.cnt || 0) > 0) {
          throw new ConflictException(`Service '${trf.rows[0].name}' is billed on existing invoices. Deactivate it instead.`);
        }
      }
    }
    const ok = await this.operationsRepository.deleteTariff(tenantId, id);
    if (!ok) throw new NotFoundException(`Service tariff '${id}' not found`);
    return { deleted: true, id };
  }

  async listSpecializations(tenantId: string) {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<Record<string, unknown>>(
        `SELECT s.id, s.code, s.name, s.description, s.image_url AS image, s.status, s.is_active AS "isActive",
                s.created_at AS "createdAt", COUNT(p.id)::int AS "doctorCount"
         FROM cln_specializations s
         LEFT JOIN cln_practitioners p ON p.tenant_id = s.tenant_id AND LOWER(p.specialty) = LOWER(s.name)
         WHERE s.tenant_id = $1
         GROUP BY s.id, s.code, s.name, s.description, s.image_url, s.status, s.is_active, s.created_at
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
    const name = dto.name.trim();
    const code = slugUpper(dto.code || name);
    const dup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_specializations WHERE tenant_id = $1 AND (UPPER(code) = $2 OR LOWER(name) = LOWER($3)) LIMIT 1`,
      [tenantId, code, name],
      tenantId,
    );
    if (dup.rows[0]) throw new ConflictException(`Specialization '${name}' already exists`);

    const id = `spec_${crypto.randomBytes(6).toString('hex')}`;
    const status = dto.status || 'Active';
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_specializations (id, tenant_id, code, name, description, image_url, status, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, code, name, description, image_url AS image, status, is_active AS "isActive", created_at AS "createdAt"`,
      [id, tenantId, code, name, dto.description || '', dto.image || null, status, status === 'Active'],
      tenantId,
    );
    return { ...res.rows[0], doctorCount: 0 };
  }

  async updateSpecialization(tenantId: string, id: string, dto: Partial<SpecializationDto>) {
    if (!this.dbService?.getPool?.()) throw new NotFoundException('Database unavailable');
    const code = dto.code ? slugUpper(dto.code) : null;
    const isActive = dto.status ? dto.status === 'Active' : null;
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cln_specializations
       SET code = COALESCE($1, code), name = COALESCE($2, name), description = COALESCE($3, description),
           image_url = COALESCE($4, image_url), status = COALESCE($5, status), is_active = COALESCE($6, is_active), updated_at = NOW()
       WHERE tenant_id = $7 AND id = $8
       RETURNING id, code, name, description, image_url AS image, status, is_active AS "isActive", created_at AS "createdAt"`,
      [code, dto.name?.trim() ?? null, dto.description ?? null, dto.image ?? null, dto.status ?? null, isActive, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Specialization '${id}' not found`);
    return res.rows[0];
  }

  async deleteSpecialization(tenantId: string, id: string) {
    if (!this.dbService?.getPool?.()) throw new NotFoundException('Database unavailable');
    const cur = await this.dbService.query<{ name: string }>(
      `SELECT name FROM cln_specializations WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    if (!cur.rows[0]) throw new NotFoundException(`Specialization '${id}' not found`);
    const used = await this.dbService.query<{ cnt: string }>(
      `SELECT ((SELECT COUNT(*) FROM cln_practitioners WHERE tenant_id = $1 AND LOWER(specialty) = LOWER($2))
             + (SELECT COUNT(*) FROM cln_procedures_catalog WHERE tenant_id = $1 AND LOWER(specialty_name) = LOWER($2)))::text AS cnt`,
      [tenantId, cur.rows[0].name],
      tenantId,
    );
    if (Number(used.rows[0]?.cnt || 0) > 0) {
      throw new ConflictException(`Specialization '${cur.rows[0].name}' is assigned to active doctors or procedures. Deactivate instead.`);
    }
    await this.dbService.query(`DELETE FROM cln_specializations WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }
}
