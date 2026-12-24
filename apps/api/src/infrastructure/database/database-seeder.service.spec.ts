/**
 * @fileoverview Database Seeder Service Unit Tests
 */

import { DatabaseSeederService } from './database-seeder.service';

describe('DatabaseSeederService (Phase 6 Database Seeding)', () => {
  let service: DatabaseSeederService;

  beforeEach(() => {
    service = new DatabaseSeederService();
  });

  it('should execute baseline system seeding queries in transaction', async () => {
    const executedQueries: string[] = [];

    const mockClient = {
      query: jest.fn().mockImplementation((sql: string) => {
        executedQueries.push(sql);
        return Promise.resolve({ rows: [] });
      }),
      release: jest.fn(),
    };

    const mockPool = {
      connect: jest.fn().mockResolvedValue(mockClient),
    } as any;

    await service.seed(mockPool);

    expect(executedQueries.some((q) => q.includes('BEGIN'))).toBe(true);
    expect(executedQueries.some((q) => q.includes('system'))).toBe(true);
    expect(executedQueries.some((q) => q.includes('role_superadmin'))).toBe(true);
    expect(executedQueries.some((q) => q.includes('USD'))).toBe(true);
    expect(executedQueries.some((q) => q.includes('COMMIT'))).toBe(true);
    expect(executedQueries.some((q) => q.includes('cln_appointments') && q.includes("'PENDING'"))).toBe(false);
    expect(mockClient.release).toHaveBeenCalled();
  });
});
