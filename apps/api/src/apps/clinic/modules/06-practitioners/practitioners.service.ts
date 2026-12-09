import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, NotFoundException, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { PractitionerRecord } from '../../clinic.types';
import { CreatePractitionerDto, UpdatePractitionerDto } from '../../dtos/clinic.dtos';

@Injectable()
export class PractitionersService {
  private readonly logger = new Logger(PractitionersService.name);
  private readonly memoryPractitioners = new Map<string, PractitionerRecord>();

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
  ) {}

  async registerPractitioner(
    tenantId: string,
    dto: CreatePractitionerDto,
  ): Promise<PractitionerRecord> {
    const id = `doc_${crypto.randomBytes(8).toString('hex')}`;
    const record: PractitionerRecord = {
      id,
      tenantId,
      licenseNumber: dto.licenseNumber.trim(),
      firstName: dto.firstName.trim(),
      lastName: dto.lastName.trim(),
      specialty: dto.specialty.trim(),
      phone: dto.phone?.trim(),
      email: dto.email?.trim(),
      consultationFee: dto.consultationFee ?? 100.0,
      defaultBranchId: dto.defaultBranchId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.repository) {
      await this.repository.createPractitioner(record);
    } else {
      (this.memory ? this.memory.practitioners : this.memoryPractitioners).set(id, record);
    }

    this.logger.log(`[PractitionersService] Registered practitioner Dr. ${record.firstName} ${record.lastName}`);
    return record;
  }

  async getPractitioner(tenantId: string, id: string): Promise<PractitionerRecord> {
    if (this.repository) {
      const doc = await this.repository.findPractitionerById(tenantId, id);
      if (!doc) throw new NotFoundException(`Practitioner '${id}' not found`);
      return doc;
    }
    const doc = (this.memory ? this.memory.practitioners : this.memoryPractitioners).get(id);
    if (!doc || doc.tenantId !== tenantId) throw new NotFoundException(`Practitioner '${id}' not found`);
    return doc;
  }

  async listPractitioners(tenantId: string): Promise<PractitionerRecord[]> {
    if (this.repository) {
      return this.repository.listPractitioners(tenantId);
    }
    return Array.from((this.memory ? this.memory.practitioners : this.memoryPractitioners).values()).filter(
      (p) => p.tenantId === tenantId && p.isActive,
    );
  }

  async updatePractitioner(
    tenantId: string,
    id: string,
    dto: UpdatePractitionerDto,
  ): Promise<PractitionerRecord> {
    if (this.repository) {
      const updated = await this.repository.updatePractitioner(tenantId, id, dto);
      if (!updated) throw new NotFoundException(`Practitioner '${id}' not found`);
      return updated;
    }
    const map = this.memory ? this.memory.practitioners : this.memoryPractitioners;
    const doc = map.get(id);
    if (!doc || doc.tenantId !== tenantId) throw new NotFoundException(`Practitioner '${id}' not found`);
    const updated = { ...doc, ...dto, updatedAt: new Date() };
    map.set(id, updated);
    return updated;
  }

  async deletePractitioner(tenantId: string, id: string): Promise<{ success: boolean; archived: boolean }> {
    if (this.repository) {
      const ok = await this.repository.archivePractitioner(tenantId, id);
      if (!ok) throw new NotFoundException(`Practitioner '${id}' not found`);
      return { success: true, archived: true };
    }
    const map = this.memory ? this.memory.practitioners : this.memoryPractitioners;
    const doc = map.get(id);
    if (!doc || doc.tenantId !== tenantId) throw new NotFoundException(`Practitioner '${id}' not found`);
    doc.isActive = false;
    doc.updatedAt = new Date();
    return { success: true, archived: true };
  }
}
