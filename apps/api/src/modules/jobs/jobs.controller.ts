/**
 * @fileoverview Background Jobs & Queue Telemetry Controller (Gate 7)
 * @module modules/jobs/jobs.controller
 * @description
 * RESTful interface for inspecting queue telemetry, Dead-Letter Queue (DLQ) inspection,
 * manual job retries, and background job enqueueing.
 *
 * @enterprise-standard MNC Enterprise Distributed Worker Standard
 */

import { Controller, Post, Get, Delete, Body, Param, Query, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { JobQueueService } from './job-queue.service';
import { EnqueueJobDto } from './dtos/enqueue-job.dto';

@ApiTags('Jobs')
@ApiBearerAuth()
@Controller('jobs')
export class JobsController {
  constructor(private readonly jobQueueService: JobQueueService) {}

  @Post('enqueue')
  @RequirePermissions('jobs:write')
  @ApiOperation({ summary: 'Enqueue a background job' })
  async enqueue(@Body() dto: EnqueueJobDto) {
    return this.jobQueueService.enqueue(
      dto.name,
      dto.data || {},
      {
        attempts: dto.attempts,
        delay: dto.delay,
        priority: dto.priority,
        backoff: dto.backoffType
          ? { type: dto.backoffType, delay: dto.backoffDelay || 1000 }
          : undefined,
      },
      dto.queueName || 'default',
    );
  }

  @Get('metrics')
  @RequirePermissions('jobs:read')
  @ApiOperation({ summary: 'Get queue metrics and depth breakdown' })
  async getMetrics() {
    return this.jobQueueService.getQueueMetrics();
  }

  @Get('dlq')
  @RequirePermissions('jobs:read')
  @ApiOperation({ summary: 'List failed jobs in the Dead-Letter Queue (DLQ)' })
  async getDeadLetterJobs(
    @Query('queue') queue?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.jobQueueService.getDeadLetterJobs(
      queue,
      parseInt(page, 10) || 1,
      parseInt(limit, 10) || 20,
    );
  }

  @Post('dlq/:id/retry')
  @RequirePermissions('jobs:write')
  @ApiOperation({ summary: 'Retry a failed job from the Dead-Letter Queue' })
  async retryDeadLetterJob(@Param('id') id: string) {
    return this.jobQueueService.retryDeadLetterJob(id);
  }

  @Delete('dlq')
  @RequirePermissions('jobs:write')
  @ApiOperation({ summary: 'Purge failed jobs from the Dead-Letter Queue' })
  async purgeDeadLetterJobs(@Query('queue') queue?: string) {
    return this.jobQueueService.purgeDeadLetterJobs(queue);
  }

  @Get(':id')
  @RequirePermissions('jobs:read')
  @ApiOperation({ summary: 'Get details and execution history of a specific job' })
  async getJob(@Param('id') id: string) {
    const job = await this.jobQueueService.getJob(id);
    if (!job) {
      throw new NotFoundException(`Job '${id}' not found`);
    }
    return job;
  }
}
