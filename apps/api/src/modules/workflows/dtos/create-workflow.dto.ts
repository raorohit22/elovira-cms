import { IsArray, IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class WorkflowTransitionRuleDto {
  @ApiProperty({ example: 'Draft' })
  @IsString()
  @IsNotEmpty()
  fromState: string;

  @ApiProperty({ example: 'Pending Approval' })
  @IsString()
  @IsNotEmpty()
  toState: string;

  @ApiProperty({ example: 'submit_for_approval' })
  @IsString()
  @IsNotEmpty()
  action: string;

  @ApiProperty({ example: ['role_member', 'role_admin'] })
  @IsArray()
  @IsString({ each: true })
  allowedRoles: string[];
}

export class CreateWorkflowDefinitionDto {
  @ApiProperty({ example: 'Document Approval Workflow' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Invoice' })
  @IsString()
  @IsNotEmpty()
  targetEntityType: string;

  @ApiProperty({ example: ['Draft', 'Pending Approval', 'Approved', 'Rejected'] })
  @IsArray()
  @IsString({ each: true })
  states: string[];

  @ApiProperty({ example: 'Draft' })
  @IsString()
  @IsNotEmpty()
  initialState: string;

  @ApiProperty({ type: [WorkflowTransitionRuleDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkflowTransitionRuleDto)
  transitions: WorkflowTransitionRuleDto[];
}
