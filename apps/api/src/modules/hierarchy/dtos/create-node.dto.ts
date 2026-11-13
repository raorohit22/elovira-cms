/**
 * @fileoverview Data Transfer Object for Creating Organizational Hierarchy Nodes
 * @module modules/hierarchy/dtos/create-node.dto
 */

import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Payload required to insert a new node into the organizational hierarchy.
 * If parentId is omitted or null, the node is created as a top-level root node.
 */
export class CreateHierarchyNodeDto {
  @ApiProperty({
    description: 'Human-readable name of the node or department',
    example: 'Global Logistics Division',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    description: 'Identifier of the parent node. Null/omitted for root nodes.',
    example: 'org_node_root',
  })
  @IsString()
  @IsOptional()
  parentId?: string | null;

  @ApiPropertyOptional({
    description: 'Arbitrary domain-specific metadata or configuration for this node',
    example: { costCenterCode: 'CC-904', regionalLead: 'usr_jane_doe' },
  })
  @IsObject()
  @IsOptional()
  metadata?: Record<string, unknown>;
}
