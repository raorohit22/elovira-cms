/**
 * @fileoverview Scenario 3: High-Throughput Durable Job Ingestion Benchmark (Gate 7)
 * @description
 * Evaluates transactional write throughput to the `queued_jobs` PostgreSQL table
 * under high concurrency, measuring insert latency, index contention, and tenant isolation.
 */

const autocannon = require('autocannon');
const { createBenchmarkToken } = require('../token-util');

/**
 * Runs Scenario 3 benchmark.
 *
 * @param {Object} options
 * @param {string} options.baseUrl
 * @param {number} options.duration
 * @param {number} options.connections
 * @returns {Promise<Object>}
 */
async function runScenario3(options) {
  const { baseUrl = 'http://localhost:3000', duration = 10, connections = 50 } = options;

  const tenantId = '00000000-0000-0000-0000-000000000001';
  const token = createBenchmarkToken({ tenantId });

  const jobPayload = JSON.stringify({
    name: 'benchmark.job.task',
    queueName: 'webhooks',
    priority: 5,
    data: {
      type: 'load_test',
      timestamp: Date.now(),
      attributes: { batch: 'benchmark', sample: 42 }
    }
  });

  console.log('\n[Scenario 3] Running Durable Job Queue Write Throughput Benchmark...');
  console.log(`  Target: POST ${baseUrl}/jobs/enqueue`);
  console.log(`  Queue: webhooks (Durable PostgreSQL Queue)`);
  console.log(`  Concurrency: ${connections} connections, Duration: ${duration}s`);

  const result = await autocannon({
    url: `${baseUrl}/jobs/enqueue`,
    method: 'POST',
    connections,
    duration,
    pipelining: 1,
    headers: {
      'Authorization': `Bearer ${token}`,
      'x-tenant-id': tenantId,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: jobPayload,
  });

  return {
    name: 'Scenario 3: Durable Job Queue Transactional Ingestion (POST)',
    target: 'POST /jobs/enqueue',
    connections,
    duration,
    requests: result.requests,
    latency: result.latency,
    throughput: result.throughput,
    errors: result.errors,
    timeouts: result.timeouts,
    non2xx: result.non2xx,
    statusCodeStats: result.statusCodeStats,
  };
}

module.exports = runScenario3;
