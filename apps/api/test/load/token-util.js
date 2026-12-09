/**
 * @fileoverview Load Testing JWT Cryptographic Token Generator
 * @description
 * Generates signed, standard-compliant JSON Web Tokens (HS256) matching the
 * enterprise backend's cryptographic signature expectations and tenant context.
 */

const crypto = require('crypto');

const DEFAULT_SECRET = process.env.JWT_SECRET;
if (!DEFAULT_SECRET) {
  throw new Error('JWT_SECRET environment variable must be set before generating load-test tokens.');
}

/**
 * Creates an authorized JWT session token for load testing.
 *
 * @param {Object} [options={}]
 * @param {string} [options.sub='usr_bench_admin'] - User identifier
 * @param {string} [options.email='admin@bench.local'] - User corporate email
 * @param {string} [options.tenantId='00000000-0000-0000-0000-000000000001'] - Tenant organization ID
 * @param {string[]} [options.roles=['role_superadmin']] - Assigned role identifiers
 * @param {string[]} [options.permissions=['*']] - Permissions collection
 * @param {boolean} [options.isSuperAdmin=true] - Superadmin authorization flag
 * @param {number} [options.ttlSeconds=86400] - Token expiration duration in seconds
 * @returns {string} Signed compact JWT (header.payload.signature)
 */
function createBenchmarkToken(options = {}) {
  const {
    sub = 'usr_bench_admin',
    email = 'admin@bench.local',
    tenantId = '00000000-0000-0000-0000-000000000001',
    roles = ['role_superadmin'],
    permissions = ['*'],
    isSuperAdmin = true,
    ttlSeconds = 86400,
  } = options;

  const now = Math.floor(Date.now() / 1000);
  const jti = 'jti_bench_' + crypto.randomBytes(8).toString('hex');

  const payload = {
    sub,
    email,
    tenantId,
    roles,
    permissions,
    isSuperAdmin,
    jti,
    iat: now,
    exp: now + ttlSeconds,
  };

  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', DEFAULT_SECRET)
    .update(header + '.' + body)
    .digest('base64url');

  return header + '.' + body + '.' + signature;
}

module.exports = {
  createBenchmarkToken,
  DEFAULT_SECRET,
};
