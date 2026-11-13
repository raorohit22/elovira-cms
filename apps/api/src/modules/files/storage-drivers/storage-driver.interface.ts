/**
 * @fileoverview Storage Driver Interface
 * @module modules/files/storage-drivers/storage-driver.interface
 * @description
 * Pluggable physical storage driver abstraction supporting local file system,
 * AWS S3, MinIO, and Cloud Object Stores.
 */

export interface StorageDriver {
  /**
   * Driver identifier (e.g. 'local', 's3', 'minio').
   */
  readonly providerName: string;

  /**
   * Writes binary payload to persistent storage.
   *
   * @param key - Storage path / object key.
   * @param data - File binary buffer.
   * @param mimeType - File content type.
   * @returns Persisted storage path or URI.
   */
  putObject(key: string, data: Buffer, mimeType: string): Promise<string>;

  /**
   * Reads binary payload from storage.
   *
   * @param key - Storage path / object key.
   * @returns Buffer content.
   */
  getObject(key: string): Promise<Buffer>;

  /**
   * Removes an object from storage.
   *
   * @param key - Storage path / object key.
   */
  deleteObject(key: string): Promise<void>;

  /**
   * Checks whether an object exists.
   *
   * @param key - Storage path / object key.
   */
  exists(key: string): Promise<boolean>;
}
