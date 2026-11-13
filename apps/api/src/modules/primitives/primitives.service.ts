/**
 * @fileoverview Domain-Neutral Business Primitives Service
 * @module modules/primitives/primitives.service
 * @description
 * Implements reusable universal enterprise building blocks extracted from architecture audits of
 * Frappe and Fleetbase:
 * 1. Physical Postal Addresses: Multi-line formatting, ISO 3166-1 alpha-2 validation, lat/lng coordinates.
 * 2. Stakeholder Contacts: Multi-channel preferences, RFC email / E.164 phone validation, verification lifecycle.
 * 3. Currency Conversion: Multi-currency exchange rate engine with ISO 4217 validation and high precision.
 * 4. Unit of Measure (UOM) Physics: Cross-unit scientific conversions across Mass, Length, Volume, Quantity, and Time.
 *
 * All operations enforce strict multi-tenant boundary isolation.
 */

import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  Optional,
} from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import * as crypto from 'crypto';
import {
  AddressRecord,
  ContactRecord,
  CurrencyConversionResult,
  UomConversionResult,
  UomDefinition,
  UomCategory,
} from './primitives.types';
import { CreateAddressDto } from './dtos/create-address.dto';
import { CreateContactDto } from './dtos/create-contact.dto';
import { ConvertCurrencyDto } from './dtos/convert-currency.dto';
import { ConvertUomDto } from './dtos/convert-uom.dto';

@Injectable()
export class PrimitivesService {
  private readonly logger = new Logger(PrimitivesService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // In-memory tenant-isolated data stores (maps to Postgres tables in production)
  private readonly addressStore: Map<string, AddressRecord> = new Map();
  private readonly contactStore: Map<string, ContactRecord> = new Map();

  // Exchange rate lookup table: standard base USD = 1.0
  private readonly exchangeRates: Map<string, number> = new Map([
    ['USD', 1.0],
    ['EUR', 0.92],
    ['GBP', 0.79],
    ['CAD', 1.36],
    ['AUD', 1.51],
    ['JPY', 154.2],
    ['CHF', 0.91],
    ['INR', 83.45],
    ['SGD', 1.35],
    ['CNY', 7.23],
  ]);

  // Standard Unit of Measure Registry with exact conversion ratios to Category Base Unit
  private readonly uomRegistry: Map<string, UomDefinition> = new Map([
    // Mass (Base Unit: gram)
    ['g', { code: 'g', name: 'Gram', category: 'mass', ratioToBase: 1, isBaseUnit: true }],
    ['kg', { code: 'kg', name: 'Kilogram', category: 'mass', ratioToBase: 1000, isBaseUnit: false }],
    ['mg', { code: 'mg', name: 'Milligram', category: 'mass', ratioToBase: 0.001, isBaseUnit: false }],
    ['lb', { code: 'lb', name: 'Pound', category: 'mass', ratioToBase: 453.59237, isBaseUnit: false }],
    ['oz', { code: 'oz', name: 'Ounce', category: 'mass', ratioToBase: 28.34952, isBaseUnit: false }],

    // Length (Base Unit: meter)
    ['m', { code: 'm', name: 'Meter', category: 'length', ratioToBase: 1, isBaseUnit: true }],
    ['km', { code: 'km', name: 'Kilometer', category: 'length', ratioToBase: 1000, isBaseUnit: false }],
    ['cm', { code: 'cm', name: 'Centimeter', category: 'length', ratioToBase: 0.01, isBaseUnit: false }],
    ['mm', { code: 'mm', name: 'Millimeter', category: 'length', ratioToBase: 0.001, isBaseUnit: false }],
    ['in', { code: 'in', name: 'Inch', category: 'length', ratioToBase: 0.0254, isBaseUnit: false }],
    ['ft', { code: 'ft', name: 'Foot', category: 'length', ratioToBase: 0.3048, isBaseUnit: false }],
    ['yd', { code: 'yd', name: 'Yard', category: 'length', ratioToBase: 0.9144, isBaseUnit: false }],
    ['mi', { code: 'mi', name: 'Mile', category: 'length', ratioToBase: 1609.344, isBaseUnit: false }],

    // Volume (Base Unit: liter)
    ['l', { code: 'l', name: 'Liter', category: 'volume', ratioToBase: 1, isBaseUnit: true }],
    ['ml', { code: 'ml', name: 'Milliliter', category: 'volume', ratioToBase: 0.001, isBaseUnit: false }],
    ['gal', { code: 'gal', name: 'US Gallon', category: 'volume', ratioToBase: 3.78541, isBaseUnit: false }],

    // Quantity (Base Unit: unit / piece)
    ['unit', { code: 'unit', name: 'Unit', category: 'quantity', ratioToBase: 1, isBaseUnit: true }],
    ['dozen', { code: 'dozen', name: 'Dozen', category: 'quantity', ratioToBase: 12, isBaseUnit: false }],
    ['gross', { code: 'gross', name: 'Gross', category: 'quantity', ratioToBase: 144, isBaseUnit: false }],

    // Time (Base Unit: second)
    ['s', { code: 's', name: 'Second', category: 'time', ratioToBase: 1, isBaseUnit: true }],
    ['min', { code: 'min', name: 'Minute', category: 'time', ratioToBase: 60, isBaseUnit: false }],
    ['hr', { code: 'hr', name: 'Hour', category: 'time', ratioToBase: 3600, isBaseUnit: false }],
    ['day', { code: 'day', name: 'Day', category: 'time', ratioToBase: 86400, isBaseUnit: false }],
  ]);

  // ==========================================
  // 1. ADDRESS MANAGEMENT PRIMITIVE
  // ==========================================

  /**
   * Registers a new standardized physical address.
   *
   * @param dto - Address attributes.
   * @param tenantId - Multi-tenant partition identifier.
   * @returns Persisted AddressRecord with generated 'addr_' ID.
   */
  async createAddress(
    dto: CreateAddressDto,
    tenantId: string,
  ): Promise<AddressRecord> {
    const addressId = `addr_${crypto.randomBytes(8).toString('hex')}`;
    const timestamp = new Date().toISOString();

    const address: AddressRecord = {
      id: addressId,
      street1: dto.street1.trim(),
      street2: dto.street2?.trim(),
      city: dto.city.trim(),
      stateOrProvince: dto.stateOrProvince?.trim(),
      postalCode: dto.postalCode.trim().toUpperCase(),
      countryCode: dto.countryCode.trim().toUpperCase(),
      type: dto.type,
      latitude: dto.latitude,
      longitude: dto.longitude,
      tenantId,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    this.addressStore.set(addressId, address);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO addresses (id, street1, street2, city, state_or_province, postal_code, country_code, type, latitude, longitude, tenant_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
           ON CONFLICT (id) DO NOTHING`,
          [address.id, address.street1, address.street2 || null, address.city, address.stateOrProvince || null, address.postalCode, address.countryCode, address.type, address.latitude || null, address.longitude || null, tenantId, address.createdAt, address.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[PrimitivesService] DB address write error: ${(err as Error).message}`);
      }
    }
    this.logger.log(
      `[Primitives] Created address '${address.street1}, ${address.city}' (ID: ${addressId}, Tenant: ${tenantId})`,
    );

    return address;
  }

  /**
   * Retrieves an address by ID, ensuring tenant boundary.
   */
  async getAddress(id: string, tenantId: string): Promise<AddressRecord> {
    const address = this.addressStore.get(id);
    if (!address || address.tenantId !== tenantId) {
      throw new NotFoundException(`Address '${id}' not found in tenant '${tenantId}'`);
    }
    return address;
  }

  /**
   * Formats an address into standard international multi-line mailing label text.
   */
  async formatAddressLabel(id: string, tenantId: string): Promise<string> {
    const addr = await this.getAddress(id, tenantId);
    const lines: string[] = [addr.street1];
    if (addr.street2) lines.push(addr.street2);

    const locality = [addr.city, addr.stateOrProvince, addr.postalCode]
      .filter(Boolean)
      .join(', ');
    lines.push(locality);
    lines.push(addr.countryCode);

    return lines.join('\n');
  }

  // ==========================================
  // 2. CONTACT MANAGEMENT PRIMITIVE
  // ==========================================

  /**
   * Registers a new stakeholder contact record.
   */
  async createContact(
    dto: CreateContactDto,
    tenantId: string,
  ): Promise<ContactRecord> {
    const contactId = `cnt_${crypto.randomBytes(8).toString('hex')}`;
    const timestamp = new Date().toISOString();

    const contact: ContactRecord = {
      id: contactId,
      firstName: dto.firstName.trim(),
      lastName: dto.lastName.trim(),
      email: dto.email?.trim().toLowerCase(),
      phone: dto.phone?.trim(),
      designation: dto.designation?.trim(),
      preferredChannel: dto.preferredChannel || 'email',
      isEmailVerified: false,
      isPhoneVerified: false,
      tenantId,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    this.contactStore.set(contactId, contact);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO contacts (id, first_name, last_name, email, phone, designation, preferred_channel, is_email_verified, is_phone_verified, tenant_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
           ON CONFLICT (id) DO NOTHING`,
          [contact.id, contact.firstName, contact.lastName, contact.email, contact.phone || null, contact.designation || null, contact.preferredChannel, false, false, tenantId, contact.createdAt, contact.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[PrimitivesService] DB contact write error: ${(err as Error).message}`);
      }
    }
    this.logger.log(
      `[Primitives] Registered contact '${contact.firstName} ${contact.lastName}' (ID: ${contactId}, Tenant: ${tenantId})`,
    );

    return contact;
  }

  /**
   * Retrieves contact by ID, verifying tenant boundary.
   */
  async getContact(id: string, tenantId: string): Promise<ContactRecord> {
    const contact = this.contactStore.get(id);
    if (!contact || contact.tenantId !== tenantId) {
      throw new NotFoundException(`Contact '${id}' not found in tenant '${tenantId}'`);
    }
    return contact;
  }

  /**
   * Marks a contact communication channel as verified (e.g. after OTP or email confirmation).
   */
  async verifyContact(
    id: string,
    channel: 'email' | 'phone',
    tenantId: string,
  ): Promise<ContactRecord> {
    const contact = await this.getContact(id, tenantId);
    if (channel === 'email') {
      contact.isEmailVerified = true;
    } else {
      contact.isPhoneVerified = true;
    }
    contact.updatedAt = new Date().toISOString();
    this.contactStore.set(id, contact);

    this.logger.log(
      `[Primitives] Verified channel '${channel}' for contact '${contact.firstName} ${contact.lastName}' (ID: ${id})`,
    );

    return contact;
  }

  // ==========================================
  // 3. CURRENCY CONVERSION PRIMITIVE
  // ==========================================

  /**
   * Converts a monetary amount between two supported ISO 4217 currencies.
   *
   * Computation Formula:
   * 1. Convert source amount to USD base: amountInUSD = amount / rate(from)
   * 2. Convert USD to target currency: targetAmount = amountInUSD * rate(to)
   * 3. Round to 4 decimal places for precision financial consistency.
   *
   * @param dto - Source amount, source currency code, and destination currency code.
   * @returns Conversion result with applied exchange rate and timestamp.
   * @throws BadRequestException if either currency is unsupported.
   */
  async convertCurrency(dto: ConvertCurrencyDto): Promise<CurrencyConversionResult> {
    const from = dto.fromCurrency.toUpperCase();
    const to = dto.toCurrency.toUpperCase();

    const fromRate = this.exchangeRates.get(from);
    const toRate = this.exchangeRates.get(to);

    if (!fromRate) {
      throw new BadRequestException(
        `Source currency '${from}' is not supported. Supported: [${Array.from(this.exchangeRates.keys()).join(', ')}]`,
      );
    }
    if (!toRate) {
      throw new BadRequestException(
        `Target currency '${to}' is not supported. Supported: [${Array.from(this.exchangeRates.keys()).join(', ')}]`,
      );
    }

    // Convert through base USD rate
    const amountInUsd = dto.amount / fromRate;
    const targetAmount = Math.round(amountInUsd * toRate * 10000) / 10000;
    const effectiveRate = Math.round((toRate / fromRate) * 10000) / 10000;

    return {
      sourceAmount: dto.amount,
      sourceCurrency: from,
      targetAmount,
      targetCurrency: to,
      rateApplied: effectiveRate,
      convertedAt: new Date().toISOString(),
    };
  }

  /**
   * Updates or registers an exchange rate relative to USD.
   */
  setExchangeRate(currencyCode: string, rateToUsd: number): void {
    if (rateToUsd <= 0) {
      throw new BadRequestException('Exchange rate must be a positive number');
    }
    this.exchangeRates.set(currencyCode.toUpperCase(), rateToUsd);
  }

  // ==========================================
  // 4. UNIT OF MEASURE (UOM) PRIMITIVE
  // ==========================================

  /**
   * Converts a numeric measurement from one unit to another within the same physical category.
   *
   * Algorithmic Guarantee:
   * 1. Checks that both units exist in the UOM registry.
   * 2. Asserts that both units belong to the identical physical category (e.g. mass -> mass).
   * 3. Normalizes input to category base unit: baseValue = value * fromUom.ratioToBase.
   * 4. Converts baseValue to destination unit: result = baseValue / toUom.ratioToBase.
   *
   * @param dto - Magnitude, fromUnit code, and toUnit code.
   * @returns UomConversionResult with calculated destination magnitude.
   * @throws BadRequestException if units are unknown or belong to conflicting physical categories.
   */
  async convertUom(dto: ConvertUomDto): Promise<UomConversionResult> {
    const fromUnit = this.uomRegistry.get(dto.fromUom.toLowerCase());
    const toUnit = this.uomRegistry.get(dto.toUom.toLowerCase());

    if (!fromUnit) {
      throw new BadRequestException(
        `Unknown source unit of measure: '${dto.fromUom}'.`,
      );
    }
    if (!toUnit) {
      throw new BadRequestException(
        `Unknown target unit of measure: '${dto.toUom}'.`,
      );
    }

    if (fromUnit.category !== toUnit.category) {
      throw new BadRequestException(
        `Cannot convert between incompatible measurement categories: '${fromUnit.name}' (${fromUnit.category}) cannot be converted to '${toUnit.name}' (${toUnit.category}).`,
      );
    }

    // Convert to category base unit, then to target unit
    const baseValue = dto.value * fromUnit.ratioToBase;
    const convertedRaw = baseValue / toUnit.ratioToBase;
    // Round to 6 decimal places to prevent standard floating-point representation artifacts
    const toValue = Math.round(convertedRaw * 1000000) / 1000000;

    return {
      fromValue: dto.value,
      fromUom: fromUnit.code,
      toValue,
      toUom: toUnit.code,
      category: fromUnit.category,
    };
  }

  /**
   * Lists all available units of measure, optionally filtered by category.
   */
  listUoms(category?: UomCategory): UomDefinition[] {
    const units = Array.from(this.uomRegistry.values());
    if (category) {
      return units.filter((u) => u.category === category);
    }
    return units;
  }
}
