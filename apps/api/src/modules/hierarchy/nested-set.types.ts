/**
 * @fileoverview Nested Set Model (MPTT) Type Definitions
 * @module modules/hierarchy/nested-set.types
 * @description
 * Defines the core data structures and contracts for the Modified Preorder Tree Traversal
 * (Nested Set) hierarchical engine. This architecture enables enterprise-grade tree queries
 * (such as subtree aggregation, descendant discovery, and ancestor path traversal) in O(1)
 * indexed range operations rather than expensive recursive database joins.
 *
 * Modeled after high-scale organizational structures like Frappe's nestedset.py and
 * enterprise ERP/Directory trees, adapted to modern TypeScript.
 */

/**
 * Represents a hierarchical tree node stored using the Modified Preorder Tree Traversal (Nested Set) model.
 * Each node maintains both an adjacency pointer (parentId) for relational integrity and left/right bounds
 * (lft, rgt) for instant range-based subtree and ancestor operations.
 */
export interface HierarchyNode {
  /**
   * Universally unique identifier with domain prefix (e.g., 'org_node_1001').
   */
  id: string;

  /**
   * Human-readable label or title of the node (e.g., 'Global Operations', 'Finance EMEA').
   */
  name: string;

  /**
   * Optional reference to parent node identifier. Null for top-level root nodes.
   */
  parentId: string | null;

  /**
   * Left boundary index in the preorder tree traversal sequence.
   * Invariant: lft < rgt.
   */
  lft: number;

  /**
   * Right boundary index in the preorder tree traversal sequence.
   * Invariant: rgt > lft.
   */
  rgt: number;

  /**
   * Depth level of the node in the hierarchy tree (Root = 0, direct child = 1, etc.).
   */
  depth: number;

  /**
   * Multi-tenant partition identifier.
   * Ensures trees from different organizations are completely isolated and never overlap.
   */
  tenantId: string;

  /**
   * Additional extensible metadata or attributes associated with this organizational node.
   */
  metadata?: Record<string, unknown>;

  /**
   * ISO 8601 timestamp representing when the node was registered.
   */
  createdAt: string;

  /**
   * ISO 8601 timestamp representing the last modification to this node.
   */
  updatedAt: string;
}

/**
 * Represents a node formatted with its nested child collection for presentation or UI tree views.
 */
export interface HierarchyTreeNode extends HierarchyNode {
  /**
   * Ordered collection of immediate subordinate children.
   */
  children: HierarchyTreeNode[];
}

/**
 * Result structure returned after rebuilding or re-indexing a hierarchy tree.
 */
export interface TreeRebuildResult {
  /**
   * Tenant identifier whose hierarchy was re-indexed.
   */
  tenantId: string;

  /**
   * Total number of nodes processed and recalculated during the rebuild traversal.
   */
  processedCount: number;

  /**
   * Maximum depth reached across the hierarchical graph.
   */
  maxDepth: number;

  /**
   * Timestamp when the rebuild completed successfully.
   */
  rebuiltAt: string;
}
