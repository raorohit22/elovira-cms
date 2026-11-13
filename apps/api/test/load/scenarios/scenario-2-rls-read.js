/**
 * @fileoverview Scenario 2: Multi-Tenant PostgreSQL RLS Query Benchmark
 * @description
 * Stresses the database connection pool (pg.Pool) and Row-Level Security policy evaluation
 * (current_setting('app.current_tenant_id')) under concurrent tenant requests.
 */

const autocannon = require('autocannon');
const { createBenchmarkToken } = require('../token-util');

/**
 * Runs Scenario 2 benchmark.
 *
 * @param {Object} options
 * @param {string} options.baseUrl
 * @param {number} options.duration
 * @param {number} options.connections
 * @returns {Promise<Object>}
 */
async function runScenario2(options) {
  const { baseUrl = 'http://localhost:3000', duration = 10, connections = 50 } = options;

  const tenantId = '00000000-0000-0000-0000-000000000001';
  const token = createBenchmarkToken({ tenantId });

  console.log('\n[Scenario 2] Running Multi-Tenant Database RLS Read Benchmark...');
  console.log(`  Target: ${baseUrl}/tenants`);
  console.log(`  Tenant Context: ${tenantId}`);
  console.log(`  Concurrency: ${connections} connections, Duration: ${duration}s`);

  const result = await autocannon({
    url: `${baseUrl}/tenants`,
    connections,
    duration,
    pipelining: 1,
    headers: {
      'Authorization': `Bearer ${token}`,
      'x-tenant-id': tenantId,
      'Accept': 'application/json',
    },
  });

  return {
    name: 'Scenario 2: Multi-Tenant PostgreSQL RLS Read Concurrency',
    target: '/tenants',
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

module.exports = runScenario2;
