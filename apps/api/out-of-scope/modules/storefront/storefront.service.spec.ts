import { Test, TestingModule } from '@nestjs/testing';
import { StorefrontService } from './storefront.service';
import { SalesService } from '../sales/sales.service';
import { BadRequestException } from '@nestjs/common';

describe('StorefrontService (Wave 5.3 - Digital Commerce & Cart Checkout)', () => {
  let service: StorefrontService;
  let mockSalesService: any;
  const tenantId = 'tenant_storefront_test';

  beforeEach(async () => {
    mockSalesService = {
      createSalesOrder: jest.fn().mockImplementation((tId, dto) =>
        Promise.resolve({
          id: 'so_generated_999',
          tenantId: tId,
          soNumber: 'SO-STR-001',
          customerId: dto.customerId,
          totalTaxable: 100,
          totalTax: 5,
          grandTotal: 105,
          status: 'CONFIRMED',
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StorefrontService,
        { provide: SalesService, useValue: mockSalesService },
      ],
    }).compile();

    service = module.get<StorefrontService>(StorefrontService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Store & Shopping Cart Lifecycle', () => {
    it('should create store, manage cart items and compute correct totals', async () => {
      // 1. Create Store
      const store = await service.createStore(tenantId, {
        storeCode: 'NYC-FLAGSHIP',
        storeName: 'NYC Flagship Store',
        currency: 'USD',
      });
      expect(store.id).toBeDefined();

      // 2. Create Cart
      const cart = await service.createCart(tenantId, { storeId: store.id });
      expect(cart.status).toBe('ACTIVE');
      expect(cart.subtotal).toBe(0);

      // 3. Add Item 1: 2 x $40 = $80
      await service.addItemToCart(tenantId, cart.id, {
        itemId: 'item_apple',
        sku: 'SKU-APL',
        title: 'Organic Apple',
        quantity: 2,
        unitPrice: 40,
      });

      // 4. Add Item 2: 1 x $20 = $20
      const updatedCart = await service.addItemToCart(tenantId, cart.id, {
        itemId: 'item_orange',
        sku: 'SKU-ORG',
        title: 'Florida Orange',
        quantity: 1,
        unitPrice: 20,
      });

      // Subtotal = $100. Tax (5%) = $5. GrandTotal = $105.
      expect(updatedCart.items.length).toBe(2);
      expect(updatedCart.subtotal).toBe(100);
      expect(updatedCart.taxTotal).toBe(5);
      expect(updatedCart.grandTotal).toBe(105);
    });
  });

  describe('Checkout Transformation to Commercial Sales Order', () => {
    it('should checkout active cart, trigger sales order generation, and mark cart CONVERTED', async () => {
      const store = await service.createStore(tenantId, {
        storeCode: 'ONLINE-01',
        storeName: 'Online Web Store',
      });

      const cart = await service.createCart(tenantId, { storeId: store.id });
      await service.addItemToCart(tenantId, cart.id, {
        itemId: 'item_pro',
        sku: 'SKU-PRO',
        title: 'Pro Headphones',
        quantity: 1,
        unitPrice: 100,
      });

      // Checkout
      const { session, salesOrder } = await service.checkoutCart(tenantId, cart.id, {
        customerId: 'cust_buyer_01',
        deliveryAddress: '123 Market St, San Francisco, CA',
        paymentMethod: 'CREDIT_CARD',
      });

      expect(session.id).toBeDefined();
      expect(session.status).toBe('PAID');
      expect(session.salesOrderId).toBe('so_generated_999');
      expect(salesOrder.id).toBe('so_generated_999');

      // Verify cart status CONVERTED
      const refreshedCart = await service.getCart(tenantId, cart.id);
      expect(refreshedCart.status).toBe('CONVERTED');

      // Attempting second checkout on same cart must fail
      await expect(
        service.checkoutCart(tenantId, cart.id, {
          customerId: 'cust_buyer_01',
          deliveryAddress: 'Another St',
          paymentMethod: 'WALLET',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject checkout of empty cart', async () => {
      const store = await service.createStore(tenantId, {
        storeCode: 'EMPTY-01',
        storeName: 'Empty Store',
      });

      const emptyCart = await service.createCart(tenantId, { storeId: store.id });

      await expect(
        service.checkoutCart(tenantId, emptyCart.id, {
          customerId: 'cust_01',
          deliveryAddress: 'Nowhere',
          paymentMethod: 'CASH_ON_DELIVERY',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
