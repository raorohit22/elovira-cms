/**
 * @fileoverview Unit Test Suite for PrimitivesService
 * @module modules/primitives/primitives.service.spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { PrimitivesService } from './primitives.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('PrimitivesService', () => {
  let service: PrimitivesService;
  const tenantId = 'tenant_enterprise_01';
  const otherTenantId = 'tenant_other_corp';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PrimitivesService],
    }).compile();

    service = module.get<PrimitivesService>(PrimitivesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Address Management Primitive', () => {
    it('should create an address and generate formatted mailing label', async () => {
      const addr = await service.createAddress(
        {
          street1: '500 Howard Street',
          street2: 'Floor 12',
          city: 'San Francisco',
          stateOrProvince: 'CA',
          postalCode: '94105',
          countryCode: 'US',
          type: 'headquarters',
          latitude: 37.789,
          longitude: -122.396,
        },
        tenantId,
      );

      expect(addr.id).toMatch(/^addr_/);
      expect(addr.countryCode).toBe('US');

      const label = await service.formatAddressLabel(addr.id, tenantId);
      expect(label).toContain('500 Howard Street');
      expect(label).toContain('Floor 12');
      expect(label).toContain('San Francisco, CA, 94105');
      expect(label).toContain('US');
    });

    it('should reject address retrieval from another tenant', async () => {
      const addr = await service.createAddress(
        {
          street1: '123 Wall Street',
          city: 'New York',
          postalCode: '10005',
          countryCode: 'US',
          type: 'billing',
        },
        tenantId,
      );

      await expect(
        service.getAddress(addr.id, otherTenantId),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('Contact Management Primitive', () => {
    it('should create a contact and verify email channel', async () => {
      const contact = await service.createContact(
        {
          firstName: 'Elena',
          lastName: 'Rostova',
          email: 'elena@enterprise.com',
          phone: '+14155550199',
          designation: 'Director of Infrastructure',
          preferredChannel: 'email',
        },
        tenantId,
      );

      expect(contact.id).toMatch(/^cnt_/);
      expect(contact.isEmailVerified).toBe(false);

      const verified = await service.verifyContact(contact.id, 'email', tenantId);
      expect(verified.isEmailVerified).toBe(true);
    });
  });

  describe('Currency Conversion Engine', () => {
    it('should accurately convert monetary values between supported currencies', async () => {
      const result = await service.convertCurrency({
        amount: 100,
        fromCurrency: 'USD',
        toCurrency: 'EUR',
      });

      expect(result.sourceCurrency).toBe('USD');
      expect(result.targetCurrency).toBe('EUR');
      expect(result.targetAmount).toBe(92); // 100 * 0.92
      expect(result.rateApplied).toBe(0.92);
    });

    it('should reject unsupported currency codes', async () => {
      await expect(
        service.convertCurrency({
          amount: 50,
          fromCurrency: 'XYZ_INVALID',
          toCurrency: 'USD',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Unit of Measure (UOM) Scientific Engine', () => {
    it('should accurately convert values within same physical category (kg to lb)', async () => {
      const result = await service.convertUom({
        value: 10,
        fromUom: 'kg',
        toUom: 'lb',
      });

      expect(result.category).toBe('mass');
      // 10 kg = 10,000 g / 453.59237 ≈ 22.046226 lb
      expect(result.toValue).toBeCloseTo(22.046226, 4);
    });

    it('should accurately convert lengths (km to m)', async () => {
      const result = await service.convertUom({
        value: 5,
        fromUom: 'km',
        toUom: 'm',
      });

      expect(result.toValue).toBe(5000);
    });

    it('should reject conversion across incompatible physical categories (mass to length)', async () => {
      await expect(
        service.convertUom({
          value: 100,
          fromUom: 'kg',
          toUom: 'km',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
