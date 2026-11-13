/**
 * @fileoverview Unit Test Suite for HealthController (Kubernetes Probes & Fail-Fast Verification)
 * @module infrastructure/health/health.controller.spec
 * @description
 * Tests readiness probe (HTTP 200 on healthy DB, HTTP 503 on degraded DB) and liveness probe.
 *
 * @enterprise-standard CNCF / Kubernetes Health Check Verification Standard
 */

import { HealthController } from './health.controller';
import { DatabaseService } from '../database/database.service';
import { RedisService } from '../redis/redis.service';
import { HttpStatus } from '@nestjs/common';
import { Response } from 'express';

describe('HealthController (Kubernetes Probes)', () => {
  let controller: HealthController;
  let mockDbService: Partial<DatabaseService>;
  let mockRedisService: Partial<RedisService>;

  beforeEach(() => {
    mockDbService = {
      ping: jest.fn().mockResolvedValue({
        status: 'healthy',
        primary: 'healthy',
        replica: 'healthy',
        timestamp: new Date().toISOString(),
        telemetry: {
          primary: { totalCount: 20, idleCount: 15, waitingCount: 0 },
          replica: { totalCount: 20, idleCount: 18, waitingCount: 0 },
          hasDedicatedReplica: true,
          pgbouncerEnabled: false,
        },
      }),
    };

    mockRedisService = {
      get: jest.fn().mockResolvedValue(null),
    };

    controller = new HealthController(
      mockDbService as DatabaseService,
      mockRedisService as RedisService,
    );
  });

  describe('Liveness Probe (/health/liveness)', () => {
    it('should return 200 OK with uptime and memory usage metrics', () => {
      const result = controller.getLiveness();
      expect(result.status).toBe('ok');
      expect(result.uptime).toBeGreaterThanOrEqual(0);
      expect(result.memory).toBeDefined();
      expect(result.memory.heapUsedBytes).toBeGreaterThan(0);
    });
  });

  describe('Readiness Probe (/health/readiness)', () => {
    it('should return 200 OK and ready status when database is healthy', async () => {
      const mockRes = {
        status: jest.fn(),
      } as unknown as Response;

      const result = await controller.getReadiness(mockRes);

      expect(result.status).toBe('ready');
      expect(result.statusCode).toBe(HttpStatus.OK);
      expect(result.poolUtilizationPercentage).toBe(25); // (20 - 15) / 20 = 25%
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    it('should fail fast with HTTP 503 when primary database is degraded', async () => {
      mockDbService.ping = jest.fn().mockResolvedValue({
        status: 'degraded',
        primary: 'degraded',
        replica: 'healthy',
        timestamp: new Date().toISOString(),
        telemetry: {
          primary: { totalCount: 0, idleCount: 0, waitingCount: 5 },
          replica: { totalCount: 20, idleCount: 18, waitingCount: 0 },
          hasDedicatedReplica: true,
          pgbouncerEnabled: false,
        },
      });

      const mockRes = {
        status: jest.fn(),
      } as unknown as Response;

      const result = await controller.getReadiness(mockRes);

      expect(result.status).toBe('degraded');
      expect(result.statusCode).toBe(HttpStatus.SERVICE_UNAVAILABLE);
      expect(mockRes.status).toHaveBeenCalledWith(HttpStatus.SERVICE_UNAVAILABLE);
    });
  });
});
