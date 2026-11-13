/**
 * @fileoverview Unit Test Suite for NestedSetService
 * @module modules/hierarchy/nested-set.service.spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { NestedSetService } from './nested-set.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('NestedSetService', () => {
  let service: NestedSetService;
  const tenantId = 'tenant_enterprise_01';
  const otherTenantId = 'tenant_other_corp';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NestedSetService],
    }).compile();

    service = module.get<NestedSetService>(NestedSetService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Tree Construction & Bounds Calculation', () => {
    it('should create root node and assign correct nested set bounds', async () => {
      const root = await service.createNode(
        { name: 'Global HQ' },
        tenantId,
      );

      expect(root).toBeDefined();
      expect(root.id).toMatch(/^org_/);
      expect(root.lft).toBe(1);
      expect(root.rgt).toBe(2);
      expect(root.depth).toBe(0);
      expect(root.parentId).toBeNull();
    });

    it('should maintain nested bounds when adding child departments', async () => {
      const hq = await service.createNode({ name: 'Global HQ' }, tenantId);
      const engineering = await service.createNode(
        { name: 'Engineering', parentId: hq.id },
        tenantId,
      );
      const platformTeam = await service.createNode(
        { name: 'Core Platform', parentId: engineering.id },
        tenantId,
      );

      const refreshedHq = await service.getNode(hq.id, tenantId);
      const refreshedEng = await service.getNode(engineering.id, tenantId);

      // Invariant: Parent left < child left < child right < Parent right
      expect(refreshedHq.lft).toBeLessThan(refreshedEng.lft);
      expect(refreshedEng.lft).toBeLessThan(platformTeam.lft);
      expect(platformTeam.rgt).toBeLessThan(refreshedEng.rgt);
      expect(refreshedEng.rgt).toBeLessThan(refreshedHq.rgt);

      expect(refreshedHq.depth).toBe(0);
      expect(refreshedEng.depth).toBe(1);
      expect(platformTeam.depth).toBe(2);
    });
  });

  describe('Subtree & Ancestor Traversal (O(1) Range Queries)', () => {
    it('should return all descendants of a department', async () => {
      const hq = await service.createNode({ name: 'Global HQ' }, tenantId);
      const finance = await service.createNode({ name: 'Finance', parentId: hq.id }, tenantId);
      const payroll = await service.createNode({ name: 'Payroll Operations', parentId: finance.id }, tenantId);
      const audit = await service.createNode({ name: 'Internal Audit', parentId: finance.id }, tenantId);

      const descendants = await service.getSubtree(finance.id, tenantId);
      const descendantNames = descendants.map((d) => d.name);

      expect(descendants).toHaveLength(2);
      expect(descendantNames).toContain('Payroll Operations');
      expect(descendantNames).toContain('Internal Audit');
    });

    it('should retrieve full ancestor breadcrumbs from node up to root', async () => {
      const hq = await service.createNode({ name: 'Global HQ' }, tenantId);
      const ops = await service.createNode({ name: 'Operations', parentId: hq.id }, tenantId);
      const fleet = await service.createNode({ name: 'Fleet Dispatch', parentId: ops.id }, tenantId);

      const ancestors = await service.getAncestors(fleet.id, tenantId);
      expect(ancestors).toHaveLength(2);
      expect(ancestors[0].name).toBe('Global HQ');
      expect(ancestors[1].name).toBe('Operations');
    });
  });

  describe('Subtree Relocation & Cycle Prevention', () => {
    it('should allow relocating a department to a new parent', async () => {
      const hq = await service.createNode({ name: 'Global HQ' }, tenantId);
      const divisionA = await service.createNode({ name: 'Division A', parentId: hq.id }, tenantId);
      const divisionB = await service.createNode({ name: 'Division B', parentId: hq.id }, tenantId);
      const teamX = await service.createNode({ name: 'Team X', parentId: divisionA.id }, tenantId);

      // Move Team X from Division A to Division B
      const moved = await service.moveNode(teamX.id, divisionB.id, tenantId);
      expect(moved.parentId).toBe(divisionB.id);

      const bDescendants = await service.getSubtree(divisionB.id, tenantId);
      expect(bDescendants.some((d) => d.id === teamX.id)).toBe(true);
    });

    it('should prevent circular loops when moving a parent into its descendant', async () => {
      const hq = await service.createNode({ name: 'Global HQ' }, tenantId);
      const engineering = await service.createNode({ name: 'Engineering', parentId: hq.id }, tenantId);
      const backend = await service.createNode({ name: 'Backend', parentId: engineering.id }, tenantId);

      // Attempting to make 'Backend' the parent of 'Engineering' must fail
      await expect(
        service.moveNode(engineering.id, backend.id, tenantId),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Multi-Tenant Boundary Enforcement', () => {
    it('should reject access to another tenant nodes', async () => {
      const nodeA = await service.createNode({ name: 'Tenant A Root' }, tenantId);

      await expect(
        service.getNode(nodeA.id, otherTenantId),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
