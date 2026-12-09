/**
 * @fileoverview Geographic Master Data PostgreSQL Repository (Countries, States, Cities)
 * @module apps/clinic/modules/25-branches/geographic.repository
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';

@Injectable()
export class GeographicRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async listCountries(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, code, name, flag_code AS "flagCode", status FROM cln_countries WHERE tenant_id = $1 ORDER BY name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createCountry(tenantId: string, dto: { code: string; name: string; flagCode?: string; status?: string }) {
    const id = `cnt_${crypto.randomBytes(6).toString('hex')}`;
    const code = dto.code.trim().toUpperCase();
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_countries (id, tenant_id, code, name, flag_code, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (tenant_id, code) DO UPDATE SET name = EXCLUDED.name, status = EXCLUDED.status, updated_at = NOW()
       RETURNING id, code, name, flag_code AS "flagCode", status`,
      [id, tenantId, code, dto.name.trim(), (dto.flagCode || code).toLowerCase(), dto.status || 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateCountry(tenantId: string, id: string, dto: { name?: string; status?: string }) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cln_countries SET name = COALESCE($1, name), status = COALESCE($2, status), updated_at = NOW()
       WHERE tenant_id = $3 AND id = $4 RETURNING id, code, name, flag_code AS "flagCode", status`,
      [dto.name ?? null, dto.status ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Country '${id}' not found`);
    return res.rows[0];
  }

  async deleteCountry(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM cln_countries WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listStates(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT s.id, s.country_code AS "countryCode", COALESCE(c.name, s.country_code) AS "countryName",
              COALESCE(c.flag_code, LOWER(s.country_code)) AS "flagCode", s.name, s.status
       FROM cln_states s
       LEFT JOIN cln_countries c ON c.tenant_id = s.tenant_id AND c.code = s.country_code
       WHERE s.tenant_id = $1 ORDER BY s.name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createState(tenantId: string, dto: { countryCode: string; name: string; status?: string }) {
    const id = `stt_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_states (id, tenant_id, country_code, name, status)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, country_code AS "countryCode", name, status`,
      [id, tenantId, dto.countryCode.trim().toUpperCase(), dto.name.trim(), dto.status || 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateState(tenantId: string, id: string, dto: { countryCode?: string; name?: string; status?: string }) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cln_states SET country_code = COALESCE($1, country_code), name = COALESCE($2, name),
       status = COALESCE($3, status), updated_at = NOW() WHERE tenant_id = $4 AND id = $5
       RETURNING id, country_code AS "countryCode", name, status`,
      [dto.countryCode?.toUpperCase() ?? null, dto.name ?? null, dto.status ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`State '${id}' not found`);
    return res.rows[0];
  }

  async deleteState(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM cln_states WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listCities(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT ct.id, ct.country_code AS "countryCode", COALESCE(c.name, ct.country_code) AS "countryName",
              COALESCE(c.flag_code, LOWER(ct.country_code)) AS "flagCode", ct.state_name AS "stateName",
              ct.name, ct.status
       FROM cln_cities ct
       LEFT JOIN cln_countries c ON c.tenant_id = ct.tenant_id AND c.code = ct.country_code
       WHERE ct.tenant_id = $1 ORDER BY ct.name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createCity(tenantId: string, dto: { countryCode: string; stateName: string; name: string; status?: string }) {
    const id = `cty_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_cities (id, tenant_id, country_code, state_name, name, status)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, country_code AS "countryCode", state_name AS "stateName", name, status`,
      [id, tenantId, dto.countryCode.trim().toUpperCase(), dto.stateName.trim(), dto.name.trim(), dto.status || 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateCity(tenantId: string, id: string, dto: { countryCode?: string; stateName?: string; name?: string; status?: string }) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cln_cities SET country_code = COALESCE($1, country_code), state_name = COALESCE($2, state_name),
       name = COALESCE($3, name), status = COALESCE($4, status), updated_at = NOW()
       WHERE tenant_id = $5 AND id = $6 RETURNING id, country_code AS "countryCode", state_name AS "stateName", name, status`,
      [dto.countryCode?.toUpperCase() ?? null, dto.stateName ?? null, dto.name ?? null, dto.status ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`City '${id}' not found`);
    return res.rows[0];
  }

  async deleteCity(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM cln_cities WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }
}
