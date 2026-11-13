/**
 * @fileoverview Multi-Branch Clinic Management Service (Module 25)
 * @module apps/clinic/modules/25-branches/branches.service
 * @description
 * Manages physical and virtual clinic branches, locations, operating hours,
 * and location-specific white-label branding letterheads.
 */

import { Injectable, Optional } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { BrandingService } from '../../../../modules/branding/branding.service';
import { TenantBrandConfig } from '../../../../modules/branding/branding.types';
import { UpdateThemeDto } from '../../../../modules/branding/dtos/update-theme.dto';
import { UpdateAssetsDto } from '../../../../modules/branding/dtos/update-assets.dto';

@Injectable()
export class BranchesService {
  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly brandingService?: BrandingService,
  ) {}

  async listBranches(tenantId: string): Promise<any[]> {
    return [];
  }

  async getBranchBranding(tenantId: string, branchId?: string): Promise<TenantBrandConfig | null> {
    if (!this.brandingService) return null;
    return this.brandingService.getBranding(tenantId);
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
