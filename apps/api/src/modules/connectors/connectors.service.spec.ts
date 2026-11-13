/**
 * @fileoverview Connectors Service Unit & Security Tests (Gate 4)
 */

import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ConnectorsService } from './connectors.service';

describe('ConnectorsService (Module 28 - Gate 4 Outbound Integrations)', () => {
  let service: ConnectorsService;
  const tenantA = 'tenant_conn_a';

  beforeEach(() => {
    service = new ConnectorsService();
  });

  it('should register connectors and log simulated dispatches', async () => {
    const conn = await service.registerConnector(tenantA, {
      name: 'Stripe Payments',
      protocol: 'http_rest',
      baseUrl: 'https://api.stripe.com/v1',
      authStrategy: 'bearer_token',
      authConfig: { token: 'sk_test_123' },
      rateLimitRps: 25,
    });

    expect(conn.id).toBeDefined();
    expect(conn.name).toBe('Stripe Payments');

    const log = await service.dispatch(tenantA, conn.id, '/charges', 'POST', { amount: 5000 });
    expect(log.statusCode).toBe(200);
    expect(log.endpoint).toBe('/charges');

    const history = await service.getExecutionLogs(tenantA, conn.id);
    expect(history.length).toBe(1);
    expect(history[0].connectorId).toBe(conn.id);
  });

  it('should reject connector registration with private or localhost SSRF baseUrl', async () => {
    await expect(
      service.registerConnector(tenantA, {
        name: 'Internal Exploit',
        protocol: 'http_rest',
        baseUrl: 'http://127.0.0.1:8080/admin',
        authStrategy: 'none',
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.registerConnector(tenantA, {
        name: 'AWS Metadata Exploit',
        protocol: 'http_rest',
        baseUrl: 'http://169.254.169.254/latest/meta-data',
        authStrategy: 'none',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw NotFoundException when dispatching on non-existent connector', async () => {
    await expect(
      service.dispatch(tenantA, 'conn_non_existent', '/test', 'GET'),
    ).rejects.toThrow(NotFoundException);
  });

  it('should persist connector definitions and dispatch logs to PostgreSQL under RLS', async () => {
    const mockQuery = jest.fn().mockResolvedValue({ rows: [] });
    const mockDbService: any = {
      getPool: jest.fn().mockReturnValue({}),
      query: mockQuery,
    };

    const dbService = new ConnectorsService(mockDbService);

    const conn = await dbService.registerConnector('tenant_enterprise', {
      name: 'Salesforce API',
      protocol: 'http_rest',
      baseUrl: 'https://salesforce.com/services',
      authStrategy: 'api_key',
      authConfig: { apiKey: 'sf_key_999', headerName: 'X-SF-Key' },
    });

    expect(mockQuery).toHaveBeenCalledTimes(1);
    expect(mockQuery.mock.calls[0][0]).toContain('INSERT INTO connector_definitions');

    await dbService.dispatch('tenant_enterprise', conn.id, '/accounts', 'GET');

    expect(mockQuery).toHaveBeenCalledTimes(2);
    expect(mockQuery.mock.calls[1][0]).toContain('INSERT INTO connector_dispatch_logs');
  });
});
