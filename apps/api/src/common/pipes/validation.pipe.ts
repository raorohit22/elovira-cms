/**
 * @fileoverview Global DTO Validation Pipe Factory
 * @module common/pipes/validation.pipe
 * @description
 * Configures the NestJS `ValidationPipe` with enterprise security parameters:
 * 1. Whitelisting: Automatically strips non-whitelisted payload properties (prevents Mass Assignment attacks).
 * 2. Strict Rejection: Rejects requests containing unrecognized properties (`forbidNonWhitelisted: true`).
 * 3. Implicit Type Transformation: Automatically converts primitive query strings and body params to declared types.
 * 4. Structured Error Formatting: Extracts field-level constraints into clear client error arrays.
 *
 * @enterprise-standard OWASP Top 10 A03:2021-Injection & Mass Assignment Prevention
 */

import {
  ValidationPipe,
  ValidationPipeOptions,
  BadRequestException,
} from '@nestjs/common';

/**
 * Creates and configures an enterprise-grade NestJS ValidationPipe instance.
 *
 * @param options - Optional overrides for custom pipe behavior.
 * @returns Configured ValidationPipe ready for global mounting.
 */
export const createValidationPipe = (options?: ValidationPipeOptions): ValidationPipe => {
  return new ValidationPipe({
    // Automatically strip any parameters that do not have class-validator decorators
    whitelist: true,

    // Throw an HTTP 400 Bad Request error if unwhitelisted properties are present
    forbidNonWhitelisted: true,

    // Automatically transform payloads into instances of their respective DTO classes
    transform: true,
    transformOptions: {
      enableImplicitConversion: true,
    },

    // Format validation errors into structured, user-friendly field-level collections
    exceptionFactory: (errors) => {
      const formattedErrors = errors.map((err) => ({
        field: err.property,
        errors: Object.values(err.constraints || {}),
      }));
      return new BadRequestException({
        message: 'Validation failed',
        details: formattedErrors,
      });
    },
    ...options,
  });
};
