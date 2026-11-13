/**
 * @fileoverview Migration Runner Service Unit Tests
 */

import { MigrationRunnerService } from './migration-runner.service';
import * as path from 'path';
import * as fs from 'fs';

describe('MigrationRunnerService (Phase 6 Database Migrations)', () => {
  let service: MigrationRunnerService;

  beforeEach(() => {
    service = new MigrationRunnerService();
  });

  it('should scan and order all migration files in directory', async () => {
    const migrationsDir = path.join(__dirname, 'migrations');
    const totalFiles = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).length;

    // Mock PoolClient
    const mockClient = {
      query: jest.fn().mockImplementation((sql: string) => {
        if (sql.includes('SELECT version, checksum FROM __schema_migrations')) {
          return Promise.resolve({ rows: [] }); // No migrations applied yet
        }
        return Promise.resolve({ rows: [] });
      }),
      release: jest.fn(),
    };

    // Mock Pool
    const mockPool = {
      connect: jest.fn().mockResolvedValue(mockClient),
    } as any;

    const applied = await service.runMigrations(mockPool, migrationsDir);

    expect(applied.length).toBe(totalFiles);
    expect(applied[0]).toBe('001_initial_core_schema.sql');
    expect(applied[1]).toBe('002_hierarchy_and_metadata.sql');
    expect(applied[2]).toBe('003_shared_services.sql');
    expect(applied[3]).toBe('004_teams_tasks_notifications.sql');
    expect(applied[4]).toBe('005_scheduling_localization_branding.sql');
    expect(applied[5]).toBe('006_search_mdm_exchange_reporting_numbering.sql');
    expect(applied[6]).toBe('007_governance_connectors_backup_plugins.sql');
    expect(applied[7]).toBe('008_trash_comments_migrations_history_secops.sql');
    expect(applied[8]).toBe('009_row_level_security.sql');
    expect(mockClient.release).toHaveBeenCalled();
  });

  it('should skip migrations that are already tracked in __schema_migrations', async () => {
    const migrationsDir = path.join(__dirname, 'migrations');
    const totalFiles = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).length;

    const mockClient = {
      query: jest.fn().mockImplementation((sql: string) => {
        if (sql.includes('SELECT version, checksum FROM __schema_migrations')) {
          return Promise.resolve({
            rows: [
              { version: '001_initial_core_schema.sql', checksum: 'abc' },
              { version: '002_hierarchy_and_metadata.sql', checksum: 'def' },
            ],
          });
        }
        return Promise.resolve({ rows: [] });
      }),
      release: jest.fn(),
    };

    const mockPool = {
      connect: jest.fn().mockResolvedValue(mockClient),
    } as any;

    const applied = await service.runMigrations(mockPool, migrationsDir);

    // Total minus 2 already applied
    expect(applied.length).toBe(totalFiles - 2);
    expect(applied).not.toContain('001_initial_core_schema.sql');
    expect(applied).not.toContain('002_hierarchy_and_metadata.sql');
  });
});
