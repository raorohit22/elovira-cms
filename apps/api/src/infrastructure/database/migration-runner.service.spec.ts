/**
 * @fileoverview Migration Runner Service Unit Tests
 */

import * as fs from 'fs';
import * as path from 'path';
import { MigrationRunnerService } from './migration-runner.service';

describe('MigrationRunnerService (Unnumbered Manifest & Legacy Upgrade Safety)', () => {
  let service: MigrationRunnerService;

  beforeEach(() => {
    service = new MigrationRunnerService();
  });

  it('should scan and execute all unnumbered migration files in manifest order', async () => {
    const migrationsDir = path.join(__dirname, 'migrations');
    const totalFiles = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).length;

    const mockClient = {
      query: jest.fn().mockImplementation((sql: string) => {
        if (sql.includes('SELECT version, checksum FROM __schema_migrations')) {
          return Promise.resolve({ rows: [] });
        }
        return Promise.resolve({ rows: [] });
      }),
      release: jest.fn(),
    };

    const mockPool = {
      connect: jest.fn().mockResolvedValue(mockClient),
    } as unknown as import('pg').Pool;

    const applied = await service.runMigrations(mockPool, migrationsDir);

    expect(applied.length).toBe(totalFiles);
    expect(applied[0]).toBe('initial_core_schema.sql');
    expect(applied[1]).toBe('hierarchy_and_metadata.sql');
    expect(applied[2]).toBe('shared_services.sql');
    expect(applied[8]).toBe('row_level_security.sql');
    expect(applied[totalFiles - 3]).toBe('command_center_upgrade.sql');
    expect(applied[totalFiles - 2]).toBe('enterprise_notification_center.sql');
    expect(applied[totalFiles - 1]).toBe('enterprise_mdm_master_data_center.sql');
    expect(mockClient.release).toHaveBeenCalled();
  });

  it('should skip already applied unnumbered or legacy numbered entries and normalize legacy version keys', async () => {
    const migrationsDir = path.join(__dirname, 'migrations');
    const totalFiles = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).length;

    const mockClient = {
      query: jest.fn().mockImplementation((sql: string) => {
        if (sql.includes('SELECT version, checksum FROM __schema_migrations')) {
          return Promise.resolve({
            rows: [
              { version: 'initial_core_schema.sql', checksum: 'abc' },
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
    } as unknown as import('pg').Pool;

    const applied = await service.runMigrations(mockPool, migrationsDir);

    expect(applied.length).toBe(totalFiles - 2);
    expect(applied).not.toContain('initial_core_schema.sql');
    expect(applied).not.toContain('hierarchy_and_metadata.sql');
    expect(mockClient.query).toHaveBeenCalledWith(
      'UPDATE __schema_migrations SET version = $1, name = $1 WHERE version = $2',
      ['hierarchy_and_metadata.sql', '002_hierarchy_and_metadata.sql'],
    );
  });
});
