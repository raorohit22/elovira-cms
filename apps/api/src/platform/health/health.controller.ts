/**
 * @fileoverview Platform Liveness & Readiness Healthcheck Controller
 * @description
 * Exposes an unauthenticated probe endpoint for Docker, Kubernetes, and load balancers.
 * Validates active database connectivity and Redis reachability.
 */

import { Controller, Get, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Public } from '../defense/public.decorator';
import { DatabaseService } from '../database/database.service';
import { RedisService } from '../redis/redis.service';

export interface HealthCheckResponse {
  status: 'ok' | 'degraded';
  timestamp: string;
  uptimeSeconds: number;
  services: {
    database: 'connected' | 'disconnected' | 'error';
    redis: 'connected' | 'disconnected' | 'error';
  };
}

@ApiTags('Platform Health')
@Controller('health')
export class HealthController {
  private readonly startTime = Date.now();

  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(RedisService) private readonly redis: RedisService,
  ) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Platform Liveness & Readiness Probe' })
  @ApiResponse({ status: 200, description: 'Service is operational' })
  async check(): Promise<HealthCheckResponse> {
    let dbStatus: HealthCheckResponse['services']['database'] = 'disconnected';
    let redisStatus: HealthCheckResponse['services']['redis'] = 'disconnected';

    try {
      await this.db.query('SELECT 1;');
      dbStatus = 'connected';
    } catch {
      dbStatus = 'error';
    }

    try {
      const ping = await this.redis.get('health:ping');
      redisStatus = ping !== undefined ? 'connected' : 'disconnected';
    } catch {
      redisStatus = 'error';
    }

    const isHealthy = dbStatus === 'connected';

    return {
      status: isHealthy ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor((Date.now() - this.startTime) / 1000),
      services: {
        database: dbStatus,
        redis: redisStatus,
      },
    };
  }
}
