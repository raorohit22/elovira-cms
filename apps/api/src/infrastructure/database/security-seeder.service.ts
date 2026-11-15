/**
 * @fileoverview Security, IP Whitelist/Blacklist & GDPR Deletion Requests Seeder
 * @module infrastructure/database/security-seeder.service
 * @description
 * Seeds baseline security operations and data governance records:
 * - Active IP ban rules (malicious scanners, brute-force bots, rate-limit offenders)
 * - GDPR / CCPA Subject Access Requests (account deletion / erasure requests)
 *
 * @enterprise-standard Clean Architecture / Database Seeder Standard
 */

import { Injectable, Logger } from '@nestjs/common';
import { PoolClient } from 'pg';

@Injectable()
export class SecuritySeederService {
  private readonly logger = new Logger(SecuritySeederService.name);

  /**
   * Seeds IP blocklist rules and GDPR account deletion requests for the specified tenant.
   *
   * @param client - Active PostgreSQL transaction client.
   * @param tenantId - Scoped tenant identifier (defaults to 'system').
   */
  async seedSecurityData(client: PoolClient, tenantId = 'system'): Promise<void> {
    this.logger.log(`[SecuritySeeder] Seeding security rules and deletion requests for tenant '${tenantId}'...`);

    // 1. Seed Banned IP Addresses (ip_rules)
    await client.query(`
      INSERT INTO ip_rules (id, ip_address, action, reason, expires_at, tenant_id, created_at)
      VALUES
        ('ip_rule_001', '198.51.100.42', 'block', 'Repeated automated brute-force SSH & API login attempts', NULL, $1, NOW() - INTERVAL '12 days'),
        ('ip_rule_002', '203.0.113.195', 'block', 'Suspected SQL injection and directory traversal scanner', NULL, $1, NOW() - INTERVAL '8 days'),
        ('ip_rule_003', '192.0.2.77', 'block', 'Rate limit DDoS threshold exceeded (>120 req/sec)', NULL, $1, NOW() - INTERVAL '4 days'),
        ('ip_rule_004', '198.51.100.89', 'block', 'Known malicious proxy / Tor exit node credential stuffing', NULL, $1, NOW() - INTERVAL '1 day')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 2. Seed GDPR Account Deletion Requests (subject_access_requests)
    await client.query(`
      INSERT INTO subject_access_requests (id, user_id, request_type, status, notes, tenant_id, created_at)
      VALUES
        ('sar_del_001', 'usr_doctor_smith', 'erasure_request', 'pending', 'Physician requested account deactivation after clinic tenure completed', $1, NOW() - INTERVAL '6 days'),
        ('sar_del_002', 'usr_nurse_sarah', 'erasure_request', 'processing', 'GDPR Article 17 right-to-be-forgotten personal records erasure', $1, NOW() - INTERVAL '3 days'),
        ('sar_del_003', 'usr_receptionist_john', 'erasure_request', 'completed', 'Voluntary account retirement upon department reassignment', $1, NOW() - INTERVAL '14 days')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    this.logger.log(`[SecuritySeeder] Successfully seeded IP rules and deletion requests.`);
  }
}
