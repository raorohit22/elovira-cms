import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WorkflowService } from './workflow.service';
import { CreateWorkflowDefinitionDto } from './dtos/create-workflow.dto';
import { ExecuteTransitionDto } from './dtos/execute-transition.dto';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/types/auth.types';

@ApiTags('Workflows & State Machine')
@Controller('workflows')
export class WorkflowsController {
  constructor(private readonly workflowService: WorkflowService) {}

  @Post()
  @ApiBearerAuth()
  @RequirePermissions('workflows:create')
  @ApiOperation({ summary: 'Register a new configurable workflow state machine' })
  async createWorkflow(
    @Body() dto: CreateWorkflowDefinitionDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.workflowService.createWorkflow(dto, tenantId || 'system');
  }

  @Post(':id/transition')
  @ApiBearerAuth()
  @RequirePermissions('workflows:transition')
  @ApiOperation({ summary: 'Execute a role-validated state transition on a document' })
  async executeTransition(
    @Param('id') workflowId: string,
    @Body() dto: ExecuteTransitionDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.workflowService.executeTransition(workflowId, dto, actor);
  }

  @Get('history/:recordId')
  @ApiBearerAuth()
  @RequirePermissions('workflows:read')
  @ApiOperation({ summary: 'Get state transition audit trail for a record' })
  async getRecordHistory(@Param('recordId') recordId: string) {
    return this.workflowService.getRecordHistory(recordId);
  }
}
