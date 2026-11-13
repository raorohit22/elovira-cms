/**
 * @fileoverview Password Hashing and Verification Service
 * @module modules/iam/services/password.service
 * @description
 * High-entropy cryptographic hashing service using bcrypt with a work factor of 12 rounds.
 * Protects against offline dictionary and rainbow-table attacks.
 *
 * @enterprise-standard OWASP Password Storage Guidelines (Work Factor >= 10)
 */

import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class PasswordService {
  /**
   * Salt cost factor: 12 rounds (~250-300ms hashing time on modern CPUs).
   */
  private readonly saltRounds = 12;

  /**
   * Generates a salted bcrypt password hash.
   *
   * @param password - Plaintext password input.
   * @returns Salter hash string.
   */
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.saltRounds);
  }

  /**
   * Verifies a candidate password against an existing salted bcrypt hash.
   *
   * @param password - Plaintext candidate password.
   * @param hash - Stored bcrypt hash.
   * @returns True if password matches hash.
   */
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}
