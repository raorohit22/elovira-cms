/**
 * @fileoverview Multi-Branch Clinic Management Service (Module 25)
 * @module apps/clinic/modules/25-branches/branches.service
 */

import { Injectable, Optional } from '@nestjs/common';
import { ClinicOperationsRepository } from '../../repositories/clinic-operations.repository';
import { BrandingService } from '../../../../modules/branding/branding.service';
import { TenantBrandConfig } from '../../../../modules/branding/branding.types';
import { UpdateThemeDto } from '../../../../modules/branding/dtos/update-theme.dto';
import { UpdateAssetsDto } from '../../../../modules/branding/dtos/update-assets.dto';
import { BranchesRepository, CreateBranchInput, BranchRecord } from './branches.repository';

@Injectable()
export class BranchesService {
  constructor(
    @Optional() private readonly operationsRepository?: ClinicOperationsRepository,
    @Optional() private readonly branchesRepository?: BranchesRepository,
    @Optional() private readonly brandingService?: BrandingService,
  ) {}

  async listBranches(tenantId: string): Promise<BranchRecord[]> {
    if (this.operationsRepository) {
      return (await this.operationsRepository.listBranches(tenantId)) as unknown as BranchRecord[];
    }
    return [];
  }

  async createBranch(tenantId: string, dto: CreateBranchInput): Promise<BranchRecord> {
    if (!this.branchesRepository) {
      throw new Error('BranchesRepository not initialized');
    }
    return this.branchesRepository.createBranch(tenantId, dto);
  }

  async updateBranch(tenantId: string, id: string, dto: Partial<CreateBranchInput>): Promise<BranchRecord> {
    if (!this.branchesRepository) {
      throw new Error('BranchesRepository not initialized');
    }
    return this.branchesRepository.updateBranch(tenantId, id, dto);
  }

  async deleteBranch(tenantId: string, id: string): Promise<{ success: boolean }> {
    if (!this.branchesRepository) {
      throw new Error('BranchesRepository not initialized');
    }
    return this.branchesRepository.deleteBranch(tenantId, id);
  }

  async getBranchBranding(tenantId: string): Promise<TenantBrandConfig | null> {
    return this.brandingService ? this.brandingService.getBranding(tenantId) : null;
  }

  async updateBranchBranding(
    tenantId: string,
    themeDto: UpdateThemeDto,
    assetsDto?: UpdateAssetsDto,
  ): Promise<TenantBrandConfig | null> {
    if (!this.brandingService) return null;
    await this.brandingService.updateTheme(tenantId, themeDto);
    if (assetsDto) {
      return this.brandingService.updateAssets(tenantId, assetsDto);
    }
    return this.brandingService.getBranding(tenantId);
  }
}
