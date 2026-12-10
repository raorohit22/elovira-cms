import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequireAnyPermission, RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { BranchesService } from './branches.service';
import { CreateBranchInput } from './branches.repository';

@ApiTags('Clinic: 25. Multi-Clinic & Branches')
@ApiBearerAuth()
@Controller(['clinic/branches', 'clinic/locations', 'locations'])
export class BranchesController {
  constructor(private readonly branchesService: BranchesService) {}

  @Get()
  @RequireAnyPermission('clinic:branches:read', 'clinic:doctor-portal:read', 'clinic:appointments:read')
  @ApiOperation({ summary: 'List clinic branches and physical room facilities' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.branchesService.listBranches(tenantId);
  }

  @Post()
  @RequirePermissions('clinic:branches:write')
  @ApiOperation({ summary: 'Create a clinic branch or location' })
  async create(@Body() body: CreateBranchInput) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.branchesService.createBranch(tenantId, body);
  }

  @Patch(':id')
  @RequirePermissions('clinic:branches:write')
  @ApiOperation({ summary: 'Update a clinic branch or location' })
  async update(@Param('id') id: string, @Body() body: Partial<CreateBranchInput>) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.branchesService.updateBranch(tenantId, id, body);
  }

  @Delete(':id')
  @RequirePermissions('clinic:branches:write')
  @ApiOperation({ summary: 'Delete an unused clinic branch' })
  async remove(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.branchesService.deleteBranch(tenantId, id);
  }
}
