import { BadRequestException, ForbiddenException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { RequestContext } from '../../../../common/context/request-context';
import {
  hasClinicStaffAccess,
  resolveOwnPatientRecordId,
} from '../../shared/patient-ownership.helper';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { BillingService } from '../16-billing/billing.service';
import { PackageInclusionItem, PackagesRepository } from './packages.repository';

@Injectable()
export class PackagesService {
  constructor(
    @Optional() private readonly pkgRepo?: PackagesRepository,
    @Optional() private readonly clinicRepo?: ClinicRepository,
    @Optional() private readonly billingService?: BillingService,
  ) {}

  async listPackages(tenantId: string) {
    return this.pkgRepo ? this.pkgRepo.listPackages(tenantId) : [];
  }

  async createPackage(
    tenantId: string,
    dto: {
      name: string;
      code?: string;
      category: string;
      specialty?: string;
      description?: string;
      branchId?: string;
      validityDays?: number;
      basePrice: number;
      packagePrice: number;
      taxRate?: number;
      inclusions?: PackageInclusionItem[];
    },
  ) {
    if (!this.pkgRepo) throw new NotFoundException('Packages repository unavailable');
    return this.pkgRepo.createPackage(tenantId, dto);
  }

  async updatePackage(
    tenantId: string,
    id: string,
    dto: { name?: string; category?: string; specialty?: string; packagePrice?: number; taxRate?: number; status?: string; inclusions?: PackageInclusionItem[] },
  ) {
    if (!this.pkgRepo) throw new NotFoundException('Packages repository unavailable');
    const updated = await this.pkgRepo.updatePackage(tenantId, id, dto);
    if (!updated) throw new NotFoundException(`Service package '${id}' not found`);
    return updated;
  }

  async deletePackage(tenantId: string, id: string) {
    if (!this.pkgRepo) throw new NotFoundException('Packages repository unavailable');
    const ok = await this.pkgRepo.deletePackage(tenantId, id);
    if (!ok) throw new NotFoundException(`Service package '${id}' not found`);
    return { archived: true, id };
  }

  async enrollPatient(tenantId: string, packageId: string, patientId: string) {
    if (!this.pkgRepo || !this.clinicRepo) throw new NotFoundException('Packages module dependencies unavailable');
    const pkg = await this.pkgRepo.findPackageById(tenantId, packageId);
    if (!pkg || pkg.status === 'ARCHIVED') {
      throw new NotFoundException(`Active service package '${packageId}' not found`);
    }
    const patient = await this.clinicRepo.findById(patientId, tenantId);
    if (!patient) {
      throw new NotFoundException(`Patient '${patientId}' not found`);
    }

    const enrollment = await this.pkgRepo.enrollPatient(tenantId, pkg, {
      id: patient.id,
      name: `${patient.firstName} ${patient.lastName}`.trim(),
      mrn: patient.mrn,
    });

    // Generate itemized invoice automatically via BillingService when patient enrolls.
    let invoiceId: string | null = null;
    if (this.billingService) {
      const taxAmount = Math.round((pkg.packagePrice * (pkg.taxRate / 100)) * 100) / 100;
      const invoice = await this.billingService.createInvoice(tenantId, {
        patientId: patient.id,
        taxAmount,
        items: [
          {
            itemType: 'PACKAGE',
            itemCode: pkg.code,
            description: `Service Package: ${pkg.name}`,
            quantity: 1,
            unitPrice: pkg.packagePrice,
          },
        ],
      });
      invoiceId = invoice.id;
    }

    return { ...enrollment, invoiceId };
  }

  async listEnrollments(tenantId: string, patientId?: string) {
    if (!this.pkgRepo) return [];
    const user = RequestContext.getUser();
    if (user && !hasClinicStaffAccess(user, ['clinic:packages:read'])) {
      const ownPatientId = await resolveOwnPatientRecordId(user, tenantId, this.clinicRepo);
      if (patientId && patientId !== ownPatientId) {
        throw new ForbiddenException('Access denied: patients may only view their own service packages');
      }
      return this.pkgRepo.listEnrollments(tenantId, ownPatientId);
    }
    return this.pkgRepo.listEnrollments(tenantId, patientId);
  }

  async redeemEntitlement(
    tenantId: string,
    enrollmentId: string,
    dto: { itemCode: string; quantity?: number; encounterId?: string; practitionerId?: string; notes?: string },
  ) {
    if (!this.pkgRepo) throw new NotFoundException('Packages repository unavailable');
    try {
      const updated = await this.pkgRepo.redeemEntitlement(tenantId, enrollmentId, dto);
      if (!updated) throw new NotFoundException(`Package enrollment '${enrollmentId}' not found`);
      return updated;
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      throw new BadRequestException((err as Error).message);
    }
  }
}
