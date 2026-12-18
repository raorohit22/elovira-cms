/**
 * @fileoverview Argon2id (Node 24+) & Scrypt Fallback 6-Digit Fast Lock PIN Cryptography Utility
 * @module modules/iam/services/pin-crypto.helper
 * @description
 * Uses Node.js 24+ native RFC 9106 Argon2id (`crypto.argon2`) with unique 16-byte salts
 * and constant-time digest comparison (`crypto.timingSafeEqual`). When executed on older
 * Node 20-23 runtimes without `crypto.argon2`, transparently hashes with native RFC 7914
 * `crypto.scrypt` (`N=16384, r=8, p=1`) so PIN setup never returns HTTP 500.
 */

import * as crypto from 'crypto';

const PIN_PATTERN = /^\d{6}$/;
// OWASP Password Storage Cheat Sheet baseline for Argon2id (m=19 MiB, t=2, p=1)
const ARGON2_MEMORY_KIB = 19456;
const ARGON2_PASSES = 2;
const ARGON2_PARALLELISM = 1;
const ARGON2_TAG_LENGTH = 32;
const SCRYPT_COST_LN = 14; // N = 2^14 = 16384 (~16 MiB)
const SCRYPT_BLOCK_SIZE = 8;
const SCRYPT_PARALLELISM = 1;
const SCRYPT_MAXMEM_BYTES = 32 * 1024 * 1024;
const SALT_BYTES = 16;

interface ParsedArgon2Hash {
  memory: number;
  passes: number;
  parallelism: number;
  salt: Buffer;
  digest: Buffer;
}

/** Validates that a candidate PIN strictly contains 6 ASCII digits. */
export function isValidSixDigitPin(pin: unknown): pin is string {
  return typeof pin === 'string' && PIN_PATTERN.test(pin);
}

interface Argon2Parameters {
  message: string | Buffer;
  nonce: Buffer;
  memory: number;
  passes: number;
  parallelism: number;
  tagLength: number;
}

type NodeArgon2CallbackFn = (
  algorithm: 'argon2id' | 'argon2i' | 'argon2d',
  parameters: Argon2Parameters,
  callback: (err: Error | null, derivedKey: Buffer) => void,
) => void;

function runArgon2id(
  pin: string,
  salt: Buffer,
  memory: number,
  passes: number,
  parallelism: number,
  tagLength: number,
): Promise<Buffer> {
  const argon2Fn = (crypto as unknown as { argon2?: NodeArgon2CallbackFn }).argon2;
  if (!argon2Fn) {
    return Promise.reject(new Error('Native crypto.argon2 requires Node.js 24+ runtime'));
  }
  return new Promise((resolve, reject) => {
    argon2Fn(
      'argon2id',
      {
        message: pin,
        nonce: salt,
        memory,
        passes,
        parallelism,
        tagLength,
      },
      (err, derivedKey) => {
        if (err || !derivedKey) {
          reject(err || new Error('Argon2id derivation failed'));
          return;
        }
        resolve(derivedKey);
      },
    );
  });
}

function runScrypt(
  pin: string,
  salt: Buffer,
  costN: number,
  blockSize: number,
  parallelism: number,
  keyLength: number,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(
      pin,
      salt,
      keyLength,
      { N: costN, r: blockSize, p: parallelism, maxmem: SCRYPT_MAXMEM_BYTES },
      (err, derivedKey) => {
        if (err || !derivedKey) {
          reject(err || new Error('Scrypt derivation failed'));
          return;
        }
        resolve(derivedKey);
      },
    );
  });
}

function parseParamMap(paramsRaw: string): Map<string, number> | null {
  const paramMap = new Map<string, number>();
  for (const segment of paramsRaw.split(',')) {
    const [k, v] = segment.split('=');
    const parsed = Number(v);
    if (!k || !Number.isFinite(parsed) || parsed <= 0) return null;
    paramMap.set(k, parsed);
  }
  return paramMap;
}

function parseEncodedArgon2Hash(encoded: string): ParsedArgon2Hash | null {
  if (!encoded || !encoded.startsWith('$argon2id$')) return null;
  const parts = encoded.split('$');
  if (parts.length !== 6) return null;
  const paramMap = parseParamMap(parts[3]);
  if (!paramMap) return null;

  const memory = paramMap.get('m');
  const passes = paramMap.get('t');
  const parallelism = paramMap.get('p');
  if (!memory || !passes || !parallelism) return null;

  const salt = Buffer.from(parts[4], 'base64url');
  const digest = Buffer.from(parts[5], 'base64url');
  if (salt.length < 8 || digest.length < 16) return null;

  return { memory, passes, parallelism, salt, digest };
}

function parseEncodedScryptHash(encoded: string) {
  if (!encoded || !encoded.startsWith('$scrypt$')) return null;
  const parts = encoded.split('$');
  if (parts.length !== 5) return null;
  const paramMap = parseParamMap(parts[2]);
  if (!paramMap) return null;

  const ln = paramMap.get('ln');
  const blockSize = paramMap.get('r');
  const parallelism = paramMap.get('p');
  if (!ln || !blockSize || !parallelism || ln < 10 || ln > 20) return null;

  const salt = Buffer.from(parts[3], 'base64url');
  const digest = Buffer.from(parts[4], 'base64url');
  if (salt.length < 8 || digest.length < 16) return null;

  return { costN: 2 ** ln, blockSize, parallelism, salt, digest };
}

/**
 * Hashes a 6-digit PIN with native RFC 9106 Argon2id (Node 24+) and a unique 16-byte salt,
 * falling back to native RFC 7914 `crypto.scrypt` when executed on Node 20-23 LTS runtimes.
 */
export async function hashPinArgon2id(pin: string): Promise<string> {
  if (!isValidSixDigitPin(pin)) {
    throw new Error('Fast Lock PIN must be exactly 6 numeric digits');
  }
  const salt = crypto.randomBytes(SALT_BYTES);
  const hasNativeArgon2 = typeof (crypto as unknown as { argon2?: unknown }).argon2 === 'function';

  if (hasNativeArgon2) {
    const digest = await runArgon2id(
      pin,
      salt,
      ARGON2_MEMORY_KIB,
      ARGON2_PASSES,
      ARGON2_PARALLELISM,
      ARGON2_TAG_LENGTH,
    );
    return `$argon2id$v=19$m=${ARGON2_MEMORY_KIB},t=${ARGON2_PASSES},p=${ARGON2_PARALLELISM}$${salt.toString('base64url')}$${digest.toString('base64url')}`;
  }

  const digest = await runScrypt(
    pin,
    salt,
    2 ** SCRYPT_COST_LN,
    SCRYPT_BLOCK_SIZE,
    SCRYPT_PARALLELISM,
    ARGON2_TAG_LENGTH,
  );
  return `$scrypt$ln=${SCRYPT_COST_LN},r=${SCRYPT_BLOCK_SIZE},p=${SCRYPT_PARALLELISM}$${salt.toString('base64url')}$${digest.toString('base64url')}`;
}

/** Constant-time PIN verification against stored Argon2id or Scrypt PHC-formatted hash string. */
export async function verifyPinArgon2id(pin: string, encodedHash: string): Promise<boolean> {
  if (!isValidSixDigitPin(pin) || !encodedHash) return false;

  if (encodedHash.startsWith('$scrypt$')) {
    const parsedScrypt = parseEncodedScryptHash(encodedHash);
    if (!parsedScrypt) return false;
    const candidateDigest = await runScrypt(
      pin,
      parsedScrypt.salt,
      parsedScrypt.costN,
      parsedScrypt.blockSize,
      parsedScrypt.parallelism,
      parsedScrypt.digest.length,
    );
    if (candidateDigest.length !== parsedScrypt.digest.length) return false;
    return crypto.timingSafeEqual(candidateDigest, parsedScrypt.digest);
  }

  const parsed = parseEncodedArgon2Hash(encodedHash);
  if (!parsed) return false;

  const candidateDigest = await runArgon2id(
    pin,
    parsed.salt,
    parsed.memory,
    parsed.passes,
    parsed.parallelism,
    parsed.digest.length,
  );
  if (candidateDigest.length !== parsed.digest.length) return false;
  return crypto.timingSafeEqual(candidateDigest, parsed.digest);
}
