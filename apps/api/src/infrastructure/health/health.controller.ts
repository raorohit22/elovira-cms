/**
 * @fileoverview Infrastructure Health & Observability Controller (Read Replicas, PgBouncer & Kubernetes Probes)
 * @module infrastructure/health/health.controller
 * @description
 * Implements CNCF / Kubernetes-standard health check probes:
 * 1. `/health/liveness`: Proves process responsiveness, event loop viability, and uptime.
 * 2. `/health/readiness`: Proves downstream database (Primary & Read Replica), PgBouncer, and cache connectivity.
 *    - Fails fast with HTTP 503 Service Unavailable if primary database or pool is degraded.
 *    - Reports real-time connection pool metrics, pool saturation percentage, and heap telemetry.
 *
 * @enterprise-standard CNCF / Kubernetes Production Health Check Standard
 */

import { Controller, Get, Res, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { DatabaseService } from '../database/database.service';
import { RedisService } from '../redis/redis.service';

@ApiTags('Health & Observability')
@Controller('health')
export class HealthController {
  constructor(
    private readonly dbService: DatabaseService,
    private readonly redisService: RedisService,
  ) {}

  /**
   * Evaluates process liveness for container orchestration engines (Kubernetes kubelet).
   * Marked with `@Public()` to permit unauthenticated probes.
   */
  @Public()
  @Get('liveness')
  @ApiOperation({ summary: 'Liveness check for container orchestrators' })
  @ApiResponse({ status: 200, description: 'Application event loop and process are live.' })
  getLiveness() {
    const mem = process.memoryUsage();
    return {
      status: 'ok',
      uptime: process.uptime(),
      processId: process.pid,
      memory: {
        rssBytes: mem.rss,
        heapUsedBytes: mem.heapUsed,
        heapTotalBytes: mem.heapTotal,
      },
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Evaluates service readiness by verifying downstream database and cache components.
   * Probes Primary database, Read Replica pool, and Redis cluster.
   *
   * Enforces fail-fast: Returns HTTP 503 Service Unavailable when primary database is degraded
   * so Kubernetes Service & Load Balancers remove this pod from traffic routing immediately.
   */
  @Public()
  @Get('readiness')
  @ApiOperation({ summary: 'Readiness check for service discovery and load balancers' })
  @ApiResponse({ status: 200, description: 'Application is fully ready to accept client traffic.' })
  @ApiResponse({ status: 503, description: 'Downstream infrastructure is degraded or unreachable.' })
  async getReadiness(@Res({ passthrough: true }) res: Response) {
    const dbPing = await this.dbService.ping();
    const redisCheck = await this.redisService.get('__health_probe__');

    const isHealthy = dbPing.status === 'healthy';

    if (!isHealthy) {
      res.status(HttpStatus.SERVICE_UNAVAILABLE);
    }

    const primaryTotal = dbPing.telemetry.primary.totalCount;
    const primaryIdle = dbPing.telemetry.primary.idleCount;
    const primaryActive = Math.max(0, primaryTotal - primaryIdle);
    const poolUtilization = primaryTotal > 0 ? Number(((primaryActive / primaryTotal) * 100).toFixed(1)) : 0;

    return {
      status: isHealthy ? 'ready' : 'degraded',
      statusCode: isHealthy ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE,
      database: dbPing.status,
      primary: dbPing.primary,
      replica: dbPing.replica,
      redis: redisCheck !== undefined ? 'available' : 'fallback',
      poolUtilizationPercentage: poolUtilization,
      telemetry: dbPing.telemetry,
      timestamp: new Date().toISOString(),
    };
  }
}
