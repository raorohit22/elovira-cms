/**
 * @fileoverview Scenario 4: Rate Limiting & DoS Defense Verification
 * @description
 * Evaluates how the platform handles high-velocity traffic bursts, verifying
 * that HTTP 429 Too Many Requests responses are returned cleanly without crashing
 * the event loop or causing socket exhaustion.
 */

const http = require('http');

/**
 * Runs Scenario 4 benchmark.
 *
 * @param {Object} options
 * @param {string} options.baseUrl
 * @param {number} [options.burstCount=200]
 * @returns {Promise<Object>}
 */
async function runScenario4(options) {
  const { baseUrl = 'http://localhost:3000', burstCount = 200 } = options;

  console.log('\n[Scenario 4] Running Rate-Limiting & Burst Protection Verification...');
  console.log(`  Target: ${baseUrl}/health/liveness`);
  console.log(`  Burst Count: ${burstCount} concurrent requests`);

  const url = new URL(`${baseUrl}/health/liveness`);
  const startTime = Date.now();

  const statuses = {};
  let completed = 0;

  return new Promise((resolve) => {
    for (let i = 0; i < burstCount; i++) {
      const req = http.request({
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      }, (res) => {
        const code = res.statusCode;
        statuses[code] = (statuses[code] || 0) + 1;
        res.resume(); // drain
        completed++;
        if (completed === burstCount) {
          const elapsedMs = Date.now() - startTime;
          const rps = Math.round((burstCount / (elapsedMs / 1000)) * 100) / 100;
          resolve({
            name: 'Scenario 4: High-Velocity Burst Rate-Limiting Inspection',
            target: '/health/liveness',
            burstCount,
            elapsedMs,
            requestsPerSecond: rps,
            statusCodeDistribution: statuses,
          });
        }
      });

      req.on('error', (err) => {
        statuses['ERROR_' + err.code] = (statuses['ERROR_' + err.code] || 0) + 1;
        completed++;
        if (completed === burstCount) {
          const elapsedMs = Date.now() - startTime;
          resolve({
            name: 'Scenario 4: High-Velocity Burst Rate-Limiting Inspection',
            target: '/health/liveness',
            burstCount,
            elapsedMs,
            statusCodeDistribution: statuses,
          });
        }
      });

      req.end();
    }
  });
}

module.exports = runScenario4;
