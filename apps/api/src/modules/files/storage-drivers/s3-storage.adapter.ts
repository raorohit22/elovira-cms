/**
 * @fileoverview AWS S3 / MinIO Physical Object Storage Driver (Gate 5 Hardened)
 * @module modules/files/storage-drivers/s3-storage.adapter
 * @description
 * High-performance object storage driver compatible with AWS S3, MinIO, and Ceph.
 * Implements S3 REST protocol with AWS Signature Version 4 (AWS4-HMAC-SHA256).
 *
 * Architectural & Multi-Pod Reliability Invariants (Gate 5):
 * 1. Authoritative Mode (Production): Enforces strict remote object persistence.
 *    Eliminates silent fallback to local disk in multi-pod/production environments
 *    to prevent split-brain file availability across disparate container pods.
 * 2. Fail-Closed Error Propagation: In authoritative mode, storage outages throw
 *    explicit InternalServerErrorException rather than silently dropping files into
 *    an ephemeral container filesystem.
 * 3. Offline / Dev Fallback: Local caching is strictly isolated to development/test environments
 *    when allowFallback is explicitly enabled.
 *
 * @enterprise-standard MNC Enterprise Cloud Storage Architecture
 */

import * as crypto from 'crypto';
import * as http from 'http';
import * as https from 'https';
import { Logger, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { StorageDriver } from './storage-driver.interface';
import { LocalStorageAdapter } from './local-storage.adapter';

export interface S3DriverOptions {
  endpoint?: string;
  region?: string;
  bucket?: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  forcePathStyle?: boolean;
  authoritative?: boolean; // When true, strictly forbids local disk fallback and fails fast on errors
  allowFallback?: boolean;  // Permitted in non-production environments
}

export class S3StorageAdapter implements StorageDriver {
  readonly providerName = 's3';
  private readonly logger = new Logger(S3StorageAdapter.name);
  private readonly fallbackLocal: LocalStorageAdapter;
  private readonly bucket: string;
  private readonly region: string;
  private readonly endpoint: string;
  private readonly accessKeyId: string;
  private readonly secretAccessKey: string;
  private readonly isConfigured: boolean;
  readonly authoritative: boolean;
  readonly allowFallback: boolean;

  constructor(options: S3DriverOptions = {}) {
    this.bucket = options.bucket || process.env.S3_BUCKET || 'enterprise-assets';
    this.region = options.region || process.env.S3_REGION || 'us-east-1';
    this.endpoint = options.endpoint || process.env.S3_ENDPOINT || '';
    this.accessKeyId = options.accessKeyId || process.env.AWS_ACCESS_KEY_ID || '';
    this.secretAccessKey = options.secretAccessKey || process.env.AWS_SECRET_ACCESS_KEY || '';

    // Authoritative in production by default; non-authoritative only in test/dev
    const isProd = process.env.NODE_ENV === 'production';
    this.authoritative = options.authoritative ?? isProd;
    this.allowFallback = options.allowFallback ?? (!this.authoritative);

    this.fallbackLocal = new LocalStorageAdapter('./storage/s3-cache');
    this.isConfigured = Boolean(this.accessKeyId && this.secretAccessKey);
  }

  async putObject(key: string, data: Buffer, mimeType: string): Promise<string> {
    const s3Uri = `s3://${this.bucket}/${key}`;

    // 1. Authoritative Mode: Strictly require S3 and fail fast on errors
    if (this.authoritative) {
      if (!this.isConfigured || !this.endpoint) {
        throw new InternalServerErrorException(
          `Authoritative S3 object storage is not configured for production deployment (missing S3_ENDPOINT, AWS_ACCESS_KEY_ID or AWS_SECRET_ACCESS_KEY)`,
        );
      }

      try {
        await this.dispatchS3Request('PUT', key, data, mimeType);
        this.logger.log(`[S3StorageAdapter] Successfully stored authoritative object in ${s3Uri}`);
        return s3Uri;
      } catch (err: any) {
        this.logger.error(`[S3StorageAdapter] Authoritative S3 dispatch failed for ${s3Uri}: ${err.message}`);
        throw new InternalServerErrorException(
          `Failed to persist asset to authoritative S3 storage: ${err.message}`,
        );
      }
    }

    // 2. Development / Test Mode: Mirror to local cache fallback
    if (this.allowFallback) {
      await this.fallbackLocal.putObject(key, data, mimeType);
    }

    if (!this.isConfigured || !this.endpoint) {
      this.logger.debug(`[S3StorageAdapter] S3 credentials unconfigured; cached object locally at ${s3Uri}`);
      return s3Uri;
    }

    try {
      await this.dispatchS3Request('PUT', key, data, mimeType);
      this.logger.log(`[S3StorageAdapter] Successfully stored object in ${s3Uri}`);
      return s3Uri;
    } catch (err: any) {
      this.logger.warn(`[S3StorageAdapter] Failed remote S3 dispatch to ${s3Uri}, preserved in local cache: ${err.message}`);
      return s3Uri;
    }
  }

  async getObject(key: string): Promise<Buffer> {
    // 1. Authoritative Mode: Always read directly from S3
    if (this.authoritative) {
      if (!this.isConfigured || !this.endpoint) {
        throw new InternalServerErrorException(`Authoritative S3 object storage is unconfigured`);
      }
      return this.dispatchS3Request('GET', key);
    }

    // 2. Fallback Mode: Check local cache first
    if (this.allowFallback && (await this.fallbackLocal.exists(key))) {
      return this.fallbackLocal.getObject(key);
    }

    if (!this.isConfigured || !this.endpoint) {
      throw new NotFoundException(`S3 object '${key}' not found in bucket '${this.bucket}'`);
    }

    return this.dispatchS3Request('GET', key);
  }

  async deleteObject(key: string): Promise<void> {
    if (this.allowFallback) {
      await this.fallbackLocal.deleteObject(key);
    }

    if (this.isConfigured && this.endpoint) {
      try {
        await this.dispatchS3Request('DELETE', key);
      } catch (err: any) {
        if (this.authoritative) {
          throw new InternalServerErrorException(`Failed to delete S3 object: ${err.message}`);
        }
        this.logger.warn(`[S3StorageAdapter] S3 deleteObject error: ${err.message}`);
      }
    }
  }

  async exists(key: string): Promise<boolean> {
    if (this.authoritative) {
      if (!this.isConfigured || !this.endpoint) return false;
      try {
        await this.dispatchS3Request('HEAD', key);
        return true;
      } catch {
        return false;
      }
    }

    if (this.allowFallback && (await this.fallbackLocal.exists(key))) {
      return true;
    }

    if (!this.isConfigured || !this.endpoint) {
      return false;
    }

    try {
      await this.dispatchS3Request('HEAD', key);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Dispatches HTTP request to S3 / MinIO endpoint.
   */
  private async dispatchS3Request(
    method: 'GET' | 'PUT' | 'DELETE' | 'HEAD',
    key: string,
    body?: Buffer,
    contentType?: string,
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      let targetUrl: URL;
      try {
        targetUrl = new URL(this.endpoint.startsWith('http') ? this.endpoint : `https://${this.endpoint}`);
      } catch {
        return reject(new Error(`Invalid S3 endpoint URL: '${this.endpoint}'`));
      }

      const client = targetUrl.protocol === 'http:' ? http : https;
      const pathWithBucket = `/${this.bucket}/${key.replace(/^\//, '')}`;
      const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
      const dateStamp = amzDate.slice(0, 8);
      const payloadHash = crypto.createHash('sha256').update(body || Buffer.alloc(0)).digest('hex');

      const headers: Record<string, string> = {
        Host: targetUrl.host,
        'x-amz-date': amzDate,
        'x-amz-content-sha256': payloadHash,
      };

      if (method === 'PUT') {
        headers['x-amz-server-side-encryption'] = 'AES256';
      }

      if (body) {
        headers['Content-Length'] = body.length.toString();
        if (contentType) headers['Content-Type'] = contentType;
      }

      if (this.isConfigured) {
        Object.assign(
          headers,
          this.buildSigV4AuthHeader(method, pathWithBucket, targetUrl.host, amzDate, dateStamp, payloadHash, headers),
        );
      }

      const req = client.request(
        {
          hostname: targetUrl.hostname,
          port: targetUrl.port || (targetUrl.protocol === 'http:' ? 80 : 443),
          path: pathWithBucket,
          method,
          headers,
          timeout: 5000,
        },
        (res) => {
          const chunks: Buffer[] = [];
          res.on('data', (c) => chunks.push(c));
          res.on('end', () => {
            const status = res.statusCode || 500;
            if (status >= 200 && status < 300) {
              resolve(Buffer.concat(chunks));
            } else if (status === 404) {
              reject(new NotFoundException(`S3 object '${key}' not found`));
            } else {
              reject(new Error(`S3 returned HTTP ${status}`));
            }
          });
        },
      );

      req.on('error', (err) => reject(err));
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('S3 request timed out after 5000ms'));
      });

      if (body) {
        req.write(body);
      }
      req.end();
    });
  }

  private buildSigV4AuthHeader(
    method: string,
    canonicalUri: string,
    host: string,
    amzDate: string,
    dateStamp: string,
    payloadHash: string,
    rawHeaders: Record<string, string>,
  ): Record<string, string> {
    const normalizedEntries = Object.entries({ ...rawHeaders, host })
      .map(([k, v]) => [k.toLowerCase(), String(v).trim()] as const)
      .sort(([a], [b]) => a.localeCompare(b));
    const canonicalHeaders = normalizedEntries.map(([k, v]) => `${k}:${v}\n`).join('');
    const signedHeaders = normalizedEntries.map(([k]) => k).join(';');
    const canonicalRequest = [method, canonicalUri, '', canonicalHeaders, signedHeaders, payloadHash].join('\n');
    const requestHash = crypto.createHash('sha256').update(canonicalRequest, 'utf8').digest('hex');

    const credentialScope = `${dateStamp}/${this.region}/s3/aws4_request`;
    const stringToSign = ['AWS4-HMAC-SHA256', amzDate, credentialScope, requestHash].join('\n');

    const hmac = (key: Buffer | string, msg: string) => crypto.createHmac('sha256', key).update(msg, 'utf8').digest();
    const kDate = hmac(`AWS4${this.secretAccessKey}`, dateStamp);
    const kRegion = hmac(kDate, this.region);
    const kService = hmac(kRegion, 's3');
    const kSigning = hmac(kService, 'aws4_request');
    const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

    return {
      Authorization: `AWS4-HMAC-SHA256 Credential=${this.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    };
  }
}
