/**
 * @fileoverview Patient Directory & Full-Text Search Service (Module 03)
 * @module apps/clinic/modules/03-patient-directory/patient-directory.service
 * @description
 * High-performance clinical patient directory providing full-text inverted index
 * keyword retrieval, MRN lookups, and fuzzy typo-tolerant matching via SearchService.
 */

import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, NotFoundException, Optional, Logger } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { PatientRecord } from '../../clinic.types';
import { SearchService } from '../../../../modules/search/search.service';
import { SearchResponse } from '../../../../modules/search/search.types';

@Injectable()
export class PatientDirectoryService {
  private readonly logger = new Logger(PatientDirectoryService.name);

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly searchService?: SearchService,
  ) {}

  /**
   * Searches patient directory using indexed full-text inverted index when available,
   * with automatic fallback to repository or in-memory linear filter.
   */
  async searchPatients(tenantId: string, query: string): Promise<PatientRecord[]> {
    const q = query.trim().toLowerCase();

    // 1. Search via Core SearchService inverted index if populated
    if (this.searchService && q) {
      try {
        const searchResult = await this.searchService.search(tenantId, {
          q,
          entityTypes: ['Patient'],
          fuzzy: true,
        });

        if (searchResult.results.length > 0) {
          const matchedIds = new Set(searchResult.results.map((r) => r.id));
          const list = this.memory ? Array.from(this.memory.patients.values()) : [];
          const matched = list.filter((p: any) => p.tenantId === tenantId && matchedIds.has(p.id));
          if (matched.length > 0) {
            return matched as PatientRecord[];
          }
        }
      } catch (err) {
        this.logger.warn(`[PatientDirectoryService] Core search failed, using fallback: ${(err as Error).message}`);
      }
    }

    // 2. Primary fallback
    if (this.repository) {
      return this.repository.searchPatients(tenantId, query);
    }
    const list = this.memory ? Array.from(this.memory.patients.values()) : [];
    return list.filter(
      (p: any) =>
        p.tenantId === tenantId &&
        (p.firstName.toLowerCase().includes(q) ||
          p.lastName.toLowerCase().includes(q) ||
          p.phone.includes(q) ||
          p.mrn.toLowerCase().includes(q)),
    ) as PatientRecord[];
  }

  /**
   * Executes relevance-ranked fuzzy search returning full faceted metadata from core search engine.
   */
  async fullTextSearch(tenantId: string, q: string, fuzzy = true): Promise<SearchResponse | null> {
    if (!this.searchService) return null;
    return this.searchService.search(tenantId, {
      q,
      entityTypes: ['Patient'],
      fuzzy,
    });
  }

  async getPatient(tenantId: string, idOrMrn: string): Promise<PatientRecord> {
    const clean = idOrMrn.trim();
    if (this.repository) {
      let patient = await this.repository.findById(clean, tenantId);
      if (!patient) {
        patient = await this.repository.findPatientByMrn(tenantId, clean);
      }
      if (patient) return patient;
      throw new NotFoundException(`Patient '${idOrMrn}' not found for tenant: ${tenantId}`);
    }

    if (this.memory) {
      for (const p of this.memory.patients.values()) {
        if (p.tenantId === tenantId && (p.id === clean || p.mrn === clean)) {
          return p;
        }
      }
    }
    throw new NotFoundException(`Patient '${idOrMrn}' not found for tenant: ${tenantId}`);
  }

  async updatePatient(tenantId: string, id: string, dto: Partial<PatientRecord>): Promise<PatientRecord> {
    if (this.repository) {
      const existing = await this.repository.findById(id, tenantId);
      if (!existing) {
        throw new NotFoundException(`Patient '${id}' not found for tenant: ${tenantId}`);
      }
      const updated = await this.repository.update(id, dto, tenantId);
      if (this.searchService) {
        await this.searchService.indexDocument(tenantId, {
          id: updated.id,
          entityType: 'Patient',
          title: `${updated.firstName} ${updated.lastName} (${updated.mrn})`,
          body: `${updated.phone} ${updated.email || ''} ${updated.city || ''} ${updated.bloodGroup || ''}`,
          tags: [updated.gender, updated.bloodGroup || ''].filter(Boolean),
        });
      }
      return updated;
    }

    if (this.memory) {
      const p = this.memory.patients.get(id);
      if (p && p.tenantId === tenantId) {
        const updated = { ...p, ...dto, updatedAt: new Date() };
        this.memory.patients.set(id, updated);
        return updated as PatientRecord;
      }
    }
    throw new NotFoundException(`Patient '${id}' not found for tenant: ${tenantId}`);
  }

  async deletePatient(tenantId: string, id: string): Promise<{ success: boolean; archived: boolean }> {
    if (this.repository) {
      const ok = await this.repository.delete(id, tenantId);
      if (!ok) {
        throw new NotFoundException(`Patient '${id}' not found for tenant: ${tenantId}`);
      }
      return { success: true, archived: true };
    }
    if (this.memory) {
      const p = this.memory.patients.get(id);
      if (p && p.tenantId === tenantId) {
        p.isActive = false;
        p.updatedAt = new Date();
        return { success: true, archived: true };
      }
    }
    throw new NotFoundException(`Patient '${id}' not found for tenant: ${tenantId}`);
  }
}
