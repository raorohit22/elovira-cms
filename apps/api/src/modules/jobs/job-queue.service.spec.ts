/**
 * @fileoverview Resilient Job Queue & DLQ Unit Test Suite (Gate 7)
 * @module modules/jobs/job-queue.service.spec
 */

import { JobQueueService } from './job-queue.service';
import { RequestContext } from '../../common/context/request-context';

describe('JobQueueService (Gate 7 - Resilient Distributed Worker Engine)', () => {
  let service: JobQueueService;

  beforeEach(() => {
    service = new JobQueueService(); // Uses in-memory queue fallback for isolated unit testing
  });

  afterEach(() => {
    service.onModuleDestroy();
  });

  it('should enqueue job with tenant context enrichment and priority', async () => {
    let capturedTenant: string | undefined;

    await RequestContext.run(
      {
        requestId: 'req_test_1',
        correlationId: 'corr_test_1',
        tenantId: 'tenant_omega',
        user: { id: 'usr_sarah', email: 'sarah@omega.com', roles: ['SuperAdmin'], permissions: ['*'], isSuperAdmin: true, tenantId: 'tenant_omega' },
        timestamp: Date.now(),
      },
      async () => {
        const job = await service.enqueue(
          'dispatch.webhook',
          { url: 'https://example.com/hook', event: 'invoice.created' },
          { priority: 1, attempts: 3 },
          'webhooks',
        );

        capturedTenant = job.tenantId;
        expect(job.id).toBeDefined();
        expect(job.queueName).toBe('webhooks');
        expect(job.status).toBe('pending');
        expect(job.options.priority).toBe(1);
        expect(job.actorId).toBe('usr_sarah');
      },
    );

    expect(capturedTenant).toBe('tenant_omega');
  });

  it('should execute worker and propagate tenant context into execution thread', async () => {
    let workerExecutedTenant: string | undefined;
    let workerExecutedCorrelation: string | undefined;

    service.registerWorker('send.notification', async (job) => {
      workerExecutedTenant = RequestContext.getTenantId();
      workerExecutedCorrelation = RequestContext.getRequestId();
    });

    const job = await RequestContext.run(
      {
        requestId: 'req_notif_99',
        correlationId: 'corr_notif_99',
        tenantId: 'tenant_alpha',
        user: { id: 'usr_admin', email: 'admin@alpha.com', roles: ['SuperAdmin'], permissions: ['*'], isSuperAdmin: true, tenantId: 'tenant_alpha' },
        timestamp: Date.now(),
      },
      async () => {
        return service.enqueue('send.notification', { title: 'Alert' }, {}, 'notifications');
      },
    );

    // Process pending job
    await service.processNextJobs();

    expect(workerExecutedTenant).toBe('tenant_alpha');
    expect(workerExecutedCorrelation).toBe(job.correlationId);

    const updatedJob = await service.getJob(job.id);
    expect(updatedJob?.status).toBe('completed');
    expect(updatedJob?.attemptsMade).toBe(1);
    expect(updatedJob?.processedAt).toBeDefined();
  });

  it('should retry failed job with exponential backoff calculation', async () => {
    let attemptCount = 0;
    service.registerWorker('flaky.report', async () => {
      attemptCount++;
      throw new Error('Temporary query timeout');
    });

    const job = await service.enqueue(
      'flaky.report',
      { reportId: 'rep_101' },
      { attempts: 3, backoff: { type: 'exponential', delay: 200 } },
      'reports',
    );

    // Attempt 1
    await service.processNextJobs();

    const jobAfterAttempt1 = await service.getJob(job.id);
    expect(jobAfterAttempt1?.status).toBe('pending');
    expect(jobAfterAttempt1?.attemptsMade).toBe(1);
    expect(jobAfterAttempt1?.failedReason).toBe('Temporary query timeout');
    expect(jobAfterAttempt1?.runAt?.getTime()).toBeGreaterThan(Date.now() + 100);
  });

  it('should route permanently failed jobs to Dead-Letter Queue (DLQ)', async () => {
    service.registerWorker('fatal.job', async () => {
      throw new Error('Malformed payload unrecoverable');
    });

    const job = await service.enqueue(
      'fatal.job',
      { bad: true },
      { attempts: 2, backoff: { type: 'fixed', delay: 10 } },
      'maintenance',
    );

    // Run until max attempts reached
    await service.processNextJobs(); // Attempt 1
    const j1 = await service.getJob(job.id);
    if (j1) j1.runAt = new Date(Date.now() - 100); // simulate delay elapsed

    await service.processNextJobs(); // Attempt 2 (exhausted)

    const finalJob = await service.getJob(job.id);
    expect(finalJob?.status).toBe('failed');
    expect(finalJob?.attemptsMade).toBe(2);
    expect(finalJob?.failedReason).toBe('Malformed payload unrecoverable');

    // Inspect DLQ
    const dlq = await service.getDeadLetterJobs('maintenance');
    expect(dlq.total).toBe(1);
    expect(dlq.items[0].id).toBe(job.id);
  });

  it('should allow manual DLQ retry and subsequent successful execution', async () => {
    let shouldFail = true;
    service.registerWorker('retryable.task', async () => {
      if (shouldFail) {
        throw new Error('Upstream service 503');
      }
    });

    const job = await service.enqueue('retryable.task', { foo: 'bar' }, { attempts: 1 });
    await service.processNextJobs();

    expect((await service.getJob(job.id))?.status).toBe('failed');

    // Operator fixes upstream and retries DLQ job
    shouldFail = false;
    const retriedJob = await service.retryDeadLetterJob(job.id);
    expect(retriedJob.status).toBe('pending');
    expect(retriedJob.attemptsMade).toBe(0);

    // Run next cycle
    await service.processNextJobs();

    const completed = await service.getJob(job.id);
    expect(completed?.status).toBe('completed');
  });

  it('should accurately aggregate queue metrics by bucket and status', async () => {
    await service.enqueue('job1', {}, {}, 'webhooks');
    await service.enqueue('job2', {}, {}, 'reports');
    await service.enqueue('job3', {}, {}, 'default');

    const metrics = await service.getQueueMetrics();
    expect(metrics.total).toBe(3);
    expect(metrics.pending).toBe(3);
    expect(metrics.byQueue['webhooks'].pending).toBe(1);
    expect(metrics.byQueue['reports'].pending).toBe(1);
    expect(metrics.byQueue['default'].pending).toBe(1);
  });

  it('should purge dead letter jobs', async () => {
    service.registerWorker('dlq.purge', async () => {
      throw new Error('Dead');
    });

    const j = await service.enqueue('dlq.purge', {}, { attempts: 1 });
    await service.processNextJobs();

    const dlqBefore = await service.getDeadLetterJobs();
    expect(dlqBefore.total).toBe(1);

    const purgeRes = await service.purgeDeadLetterJobs();
    expect(purgeRes.purgedCount).toBe(1);

    const dlqAfter = await service.getDeadLetterJobs();
    expect(dlqAfter.total).toBe(0);
  });
});
