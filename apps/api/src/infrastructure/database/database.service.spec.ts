/**
 * @fileoverview DatabaseService Unit Tests (Read Replicas, PgBouncer & RLS Isolation)
 * @module infrastructure/database/database.service.spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from './database.service';
import { MigrationRunnerService } from './migration-runner.service';
import { DatabaseSeederService } from './database-seeder.service';

describe('DatabaseService (Read Replicas, Connection Pooling & RLS Safety)', () => {
  let service: DatabaseService;
  let configService: ConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DatabaseService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: any) => {
              if (key === 'app.database.url') return 'postgresql://postgres:postgres@localhost:5432/enterprise_core';
              if (key === 'app.database.replicaUrl') return undefined; // Default: aliased
              if (key === 'app.database.pool.max') return 25;
              if (key === 'app.database.pgbouncer.enabled') return true;
              return defaultValue;
            }),
          },
        },
        {
          provide: MigrationRunnerService,
          useValue: {
            runMigrations: jest.fn().mockResolvedValue(['initial_core_schema.sql']),
          },
        },
        {
          provide: DatabaseSeederService,
          useValue: {
            seed: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<DatabaseService>(DatabaseService);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(async () => {
    await service.onApplicationShutdown();
  });

  describe('1. Dual-Pool Initialization & Replica Fallback', () => {
    it('should initialize primary pool and alias replica pool when replica URL is omitted', () => {
      expect(service.getPrimaryPool()).toBeDefined();
      expect(service.getReplicaPool()).toBeDefined();
      expect(service.getPrimaryPool()).toBe(service.getReplicaPool());
      expect(service.hasReplica()).toBe(false);
    });

    it('should initialize separate replica pool when DATABASE_REPLICA_URL is configured', async () => {
      const moduleWithReplica: TestingModule = await Test.createTestingModule({
        providers: [
          DatabaseService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string, defaultValue?: any) => {
                if (key === 'app.database.url') return 'postgresql://postgres:postgres@primary-host:5432/enterprise_core';
                if (key === 'app.database.replicaUrl') return 'postgresql://postgres:postgres@replica-host:5432/enterprise_core';
                if (key === 'app.database.pool.max') return 30;
                return defaultValue;
              }),
            },
          },
          { provide: MigrationRunnerService, useValue: { runMigrations: jest.fn() } },
          { provide: DatabaseSeederService, useValue: { seed: jest.fn() } },
        ],
      }).compile();

      const replicaService = moduleWithReplica.get<DatabaseService>(DatabaseService);
      expect(replicaService.hasReplica()).toBe(true);
      expect(replicaService.getPrimaryPool()).not.toBe(replicaService.getReplicaPool());
      await replicaService.onApplicationShutdown();
    });
  });

  describe('2. Intelligent Query Analysis & Routing', () => {
    it('should recognize standard SELECT queries as read-only', () => {
      expect(service.isReadOnlyQuery('SELECT * FROM users WHERE tenant_id = $1')).toBe(true);
      expect(service.isReadOnlyQuery('  select id, name from roles;  ')).toBe(true);
      expect(service.isReadOnlyQuery('/* comment */ SELECT count(*) FROM tenants')).toBe(true);
    });

    it('should recognize SELECT ... FOR UPDATE as mutation query targeting Primary', () => {
      expect(service.isReadOnlyQuery('SELECT * FROM queued_jobs FOR UPDATE SKIP LOCKED')).toBe(false);
      expect(service.isReadOnlyQuery('select * from accounts for share')).toBe(false);
    });

    it('should recognize INSERT, UPDATE, DELETE as mutations targeting Primary', () => {
      expect(service.isReadOnlyQuery('INSERT INTO tenants (id) VALUES ($1)')).toBe(false);
      expect(service.isReadOnlyQuery('UPDATE users SET status = $1 WHERE id = $2')).toBe(false);
      expect(service.isReadOnlyQuery('DELETE FROM tasks WHERE id = $1')).toBe(false);
    });
  });

  describe('3. Query Execution, RLS Scoping & Circuit Breaker', () => {
    it('should route read queries through mock replica pool and handle RLS session scoping', async () => {
      const mockClient = {
        query: jest.fn().mockImplementation((sql: string) => {
          if (sql === 'BEGIN') return Promise.resolve();
          if (sql.includes('set_config')) return Promise.resolve();
          if (sql === 'COMMIT') return Promise.resolve();
          return Promise.resolve({ rows: [{ id: '1', name: 'Tenant A' }], rowCount: 1 });
        }),
        release: jest.fn(),
      };

      const mockPool = {
        connect: jest.fn().mockResolvedValue(mockClient),
        totalCount: 5, end: jest.fn().mockResolvedValue(undefined),
        idleCount: 4,
        waitingCount: 0,
      } as any;

      // Inject mock pool
      (service as any).primaryPool = mockPool;
      (service as any).replicaPool = mockPool;

      const res = await service.queryRead('SELECT * FROM tenants', [], 'tenant_test');
      expect(mockPool.connect).toHaveBeenCalled();
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith("SELECT set_config('app.current_tenant_id', $1, true);", ['tenant_test']);
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
      expect(mockClient.release).toHaveBeenCalled();
      expect(res.rows[0].name).toBe('Tenant A');
    });

    it('should failover to Primary pool if Replica pool query throws an error', async () => {
      const failingReplicaClient = {
        query: jest.fn().mockRejectedValue(new Error('Connection lost to read replica')),
        release: jest.fn(),
      };

      const primaryClient = {
        query: jest.fn().mockImplementation((sql: string) => {
          if (sql === 'BEGIN') return Promise.resolve();
          if (sql.includes('set_config')) return Promise.resolve();
          if (sql === 'COMMIT') return Promise.resolve();
          return Promise.resolve({ rows: [{ recovered: true }], rowCount: 1 });
        }),
        release: jest.fn(),
      };

      const mockPrimaryPool = {
        connect: jest.fn().mockResolvedValue(primaryClient),
        totalCount: 10, end: jest.fn().mockResolvedValue(undefined),
        idleCount: 8,
        waitingCount: 0,
      } as any;

      const mockReplicaPool = {
        connect: jest.fn().mockResolvedValue(failingReplicaClient),
        totalCount: 5, end: jest.fn().mockResolvedValue(undefined),
        idleCount: 0,
        waitingCount: 2,
      } as any;

      (service as any).primaryPool = mockPrimaryPool;
      (service as any).replicaPool = mockReplicaPool;
      (service as any).hasDedicatedReplica = true;

      const res = await service.query('SELECT * FROM documents', [], 'tenant_test', { useReplica: true });
      expect(mockReplicaPool.connect).toHaveBeenCalled();
      expect(mockPrimaryPool.connect).toHaveBeenCalled(); // High-availability fallback!
      expect(res.rows[0].recovered).toBe(true);
    });
  });

  describe('4. Telemetry & Health Observability', () => {
    it('should report comprehensive pool telemetry and ping status', async () => {
      const mockPrimaryPool = {
        query: jest.fn().mockResolvedValue({ rows: [{ '?column?': 1 }] }),
        totalCount: 15, end: jest.fn().mockResolvedValue(undefined),
        idleCount: 12,
        waitingCount: 0,
      } as any;

      (service as any).primaryPool = mockPrimaryPool;
      (service as any).replicaPool = mockPrimaryPool;

      const ping = await service.ping();
      expect(ping.status).toBe('healthy');
      expect(ping.primary).toBe('healthy');
      expect(ping.replica).toBe('aliased-to-primary');
      expect(ping.telemetry.primary.totalCount).toBe(15);
      expect(ping.telemetry.pgbouncerEnabled).toBe(true);
    });
  });
});
