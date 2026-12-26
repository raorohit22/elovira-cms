/**
 * @fileoverview Geographic Master Data PostgreSQL Repository (Countries, States, Cities)
 * @module apps/clinic/modules/branches/geographic.repository
 */

import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';

export interface UpsertCountryDto {
  code: string;
  name: string;
  isoAlpha3?: string;
  phoneCode?: string;
  flagCode?: string;
  status?: string;
}

export interface UpsertStateDto {
  countryId?: string;
  countryCode: string;
  stateCode?: string;
  name: string;
  status?: string;
}

export interface UpsertCityDto {
  stateId?: string;
  countryCode: string;
  stateName: string;
  districtName?: string;
  postalCode?: string;
  name: string;
  status?: string;
}

@Injectable()
export class GeographicRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async listCountries(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, tenant_id AS "tenantId", code, name, iso_alpha3 AS "isoAlpha3", phone_code AS "phoneCode",
              flag_code AS "flagCode", status, is_global_shared AS "isGlobalShared"
       FROM (
         SELECT DISTINCT ON (UPPER(code)) *
         FROM cln_countries
         WHERE tenant_id = $1 OR (is_global_shared = true AND tenant_id = 'system')
         ORDER BY UPPER(code), (CASE WHEN tenant_id = $1 THEN 0 ELSE 1 END) ASC
       ) c
       ORDER BY name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createCountry(tenantId: string, dto: UpsertCountryDto) {
    const code = dto.code.trim().toUpperCase();
    const name = dto.name.trim();
    const dup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_countries WHERE tenant_id = $1 AND (UPPER(code) = $2 OR LOWER(name) = LOWER($3)) LIMIT 1`,
      [tenantId, code, name],
      tenantId,
    );
    if (dup.rows[0]) throw new ConflictException(`Country '${name}' (${code}) already exists`);

    const id = `cnt_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_countries (id, tenant_id, code, name, iso_alpha3, phone_code, flag_code, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, tenant_id AS "tenantId", code, name, iso_alpha3 AS "isoAlpha3", phone_code AS "phoneCode", flag_code AS "flagCode", status, is_global_shared AS "isGlobalShared"`,
      [id, tenantId, code, name, dto.isoAlpha3?.trim().toUpperCase() || null, dto.phoneCode?.trim() || null, (dto.flagCode || code).toLowerCase(), dto.status || 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateCountry(tenantId: string, id: string, dto: Partial<UpsertCountryDto>) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cln_countries
       SET code = COALESCE($1, code), name = COALESCE($2, name), iso_alpha3 = COALESCE($3, iso_alpha3),
           phone_code = COALESCE($4, phone_code), flag_code = COALESCE($5, flag_code), status = COALESCE($6, status), updated_at = NOW()
       WHERE tenant_id = $7 AND id = $8
       RETURNING id, tenant_id AS "tenantId", code, name, iso_alpha3 AS "isoAlpha3", phone_code AS "phoneCode", flag_code AS "flagCode", status, is_global_shared AS "isGlobalShared"`,
      [dto.code?.trim().toUpperCase() ?? null, dto.name?.trim() ?? null, dto.isoAlpha3?.trim().toUpperCase() ?? null, dto.phoneCode?.trim() ?? null, dto.flagCode?.trim().toLowerCase() ?? null, dto.status ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Country '${id}' not found in current tenant`);
    return res.rows[0];
  }

  async deleteCountry(tenantId: string, id: string) {
    const cur = await this.dbService.query<{ code: string; name: string; tenant_id: string }>(
      `SELECT code, name, tenant_id FROM cln_countries WHERE id = $1 AND (tenant_id = $2 OR (is_global_shared = true AND tenant_id = 'system'))`,
      [id, tenantId],
      tenantId,
    );
    if (!cur.rows[0]) throw new NotFoundException(`Country '${id}' not found`);
    if (cur.rows[0].tenant_id !== tenantId) {
      throw new ConflictException(`Platform-shared country '${cur.rows[0].name}' cannot be deleted by tenant`);
    }
    const deps = await this.dbService.query<{ cnt: string }>(
      `SELECT ((SELECT COUNT(*) FROM cln_states WHERE tenant_id = $1 AND UPPER(country_code) = UPPER($2))
             + (SELECT COUNT(*) FROM cln_pincodes WHERE tenant_id = $1 AND UPPER(country_code) = UPPER($2)))::text AS cnt`,
      [tenantId, cur.rows[0].code],
      tenantId,
    );
    if (Number(deps.rows[0]?.cnt || 0) > 0) {
      throw new ConflictException(`Country '${cur.rows[0].name}' has dependent states or pincodes. Deactivate instead.`);
    }
    await this.dbService.query(`DELETE FROM cln_countries WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listStates(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT s.id, s.tenant_id AS "tenantId", s.country_id AS "countryId", s.country_code AS "countryCode",
              s.state_code AS "stateCode", COALESCE(c.name, s.country_code) AS "countryName",
              COALESCE(c.flag_code, LOWER(s.country_code)) AS "flagCode", s.name, s.status, s.is_global_shared AS "isGlobalShared"
       FROM (
         SELECT DISTINCT ON (UPPER(country_code), LOWER(name)) *
         FROM cln_states
         WHERE tenant_id = $1 OR (is_global_shared = true AND tenant_id = 'system')
         ORDER BY UPPER(country_code), LOWER(name), (CASE WHEN tenant_id = $1 THEN 0 ELSE 1 END) ASC
       ) s
       LEFT JOIN cln_countries c ON UPPER(c.code) = UPPER(s.country_code) AND (c.tenant_id = $1 OR (c.is_global_shared = true AND c.tenant_id = 'system'))
       ORDER BY s.name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createState(tenantId: string, dto: UpsertStateDto) {
    const countryCode = dto.countryCode.trim().toUpperCase();
    const name = dto.name.trim();
    const dup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_states WHERE tenant_id = $1 AND UPPER(country_code) = $2 AND LOWER(name) = LOWER($3) LIMIT 1`,
      [tenantId, countryCode, name],
      tenantId,
    );
    if (dup.rows[0]) throw new ConflictException(`State '${name}' already exists for ${countryCode}`);

    const countryLookup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_countries WHERE UPPER(code) = $1 AND (tenant_id = $2 OR (is_global_shared = true AND tenant_id = 'system')) ORDER BY (CASE WHEN tenant_id = $2 THEN 0 ELSE 1 END) ASC LIMIT 1`,
      [countryCode, tenantId],
      tenantId,
    );
    const id = `stt_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_states (id, tenant_id, country_id, country_code, state_code, name, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, tenant_id AS "tenantId", country_id AS "countryId", country_code AS "countryCode", state_code AS "stateCode", name, status, is_global_shared AS "isGlobalShared"`,
      [id, tenantId, dto.countryId || countryLookup.rows[0]?.id || null, countryCode, dto.stateCode?.trim().toUpperCase() || null, name, dto.status || 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateState(tenantId: string, id: string, dto: Partial<UpsertStateDto>) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cln_states
       SET country_id = COALESCE($1, country_id), country_code = COALESCE($2, country_code),
           state_code = COALESCE($3, state_code), name = COALESCE($4, name), status = COALESCE($5, status), updated_at = NOW()
       WHERE tenant_id = $6 AND id = $7
       RETURNING id, tenant_id AS "tenantId", country_id AS "countryId", country_code AS "countryCode", state_code AS "stateCode", name, status, is_global_shared AS "isGlobalShared"`,
      [dto.countryId ?? null, dto.countryCode?.trim().toUpperCase() ?? null, dto.stateCode?.trim().toUpperCase() ?? null, dto.name?.trim() ?? null, dto.status ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`State '${id}' not found in current tenant`);
    return res.rows[0];
  }

  async deleteState(tenantId: string, id: string) {
    const cur = await this.dbService.query<{ name: string; country_code: string; tenant_id: string }>(
      `SELECT name, country_code, tenant_id FROM cln_states WHERE id = $1 AND (tenant_id = $2 OR (is_global_shared = true AND tenant_id = 'system'))`,
      [id, tenantId],
      tenantId,
    );
    if (!cur.rows[0]) throw new NotFoundException(`State '${id}' not found`);
    if (cur.rows[0].tenant_id !== tenantId) {
      throw new ConflictException(`Platform-shared state '${cur.rows[0].name}' cannot be deleted by tenant`);
    }
    const deps = await this.dbService.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt FROM cln_cities WHERE tenant_id = $1 AND (state_id = $2 OR (UPPER(country_code) = UPPER($3) AND LOWER(state_name) = LOWER($4)))`,
      [tenantId, id, cur.rows[0].country_code, cur.rows[0].name],
      tenantId,
    );
    if (Number(deps.rows[0]?.cnt || 0) > 0) {
      throw new ConflictException(`State '${cur.rows[0].name}' has dependent cities. Deactivate instead.`);
    }
    await this.dbService.query(`DELETE FROM cln_states WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listCities(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT ct.id, ct.tenant_id AS "tenantId", ct.state_id AS "stateId", ct.country_code AS "countryCode",
              COALESCE(c.name, ct.country_code) AS "countryName", COALESCE(c.flag_code, LOWER(ct.country_code)) AS "flagCode",
              ct.state_name AS "stateName", ct.district_name AS "districtName", ct.postal_code AS "postalCode",
              ct.name, ct.status, ct.is_global_shared AS "isGlobalShared"
       FROM (
         SELECT DISTINCT ON (UPPER(country_code), LOWER(state_name), LOWER(name)) *
         FROM cln_cities
         WHERE tenant_id = $1 OR (is_global_shared = true AND tenant_id = 'system')
         ORDER BY UPPER(country_code), LOWER(state_name), LOWER(name), (CASE WHEN tenant_id = $1 THEN 0 ELSE 1 END) ASC
       ) ct
       LEFT JOIN cln_countries c ON UPPER(c.code) = UPPER(ct.country_code) AND (c.tenant_id = $1 OR (c.is_global_shared = true AND c.tenant_id = 'system'))
       ORDER BY ct.name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createCity(tenantId: string, dto: UpsertCityDto) {
    const countryCode = dto.countryCode.trim().toUpperCase();
    const stateName = dto.stateName.trim();
    const name = dto.name.trim();
    const dup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_cities WHERE tenant_id = $1 AND UPPER(country_code) = $2 AND LOWER(state_name) = LOWER($3) AND LOWER(name) = LOWER($4) LIMIT 1`,
      [tenantId, countryCode, stateName, name],
      tenantId,
    );
    if (dup.rows[0]) throw new ConflictException(`City '${name}' already exists in ${stateName}`);

    const stLookup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_states WHERE UPPER(country_code) = $1 AND LOWER(name) = LOWER($2) AND (tenant_id = $3 OR (is_global_shared = true AND tenant_id = 'system')) ORDER BY (CASE WHEN tenant_id = $3 THEN 0 ELSE 1 END) ASC LIMIT 1`,
      [countryCode, stateName, tenantId],
      tenantId,
    );
    const id = `cty_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_cities (id, tenant_id, state_id, country_code, state_name, district_name, postal_code, name, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, tenant_id AS "tenantId", state_id AS "stateId", country_code AS "countryCode", state_name AS "stateName", district_name AS "districtName", postal_code AS "postalCode", name, status, is_global_shared AS "isGlobalShared"`,
      [id, tenantId, dto.stateId || stLookup.rows[0]?.id || null, countryCode, stateName, dto.districtName?.trim() || null, dto.postalCode?.trim().toUpperCase() || null, name, dto.status || 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateCity(tenantId: string, id: string, dto: Partial<UpsertCityDto>) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cln_cities
       SET state_id = COALESCE($1, state_id), country_code = COALESCE($2, country_code),
           state_name = COALESCE($3, state_name), district_name = COALESCE($4, district_name),
           postal_code = COALESCE($5, postal_code), name = COALESCE($6, name), status = COALESCE($7, status), updated_at = NOW()
       WHERE tenant_id = $8 AND id = $9
       RETURNING id, tenant_id AS "tenantId", state_id AS "stateId", country_code AS "countryCode", state_name AS "stateName", district_name AS "districtName", postal_code AS "postalCode", name, status, is_global_shared AS "isGlobalShared"`,
      [dto.stateId ?? null, dto.countryCode?.trim().toUpperCase() ?? null, dto.stateName?.trim() ?? null, dto.districtName?.trim() ?? null, dto.postalCode?.trim().toUpperCase() ?? null, dto.name?.trim() ?? null, dto.status ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`City '${id}' not found in current tenant`);
    return res.rows[0];
  }

  async deleteCity(tenantId: string, id: string) {
    const cur = await this.dbService.query<{ name: string; tenant_id: string }>(
      `SELECT name, tenant_id FROM cln_cities WHERE id = $1 AND (tenant_id = $2 OR (is_global_shared = true AND tenant_id = 'system'))`,
      [id, tenantId],
      tenantId,
    );
    if (!cur.rows[0]) throw new NotFoundException(`City '${id}' not found`);
    if (cur.rows[0].tenant_id !== tenantId) {
      throw new ConflictException(`Platform-shared city '${cur.rows[0].name}' cannot be deleted by tenant`);
    }
    const deps = await this.dbService.query<{ cnt: string }>(
      `SELECT ((SELECT COUNT(*) FROM cln_pincodes WHERE tenant_id = $1 AND (city_id = $2 OR LOWER(city_name) = LOWER($3)))
             + (SELECT COUNT(*) FROM cln_branches WHERE tenant_id = $1 AND LOWER(city) = LOWER($3)))::text AS cnt`,
      [tenantId, id, cur.rows[0].name],
      tenantId,
    );
    if (Number(deps.rows[0]?.cnt || 0) > 0) {
      throw new ConflictException(`City '${cur.rows[0].name}' is linked to pincodes or branches. Deactivate instead.`);
    }
    await this.dbService.query(`DELETE FROM cln_cities WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }
}
