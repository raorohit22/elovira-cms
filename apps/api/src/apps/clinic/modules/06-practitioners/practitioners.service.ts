import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, NotFoundException, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { PractitionerRecord } from '../../clinic.types';

@Injectable()
export class PractitionersService {
  private readonly logger = new Logger(PractitionersService.name);
  private readonly memoryPractitioners = new Map<string, PractitionerRecord>();

  constructor(@Optional() private readonly repository?: ClinicRepository, @Optional() private readonly memory?: ClinicMemoryStore) {}

  async registerPractitioner(
    tenantId: string,
    dto: { licenseNumber: string; firstName: string; lastName: string; specialty: string; consultationFee?: number },
  ): Promise<PractitionerRecord> {
    const id = `doc_${crypto.randomBytes(8).toString('hex')}`;
    const record: PractitionerRecord = {
      id,
      tenantId,
      licenseNumber: dto.licenseNumber.trim(),
      firstName: dto.firstName.trim(),
      lastName: dto.lastName.trim(),
      specialty: dto.specialty.trim(),
      consultationFee: dto.consultationFee || 100.0,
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
    return Array.from((this.memory ? this.memory.practitioners : this.memoryPractitioners).values()).filter((p) => p.tenantId === tenantId && p.isActive);
  }
}
