/**
 * @fileoverview Data Transfer Object for Relocating Hierarchy Subtrees
 * @module modules/hierarchy/dtos/move-node.dto
 */

import { IsString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Payload specifying the new destination parent when relocating a node or whole subtree.
 */
export class MoveHierarchyNodeDto {
  @ApiPropertyOptional({
    description: 'New parent node ID. Provide null to promote the node to a root node.',
    example: 'org_node_operations',
    nullable: true,
  })
  @IsString()
  @IsOptional()
  newParentId?: string | null;
}
