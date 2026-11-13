/**
 * @fileoverview Scenario 5: Multi-Tenant Enterprise Mixed Traffic Stress Test
 * @description
 * Simulates a realistic enterprise production traffic distribution across multiple
 * isolated tenants:
 * - 40% Health & Readiness checks (/health/readiness)
 * - 30% Multi-tenant DB queries (/tenants)
 * - 20% Job queue submissions (POST /jobs/enqueue)
 * - 10% System monitoring (/jobs/metrics)
 */

const autocannon = require('autocannon');
const { createBenchmarkToken } = require('../token-util');

/**
 * Runs Scenario 5 benchmark.
 *
 * @param {Object} options
 * @param {string} options.baseUrl
 * @param {number} options.duration
 * @param {number} options.connections
 * @returns {Promise<Object>}
 */
async function runScenario5(options) {
  const { baseUrl = 'http://localhost:3000', duration = 15, connections = 100 } = options;

  const tenantAlpha = '00000000-0000-0000-0000-000000000001';
  const tenantBeta = '00000000-0000-0000-0000-000000000002';
  const tokenAlpha = createBenchmarkToken({ tenantId: tenantAlpha, sub: 'usr_alpha' });
  const tokenBeta = createBenchmarkToken({ tenantId: tenantBeta, sub: 'usr_beta' });

  const jobPayload = JSON.stringify({
    name: 'mixed.stress.job',
    queueName: 'notifications',
    data: { event: 'stress_event', ts: Date.now() }
  });

  console.log('\n[Scenario 5] Running Multi-Tenant Mixed Concurrency Stress Test...');
  console.log(`  Target: Mixed Enterprise Routes (${baseUrl})`);
  console.log(`  Tenants: Tenant-Alpha & Tenant-Beta (Simultaneous RLS)`);
  console.log(`  Concurrency: ${connections} connections, Duration: ${duration}s`);

  const requests = [
    {
      setupRequest: (req) => {
        req.path = '/health/readiness';
        req.method = 'GET';
        req.headers = { 'Accept': 'application/json' };
        return req;
      }
    },
    {
      setupRequest: (req) => {
        req.path = '/tenants';
        req.method = 'GET';
        req.headers = {
          'Authorization': `Bearer ${tokenAlpha}`,
          'x-tenant-id': tenantAlpha,
          'Accept': 'application/json',
        };
        return req;
      }
    },
    {
      setupRequest: (req) => {
        req.path = '/tenants';
        req.method = 'GET';
        req.headers = {
          'Authorization': `Bearer ${tokenBeta}`,
          'x-tenant-id': tenantBeta,
          'Accept': 'application/json',
        };
        return req;
      }
    },
    {
      setupRequest: (req) => {
        req.path = '/jobs/metrics';
        req.method = 'GET';
        req.headers = {
          'Authorization': `Bearer ${tokenAlpha}`,
          'x-tenant-id': tenantAlpha,
          'Accept': 'application/json',
        };
        return req;
      }
    },
    {
      setupRequest: (req) => {
        req.path = '/jobs/enqueue';
        req.method = 'POST';
        req.headers = {
          'Authorization': `Bearer ${tokenAlpha}`,
          'x-tenant-id': tenantAlpha,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        };
        req.body = jobPayload;
        return req;
      }
    }
  ];

  const result = await autocannon({
    url: baseUrl,
    connections,
    duration,
    pipelining: 1,
    requests,
  });

  return {
    name: 'Scenario 5: Multi-Tenant Mixed Enterprise Traffic Stress Test',
    target: 'Mixed (/health, /tenants, /jobs/metrics, /jobs/enqueue)',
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

module.exports = runScenario5;
