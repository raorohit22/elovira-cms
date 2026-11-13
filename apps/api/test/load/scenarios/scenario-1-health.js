/**
 * @fileoverview Scenario 1: Baseline Micro-Benchmark (Stateless Liveness & Readiness)
 * @description
 * Evaluates core HTTP throughput, Node.js event-loop overhead, Terminus health routing,
 * and Redis/PostgreSQL ping checks without query payload overhead.
 */

const autocannon = require('autocannon');

/**
 * Runs Scenario 1 benchmark.
 *
 * @param {Object} options
 * @param {string} options.baseUrl
 * @param {number} options.duration
 * @param {number} options.connections
 * @returns {Promise<Object>}
 */
async function runScenario1(options) {
  const { baseUrl = 'http://localhost:3000', duration = 10, connections = 50 } = options;

  console.log('\n[Scenario 1] Running Baseline Liveness & Readiness Benchmark...');
  console.log(`  Target: ${baseUrl}/health/readiness`);
  console.log(`  Concurrency: ${connections} connections, Duration: ${duration}s`);

  const result = await autocannon({
    url: `${baseUrl}/health/readiness`,
    connections,
    duration,
    pipelining: 1,
    headers: {
      'Accept': 'application/json',
    },
  });

  return {
    name: 'Scenario 1: Baseline Health & Infrastructure Readiness',
    target: '/health/readiness',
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

module.exports = runScenario1;
