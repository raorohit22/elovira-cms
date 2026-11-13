/**
 * @fileoverview Local Disk Physical Storage Adapter
 * @module modules/files/storage-drivers/local-storage.adapter
 * @description
 * Implements persistent file storage on physical disk with directory traversal protection (SEC-005).
 */

import * as fs from 'fs';
import * as path from 'path';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { StorageDriver } from './storage-driver.interface';

export class LocalStorageAdapter implements StorageDriver {
  readonly providerName = 'local';
  private readonly baseDirectory: string;

  constructor(baseDir = './storage/uploads') {
    this.baseDirectory = path.resolve(baseDir);
    if (!fs.existsSync(this.baseDirectory)) {
      fs.mkdirSync(this.baseDirectory, { recursive: true });
    }
  }

  /**
   * Resolves safe physical path and guards against directory traversal attacks.
   */
  private resolveSafePath(key: string): string {
    const sanitizedKey = key.replace(/\\/g, '/');
    const resolved = path.resolve(this.baseDirectory, sanitizedKey);
    if (!resolved.startsWith(this.baseDirectory)) {
      throw new BadRequestException('Directory traversal attempt detected in storage path');
    }
    return resolved;
  }

  async putObject(key: string, data: Buffer, mimeType: string): Promise<string> {
    const fullPath = this.resolveSafePath(key);
    const parentDir = path.dirname(fullPath);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    await fs.promises.writeFile(fullPath, data);
    return fullPath;
  }

  async getObject(key: string): Promise<Buffer> {
    const fullPath = this.resolveSafePath(key);
    if (!fs.existsSync(fullPath)) {
      throw new NotFoundException(`Physical storage file not found at: '${key}'`);
    }
    return fs.promises.readFile(fullPath);
  }

  async deleteObject(key: string): Promise<void> {
    const fullPath = this.resolveSafePath(key);
    if (fs.existsSync(fullPath)) {
      await fs.promises.unlink(fullPath);
    }
  }

  async exists(key: string): Promise<boolean> {
    const fullPath = this.resolveSafePath(key);
    return fs.existsSync(fullPath);
  }
}
