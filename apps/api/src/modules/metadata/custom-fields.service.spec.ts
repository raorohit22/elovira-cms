/**
 * @fileoverview Unit Test Suite for CustomFieldsService
 * @module modules/metadata/custom-fields.service.spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { CustomFieldsService } from './custom-fields.service';
import { BadRequestException } from '@nestjs/common';

describe('CustomFieldsService', () => {
  let service: CustomFieldsService;
  const tenantId = 'tenant_enterprise_01';
  const otherTenantId = 'tenant_other_corp';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CustomFieldsService],
    }).compile();

    service = module.get<CustomFieldsService>(CustomFieldsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Field Registration & Metadata Constraints', () => {
    it('should register a valid custom field with regex pattern', async () => {
      const field = await service.defineField(
        {
          entityType: 'User',
          fieldName: 'employeeBadgeId',
          label: 'Employee Badge ID',
          fieldType: 'text',
          isRequired: true,
          validationRegex: '^[A-Z]{3}-\\d{4}$',
        },
        tenantId,
      );

      expect(field).toBeDefined();
      expect(field.id).toMatch(/^cf_/);
      expect(field.fieldName).toBe('employeeBadgeId');
      expect(field.tenantId).toBe(tenantId);
    });

    it('should reject invalid field names containing invalid characters', async () => {
      await expect(
        service.defineField(
          {
            entityType: 'User',
            fieldName: '123-bad-name',
            label: 'Bad Name',
            fieldType: 'text',
            isRequired: false,
          },
          tenantId,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject select field missing options', async () => {
      await expect(
        service.defineField(
          {
            entityType: 'User',
            fieldName: 'departmentTier',
            label: 'Tier',
            fieldType: 'select',
            isRequired: false,
            options: [],
          },
          tenantId,
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Payload Schema Validation Engine', () => {
    beforeEach(async () => {
      // Register fields for 'Organization'
      await service.defineField(
        {
          entityType: 'Organization',
          fieldName: 'taxRegistrationNumber',
          label: 'Tax Registration',
          fieldType: 'text',
          isRequired: true,
          validationRegex: '^TAX-\\d{5}$',
        },
        tenantId,
      );

      await service.defineField(
        {
          entityType: 'Organization',
          fieldName: 'regionTier',
          label: 'Regional Tier',
          fieldType: 'select',
          isRequired: true,
          options: ['Tier1', 'Tier2', 'Tier3'],
        },
        tenantId,
      );

      await service.defineField(
        {
          entityType: 'Organization',
          fieldName: 'annualBudget',
          label: 'Annual Budget',
          fieldType: 'number',
          isRequired: false,
          defaultValue: 100000,
        },
        tenantId,
      );
    });

    it('should pass validation for a valid payload and apply defaults', async () => {
      const result = await service.validate(
        'Organization',
        {
          taxRegistrationNumber: 'TAX-12345',
          regionTier: 'Tier1',
        },
        tenantId,
      );

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.sanitizedData.taxRegistrationNumber).toBe('TAX-12345');
      expect(result.sanitizedData.regionTier).toBe('Tier1');
      expect(result.sanitizedData.annualBudget).toBe(100000); // Default applied
    });

    it('should fail when a required field is missing', async () => {
      const result = await service.validate(
        'Organization',
        {
          regionTier: 'Tier1',
          // taxRegistrationNumber is missing
        },
        tenantId,
      );

      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.includes('taxRegistrationNumber'))).toBe(true);
    });

    it('should fail when text does not match regex pattern', async () => {
      const result = await service.validate(
        'Organization',
        {
          taxRegistrationNumber: 'INVALID-VALUE',
          regionTier: 'Tier1',
        },
        tenantId,
      );

      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.includes('does not match required format'))).toBe(true);
    });

    it('should fail when select option is outside allowed enumeration', async () => {
      const result = await service.validate(
        'Organization',
        {
          taxRegistrationNumber: 'TAX-99999',
          regionTier: 'Tier99_Invalid',
        },
        tenantId,
      );

      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.includes('is not valid'))).toBe(true);
    });
  });

  describe('Multi-Tenant Boundary Isolation', () => {
    it('tenant A field definitions must not leak into tenant B', async () => {
      await service.defineField(
        {
          entityType: 'Lead',
          fieldName: 'confidentialScore',
          label: 'Confidential Score',
          fieldType: 'number',
          isRequired: false,
        },
        tenantId,
      );

      const fieldsTenantB = await service.getFieldsForEntity('Lead', otherTenantId);
      expect(fieldsTenantB).toHaveLength(0);
    });
  });
});
