import { Injectable, Logger, NotFoundException, BadRequestException, ConflictException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { SalesService } from '../sales/sales.service';
import {
  StoreRecord,
  CartRecord,
  CheckoutSessionRecord,
} from './storefront.types';
import { CreateStoreDto } from './dtos/create-store.dto';
import { CreateCartDto } from './dtos/create-cart.dto';
import { AddCartItemDto } from './dtos/add-cart-item.dto';
import { CheckoutCartDto } from './dtos/checkout-cart.dto';

@Injectable()
export class StorefrontService {
  private readonly logger = new Logger(StorefrontService.name);

  // In-memory tenant caches for high speed & unit test execution
  private readonly stores = new Map<string, StoreRecord>(); // key: id
  private readonly carts = new Map<string, CartRecord>(); // key: id
  private readonly checkoutSessions = new Map<string, CheckoutSessionRecord>(); // key: id

  constructor(
    private readonly salesService: SalesService,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  // ==========================================================================
  // Store Management
  // ==========================================================================

  async createStore(tenantId: string, dto: CreateStoreDto): Promise<StoreRecord> {
    const code = dto.storeCode.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const dup = await this.dbService.query<{ id: string }>(
        `SELECT id FROM str_stores WHERE tenant_id = $1 AND store_code = $2`,
        [tenantId, code],
        tenantId,
      );
      if (dup.rows.length > 0) {
        throw new ConflictException(`Store code '${code}' already exists for tenant '${tenantId}'`);
      }
    }

    for (const s of this.stores.values()) {
      if (s.tenantId === tenantId && s.storeCode === code) {
        throw new ConflictException(`Store code '${code}' already exists for tenant '${tenantId}'`);
      }
    }

    const id = `str_${crypto.randomBytes(8).toString('hex')}`;
    const record: StoreRecord = {
      id,
      tenantId,
      storeCode: code,
      storeName: dto.storeName.trim(),
      currency: dto.currency || 'USD',
      warehouseId: dto.warehouseId || null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO str_stores (id, tenant_id, store_code, store_name, currency, warehouse_id, is_active, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            id,
            tenantId,
            record.storeCode,
            record.storeName,
            record.currency,
            record.warehouseId,
            record.isActive,
            record.createdAt,
            record.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[StorefrontService] DB insert str_stores failed: ${(err as Error).message}`);
      }
    }

    this.stores.set(id, record);
    this.logger.log(`[StorefrontService] Created Store '${record.storeName}' (${record.storeCode}) for tenant: ${tenantId}`);
    return record;
  }

  async getStore(tenantId: string, id: string): Promise<StoreRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        store_code: string;
        store_name: string;
        currency: string;
        warehouse_id: string | null;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, store_code, store_name, currency, warehouse_id, is_active, created_at, updated_at
         FROM str_stores
         WHERE id = $1 AND tenant_id = $2`,
        [id, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Store '${id}' not found for tenant '${tenantId}'`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        storeCode: r.store_code,
        storeName: r.store_name,
        currency: r.currency,
        warehouseId: r.warehouse_id || undefined,
        isActive: r.is_active,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const store = this.stores.get(id);
    if (!store || store.tenantId !== tenantId) {
      throw new NotFoundException(`Store '${id}' not found for tenant '${tenantId}'`);
    }
    return store;
  }

  async listStores(tenantId: string): Promise<StoreRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        store_code: string;
        store_name: string;
        currency: string;
        warehouse_id: string | null;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, store_code, store_name, currency, warehouse_id, is_active, created_at, updated_at
         FROM str_stores
         WHERE tenant_id = $1
         ORDER BY store_name ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        storeCode: r.store_code,
        storeName: r.store_name,
        currency: r.currency,
        warehouseId: r.warehouse_id || undefined,
        isActive: r.is_active,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.stores.values()).filter((s) => s.tenantId === tenantId);
  }

  // ==========================================================================
  // Shopping Cart & Line Item Arithmetic
  // ==========================================================================

  async createCart(tenantId: string, dto: CreateCartDto): Promise<CartRecord> {
    const store = await this.getStore(tenantId, dto.storeId);
    const id = `crt_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 7 * 86400 * 1000); // 7 days cart expiration

    const record: CartRecord = {
      id,
      tenantId,
      storeId: store.id,
      customerId: dto.customerId || null,
      currency: dto.currency || store.currency,
      items: [],
      subtotal: 0,
      taxTotal: 0,
      grandTotal: 0,
      status: 'ACTIVE',
      expiresAt,
      createdAt: now,
      updatedAt: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO str_carts (id, tenant_id, store_id, customer_id, currency, items, subtotal, tax_total, grand_total, status, expires_at, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
          [
            id,
            tenantId,
            record.storeId,
            record.customerId,
            record.currency,
            JSON.stringify(record.items),
            record.subtotal,
            record.taxTotal,
            record.grandTotal,
            record.status,
            record.expiresAt,
            record.createdAt,
            record.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[StorefrontService] DB insert str_carts failed: ${(err as Error).message}`);
      }
    }

    this.carts.set(id, record);
    return record;
  }

  async addItemToCart(tenantId: string, cartId: string, dto: AddCartItemDto): Promise<CartRecord> {
    const cart = await this.getCart(tenantId, cartId);
    if (cart.status !== 'ACTIVE') {
      throw new BadRequestException(`Cannot add items to cart with status '${cart.status}'`);
    }

    const existingIndex = cart.items.findIndex((i) => i.itemId === dto.itemId);
    if (existingIndex >= 0) {
      cart.items[existingIndex].quantity += dto.quantity;
      cart.items[existingIndex].lineTotal =
        Math.round(cart.items[existingIndex].quantity * cart.items[existingIndex].unitPrice * 100) / 100;
    } else {
      cart.items.push({
        itemId: dto.itemId,
        sku: dto.sku.trim(),
        title: dto.title.trim(),
        quantity: dto.quantity,
        unitPrice: dto.unitPrice,
        lineTotal: Math.round(dto.quantity * dto.unitPrice * 100) / 100,
      });
    }

    this.recalculateCartTotals(cart);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE str_carts SET items = $1, subtotal = $2, tax_total = $3, grand_total = $4, updated_at = $5
           WHERE id = $6 AND tenant_id = $7`,
          [JSON.stringify(cart.items), cart.subtotal, cart.taxTotal, cart.grandTotal, cart.updatedAt, cartId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[StorefrontService] DB update addItemToCart failed: ${(err as Error).message}`);
      }
    }

    this.carts.set(cartId, cart);
    return cart;
  }

  async removeItemFromCart(tenantId: string, cartId: string, itemId: string): Promise<CartRecord> {
    const cart = await this.getCart(tenantId, cartId);
    if (cart.status !== 'ACTIVE') {
      throw new BadRequestException(`Cannot modify cart with status '${cart.status}'`);
    }

    cart.items = cart.items.filter((i) => i.itemId !== itemId);
    this.recalculateCartTotals(cart);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE str_carts SET items = $1, subtotal = $2, tax_total = $3, grand_total = $4, updated_at = $5
           WHERE id = $6 AND tenant_id = $7`,
          [JSON.stringify(cart.items), cart.subtotal, cart.taxTotal, cart.grandTotal, cart.updatedAt, cartId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[StorefrontService] DB update removeItemFromCart failed: ${(err as Error).message}`);
      }
    }

    this.carts.set(cartId, cart);
    return cart;
  }

  private recalculateCartTotals(cart: CartRecord): void {
    const subtotal = cart.items.reduce((sum, item) => sum + item.lineTotal, 0);
    const taxTotal = Math.round(subtotal * 0.05 * 100) / 100; // 5% standard sales tax
    cart.subtotal = Math.round(subtotal * 100) / 100;
    cart.taxTotal = taxTotal;
    cart.grandTotal = Math.round((subtotal + taxTotal) * 100) / 100;
    cart.updatedAt = new Date();
  }

  // ==========================================================================
  // Checkout & Transformation to Commercial Sales Order
  // ==========================================================================

  async checkoutCart(
    tenantId: string,
    cartId: string,
    dto: CheckoutCartDto,
  ): Promise<{ session: CheckoutSessionRecord; salesOrder: any }> {
    const cart = await this.getCart(tenantId, cartId);
    if (cart.status !== 'ACTIVE') {
      throw new BadRequestException(`Cart '${cartId}' is already ${cart.status}`);
    }
    if (cart.items.length === 0) {
      throw new BadRequestException(`Cannot checkout an empty cart`);
    }

    // 1. Create downstream commercial Sales Order in SalesService
    const soItems = cart.items.map((i) => ({
      itemId: i.itemId,
      qty: i.quantity,
      unitPrice: i.unitPrice,
    }));

    const soNumber = `SO-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const salesOrder = await this.salesService.createSalesOrder(tenantId, {
      soNumber,
      customerId: dto.customerId,
      orderDate: new Date().toISOString(),
      items: soItems,
    });

    // 2. Mark Cart as CONVERTED
    cart.status = 'CONVERTED';
    cart.customerId = dto.customerId;
    cart.updatedAt = new Date();

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE str_carts SET status = 'CONVERTED', customer_id = $1, updated_at = $2 WHERE id = $3 AND tenant_id = $4`,
          [dto.customerId, cart.updatedAt, cartId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[StorefrontService] DB update checkoutCart status failed: ${(err as Error).message}`);
      }
    }
    this.carts.set(cartId, cart);

    // 3. Create Checkout Session Record
    const sessionId = `chk_${crypto.randomBytes(8).toString('hex')}`;
    const session: CheckoutSessionRecord = {
      id: sessionId,
      tenantId,
      cartId,
      customerId: dto.customerId,
      storeId: cart.storeId,
      deliveryAddress: dto.deliveryAddress.trim(),
      paymentMethod: dto.paymentMethod,
      amount: cart.grandTotal,
      salesOrderId: salesOrder.id,
      status: 'PAID',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO str_checkout_sessions (id, tenant_id, cart_id, customer_id, store_id, delivery_address, payment_method, amount, sales_order_id, status, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
          [
            sessionId,
            tenantId,
            session.cartId,
            session.customerId,
            session.storeId,
            session.deliveryAddress,
            session.paymentMethod,
            session.amount,
            session.salesOrderId,
            session.status,
            session.createdAt,
            session.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[StorefrontService] DB insert str_checkout_sessions failed: ${(err as Error).message}`);
      }
    }

    this.checkoutSessions.set(sessionId, session);
    this.logger.log(
      `[StorefrontService] Successfully checked out cart '${cartId}' -> Generated Sales Order '${salesOrder.soNumber || salesOrder.id}'`,
    );

    return { session, salesOrder };
  }

  // ==========================================================================
  // Lookups
  // ==========================================================================

  async getCart(tenantId: string, cartId: string): Promise<CartRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        store_id: string;
        customer_id: string | null;
        currency: string;
        items: any;
        subtotal: number | string;
        tax_total: number | string;
        grand_total: number | string;
        status: any;
        expires_at: Date;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, store_id, customer_id, currency, items, subtotal, tax_total, grand_total, status, expires_at, created_at, updated_at
         FROM str_carts WHERE id = $1 AND tenant_id = $2`,
        [cartId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Cart '${cartId}' not found for tenant '${tenantId}'`);
      }
      const r = res.rows[0];
      const items = typeof r.items === 'string' ? JSON.parse(r.items) : (r.items || []);
      return {
        id: r.id,
        tenantId: r.tenant_id,
        storeId: r.store_id,
        customerId: r.customer_id || null,
        currency: r.currency,
        items,
        subtotal: Number(r.subtotal),
        taxTotal: Number(r.tax_total),
        grandTotal: Number(r.grand_total),
        status: r.status,
        expiresAt: new Date(r.expires_at),
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const cart = this.carts.get(cartId);
    if (!cart || cart.tenantId !== tenantId) {
      throw new NotFoundException(`Cart '${cartId}' not found for tenant '${tenantId}'`);
    }
    return cart;
  }

  async getCheckoutSession(tenantId: string, sessionId: string): Promise<CheckoutSessionRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        cart_id: string;
        customer_id: string;
        store_id: string;
        delivery_address: string;
        payment_method: any;
        amount: number | string;
        sales_order_id: string | null;
        status: any;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, cart_id, customer_id, store_id, delivery_address, payment_method, amount, sales_order_id, status, created_at, updated_at
         FROM str_checkout_sessions WHERE id = $1 AND tenant_id = $2`,
        [sessionId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Checkout session '${sessionId}' not found for tenant '${tenantId}'`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        cartId: r.cart_id,
        customerId: r.customer_id,
        storeId: r.store_id,
        deliveryAddress: r.delivery_address,
        paymentMethod: r.payment_method,
        amount: Number(r.amount),
        salesOrderId: r.sales_order_id || undefined,
        status: r.status,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const session = this.checkoutSessions.get(sessionId);
    if (!session || session.tenantId !== tenantId) {
      throw new NotFoundException(`Checkout session '${sessionId}' not found for tenant '${tenantId}'`);
    }
    return session;
  }
}
