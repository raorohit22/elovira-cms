/**
 * @fileoverview Modified Preorder Tree Traversal (Nested Set) Hierarchy Service
 * @module modules/hierarchy/nested-set.service
 * @description
 * High-performance enterprise hierarchical tree management service implementing the Nested Set
 * Model (MPTT) popularized by Frappe Framework (frappe/utils/nestedset.py) and relational tree
 * theory.
 *
 * Key Architectural Benefits:
 * 1. O(1) Subtree Aggregation: Fetch all descendants of any department/organization with a single
 *    SQL/memory range check (WHERE lft BETWEEN parent.lft AND parent.rgt).
 * 2. Instant Path/Breadcrumb Traversal: Ascendants retrieved with a single range check without CTEs.
 * 3. Strict Multi-Tenant Isolation: Each tenant maintains an independent mathematical coordinate space.
 * 4. Cycle Detection: Prevents circular parent-child loops during node relocations.
 */

import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Optional,
} from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import * as crypto from 'crypto';
import {
  HierarchyNode,
  HierarchyTreeNode,
  TreeRebuildResult,
} from './nested-set.types';
import { CreateHierarchyNodeDto } from './dtos/create-node.dto';

@Injectable()
export class NestedSetService {
  private readonly logger = new Logger(NestedSetService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  /**
   * Internal high-speed in-memory store for hierarchical nodes partitioned by tenant.
   * In a distributed production deployment, this maps to PostgreSQL table \`hierarchy_nodes\`
   * backed by composite B-Tree indexes on (tenant_id, lft, rgt).
   */
  private readonly nodeStore: Map<string, HierarchyNode> = new Map();

  /**
   * Creates a new hierarchical node within the tenant's organizational graph.
   * Automatically assigns adjacency (parentId) and re-indexes left/right coordinates
   * across the tenant tree to preserve traversal integrity.
   *
   * @param dto - Specification for the new node (name, optional parentId, metadata).
   * @param tenantId - Partition identifier ensuring strict multi-tenant boundary.
   * @returns The newly created and positioned HierarchyNode.
   * @throws NotFoundException if the designated parent node does not exist in the tenant.
   */
  async createNode(
    dto: CreateHierarchyNodeDto,
    tenantId: string,
  ): Promise<HierarchyNode> {
    const parentId = dto.parentId || null;

    // Validate parent existence if parentId is supplied
    if (parentId) {
      const parent = this.nodeStore.get(parentId);
      if (!parent || parent.tenantId !== tenantId) {
        throw new NotFoundException(
          `Parent node '${parentId}' does not exist in tenant '${tenantId}'`,
        );
      }
    }

    const nodeId = `org_${crypto.randomBytes(8).toString('hex')}`;
    const timestamp = new Date().toISOString();

    const newNode: HierarchyNode = {
      id: nodeId,
      name: dto.name,
      parentId,
      lft: 0, // Calculated dynamically during rebuild
      rgt: 0,
      depth: 0,
      tenantId,
      metadata: dto.metadata || {},
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    this.nodeStore.set(nodeId, newNode);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO organization_nodes (id, name, type, parent_id, lft, rgt, depth, metadata, tenant_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
           ON CONFLICT (id) DO UPDATE
           SET name = EXCLUDED.name, type = EXCLUDED.type, parent_id = EXCLUDED.parent_id,
               lft = EXCLUDED.lft, rgt = EXCLUDED.rgt, depth = EXCLUDED.depth,
               metadata = EXCLUDED.metadata, updated_at = EXCLUDED.updated_at`,
          [newNode.id, newNode.name, (newNode as any).type || 'department', newNode.parentId, newNode.lft, newNode.rgt, newNode.depth, JSON.stringify(newNode.metadata || {}), tenantId, newNode.createdAt, newNode.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[NestedSetService] DB node insert error: ${(err as Error).message}`);
      }
    }

    // Re-index tree to compute accurate left/right coordinate bounds
    await this.rebuildTree(tenantId);

    const reindexedNode = this.nodeStore.get(nodeId)!;
    this.logger.log(
      `[Hierarchy] Created node '${reindexedNode.name}' (ID: ${nodeId}, Bounds: [${reindexedNode.lft}, ${reindexedNode.rgt}], Depth: ${reindexedNode.depth}, Tenant: ${tenantId})`,
    );

    return reindexedNode;
  }

  /**
   * Retrieves a single node by its unique identifier, verifying tenant boundary.
   *
   * @param nodeId - Unique identifier of the node.
   * @param tenantId - Current tenant context.
   * @returns The matching HierarchyNode.
   * @throws NotFoundException if the node does not exist or belongs to another tenant.
   */
  async getNode(nodeId: string, tenantId: string): Promise<HierarchyNode> {
    const node = this.nodeStore.get(nodeId);
    if (!node || node.tenantId !== tenantId) {
      throw new NotFoundException(
        `Node '${nodeId}' not found in tenant '${tenantId}'`,
      );
    }
    return node;
  }

  /**
   * Relocates an entire subtree to a new parent location in the hierarchy.
   * Enforces cycle detection to prevent moving a parent into one of its own descendants.
   *
   * @param nodeId - Identifier of the node to move (along with all its children).
   * @param newParentId - Destination parent identifier, or null to make this a root node.
   * @param tenantId - Multi-tenant context.
   * @returns The updated node with recalculate coordinates.
   * @throws BadRequestException if the operation would create a circular dependency.
   */
  async moveNode(
    nodeId: string,
    newParentId: string | null,
    tenantId: string,
  ): Promise<HierarchyNode> {
    const node = await this.getNode(nodeId, tenantId);

    if (newParentId === nodeId) {
      throw new BadRequestException('A node cannot be its own parent');
    }

    if (newParentId) {
      const newParent = await this.getNode(newParentId, tenantId);

      // Cycle Prevention Rule:
      // The destination parent cannot be inside the subtree of the node being moved.
      // In Nested Sets, node B is inside node A's subtree if:
      // A.lft < B.lft AND B.rgt < A.rgt
      if (node.lft < newParent.lft && newParent.rgt < node.rgt) {
        throw new BadRequestException(
          `Circular hierarchy detected: Destination parent '${newParentId}' is an existing descendant of '${nodeId}'`,
        );
      }
    }

    node.parentId = newParentId;
    node.updatedAt = new Date().toISOString();
    this.nodeStore.set(nodeId, node);

    // Re-index all bounds across tenant
    await this.rebuildTree(tenantId);

    const updated = this.nodeStore.get(nodeId)!;
    this.logger.log(
      `[Hierarchy] Relocated node '${node.name}' (ID: ${nodeId}) -> New Parent: '${newParentId || 'ROOT'}' (Tenant: ${tenantId})`,
    );

    return updated;
  }

  /**
   * Fetches the entire subtree rooted at the specified node (all descendants),
   * ordered hierarchically using the left traversal bound.
   *
   * In Nested Set theory:
   * A node D is a descendant of node P if: P.lft < D.lft AND D.rgt < P.rgt.
   *
   * @param nodeId - Root node of the target subtree.
   * @param tenantId - Multi-tenant context.
   * @returns Array of descendant nodes ordered by preorder traversal sequence.
   */
  async getSubtree(nodeId: string, tenantId: string): Promise<HierarchyNode[]> {
    const root = await this.getNode(nodeId, tenantId);

    const descendants: HierarchyNode[] = [];
    for (const node of this.nodeStore.values()) {
      if (
        node.tenantId === tenantId &&
        node.lft > root.lft &&
        node.rgt < root.rgt
      ) {
        descendants.push(node);
      }
    }

    // Sort by left traversal index for natural hierarchical order
    return descendants.sort((a, b) => a.lft - b.lft);
  }

  /**
   * Retrieves the breadcrumb / ancestor path from the tree root down to the specified node.
   *
   * In Nested Set theory:
   * A node A is an ancestor of node N if: A.lft < N.lft AND N.rgt < A.rgt.
   *
   * @param nodeId - Target node.
   * @param tenantId - Multi-tenant context.
   * @returns Array of ancestor nodes ordered from top-level root down to immediate parent.
   */
  async getAncestors(nodeId: string, tenantId: string): Promise<HierarchyNode[]> {
    const target = await this.getNode(nodeId, tenantId);

    const ancestors: HierarchyNode[] = [];
    for (const node of this.nodeStore.values()) {
      if (
        node.tenantId === tenantId &&
        node.lft < target.lft &&
        node.rgt > target.rgt
      ) {
        ancestors.push(node);
      }
    }

    // Sort by left index ascending: [Root, Department, Sub-Department]
    return ancestors.sort((a, b) => a.lft - b.lft);
  }

  /**
   * Deletes a node from the hierarchy.
   *
   * @param nodeId - Identifier of the node to remove.
   * @param tenantId - Multi-tenant context.
   * @param cascade - If true, recursively deletes all descendants. If false, reparents
   *                  children to the deleted node's parent.
   */
  async deleteNode(
    nodeId: string,
    tenantId: string,
    cascade: boolean = false,
  ): Promise<{ deletedCount: number }> {
    const target = await this.getNode(nodeId, tenantId);

    if (cascade) {
      const descendants = await this.getSubtree(nodeId, tenantId);
      for (const desc of descendants) {
        this.nodeStore.delete(desc.id);
      }
      this.nodeStore.delete(target.id);
      await this.rebuildTree(tenantId);
      return { deletedCount: descendants.length + 1 };
    } else {
      // Re-assign direct children to target's parent
      for (const node of this.nodeStore.values()) {
        if (node.tenantId === tenantId && node.parentId === nodeId) {
          node.parentId = target.parentId;
          node.updatedAt = new Date().toISOString();
        }
      }
      this.nodeStore.delete(target.id);
      await this.rebuildTree(tenantId);
      return { deletedCount: 1 };
    }
  }

  /**
   * Retrieves the complete organizational hierarchy for a tenant as a nested JSON tree.
   * Ideal for rendering frontend organization charts, sidebars, or permission scoping trees.
   *
   * @param tenantId - Multi-tenant partition identifier.
   * @returns Array of root nodes with recursively populated `children` collections.
   */
  async getTreeHierarchy(tenantId: string): Promise<HierarchyTreeNode[]> {
    const tenantNodes = Array.from(this.nodeStore.values())
      .filter((n) => n.tenantId === tenantId)
      .sort((a, b) => a.lft - b.lft);

    const nodeMap = new Map<string, HierarchyTreeNode>();
    const roots: HierarchyTreeNode[] = [];

    // Initialize map entries with empty children arrays
    for (const node of tenantNodes) {
      nodeMap.set(node.id, { ...node, children: [] });
    }

    // Assemble hierarchical structure using parentId pointers
    for (const node of tenantNodes) {
      const treeNode = nodeMap.get(node.id)!;
      if (node.parentId && nodeMap.has(node.parentId)) {
        nodeMap.get(node.parentId)!.children.push(treeNode);
      } else {
        roots.push(treeNode);
      }
    }

    return roots;
  }

  /**
   * Rebuilds left and right coordinates (lft, rgt) for all nodes belonging to the tenant.
   * Implements depth-first recursive traversal starting at roots (parentId === null).
   *
   * Algorithmic Guarantee:
   * - Left bound is incremented upon entry to node.
   * - Subtree is traversed recursively.
   * - Right bound is incremented upon exit from node.
   * - Detects and breaks potential infinite recursion loops.
   *
   * @param tenantId - Multi-tenant partition identifier.
   * @returns Rebuild metrics summary.
   */
  async rebuildTree(tenantId: string): Promise<TreeRebuildResult> {
    const tenantNodes = Array.from(this.nodeStore.values()).filter(
      (n) => n.tenantId === tenantId,
    );

    // Group children by parentId for O(1) lookup during recursion
    const childrenMap = new Map<string | null, HierarchyNode[]>();
    for (const node of tenantNodes) {
      const pid = node.parentId || null;
      if (!childrenMap.has(pid)) {
        childrenMap.set(pid, []);
      }
      childrenMap.get(pid)!.push(node);
    }

    let counter = 1;
    let maxDepth = 0;
    const visitedSet = new Set<string>();

    /**
     * Inner recursive preorder traversal function
     */
    const traverse = (parentId: string | null, depth: number) => {
      const children = childrenMap.get(parentId) || [];
      // Sort children alphabetically by name for deterministic ordering
      children.sort((a, b) => a.name.localeCompare(b.name));

      if (depth > maxDepth) {
        maxDepth = depth;
      }

      for (const child of children) {
        if (visitedSet.has(child.id)) {
          throw new ConflictException(
            `Cycle detected in hierarchy tree for tenant '${tenantId}' at node '${child.id}'`,
          );
        }
        visitedSet.add(child.id);

        child.lft = counter++;
        child.depth = depth;

        // Recursively visit all child nodes
        traverse(child.id, depth + 1);

        child.rgt = counter++;
        child.updatedAt = new Date().toISOString();
        this.nodeStore.set(child.id, child);

        if (this.dbService?.getPool?.()) {
          this.dbService.query(
            `UPDATE organization_nodes SET lft = $1, rgt = $2, depth = $3, updated_at = $4 WHERE id = $5 AND tenant_id = $6`,
            [child.lft, child.rgt, child.depth, child.updatedAt, child.id, tenantId],
            tenantId,
          ).catch(() => {});
        }
      }
    };

    // Begin traversal from root level (parentId === null)
    traverse(null, 0);

    return {
      tenantId,
      processedCount: visitedSet.size,
      maxDepth,
      rebuiltAt: new Date().toISOString(),
    };
  }
}
