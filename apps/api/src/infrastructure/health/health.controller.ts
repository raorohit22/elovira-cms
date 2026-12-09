/**
 * @fileoverview Infrastructure Health & Observability Controller (Liveness, Readiness & Prometheus Metrics)
 * @module infrastructure/health/health.controller
 */

import { Controller, Get, Header, HttpStatus, Res } from '@nestjs/common';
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

  @Public()
  @Get('metrics')
  @Header('Content-Type', 'text/plain; version=0.0.4; charset=utf-8')
  @ApiOperation({ summary: 'Prometheus text exposition telemetry metrics' })
  async getMetrics(): Promise<string> {
    const mem = process.memoryUsage();
    const dbPing = await this.dbService.ping();
    const { primary } = dbPing.telemetry;
    const dbUp = dbPing.status === 'healthy' ? 1 : 0;

    return [
      '# HELP elovira_process_uptime_seconds Node process uptime in seconds',
      '# TYPE elovira_process_uptime_seconds gauge',
      `elovira_process_uptime_seconds ${process.uptime().toFixed(2)}`,
      '# HELP elovira_memory_rss_bytes Resident set size memory in bytes',
      '# TYPE elovira_memory_rss_bytes gauge',
      `elovira_memory_rss_bytes ${mem.rss}`,
      '# HELP elovira_memory_heap_used_bytes V8 heap used in bytes',
      '# TYPE elovira_memory_heap_used_bytes gauge',
      `elovira_memory_heap_used_bytes ${mem.heapUsed}`,
      '# HELP elovira_db_up PostgreSQL primary connectivity (1 = up, 0 = down)',
      '# TYPE elovira_db_up gauge',
      `elovira_db_up ${dbUp}`,
      '# HELP elovira_db_pool_total_connections Total PostgreSQL primary pool connections',
      '# TYPE elovira_db_pool_total_connections gauge',
      `elovira_db_pool_total_connections ${primary.totalCount}`,
      '# HELP elovira_db_pool_idle_connections Idle PostgreSQL primary pool connections',
      '# TYPE elovira_db_pool_idle_connections gauge',
      `elovira_db_pool_idle_connections ${primary.idleCount}`,
      '# HELP elovira_db_pool_waiting_clients Waiting clients in PostgreSQL pool',
      '# TYPE elovira_db_pool_waiting_clients gauge',
      `elovira_db_pool_waiting_clients ${primary.waitingCount}`,
    ].join('\n');
  }
}
