import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { BranchesService } from './branches.service';

@ApiTags('Clinic: 25. Multi-Clinic & Branches')
@ApiBearerAuth()
@Controller(['clinic/branches', 'clinic/locations', 'locations'])
export class BranchesController {
  constructor(private readonly branchesService: BranchesService) {}

  @Get()
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List clinic branches and physical room facilities' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.branchesService.listBranches(tenantId);
  }
}
