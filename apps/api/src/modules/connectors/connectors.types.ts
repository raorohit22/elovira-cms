/**
 * @fileoverview Integration Engine, API Gateway & Connectors Types (Module 28)
 * @module modules/connectors/connectors.types
 * @description
 * Defines data structures and authentication strategies for external microservice
 * connectors, third-party API gateways, outbound rate limits, and dispatch audit logs.
 *
 * @enterprise-standard MNC Enterprise Integration & External Connector Architecture
 */

export type ConnectorProtocol = 'http_rest' | 'graphql' | 'webhook' | 'sftp';
export type ConnectorAuthStrategy = 'none' | 'api_key' | 'bearer_token' | 'basic' | 'oauth2';

export interface ConnectorDefinitionRecord {
  id: string;
  name: string;
  protocol: ConnectorProtocol;
  baseUrl: string;
  authStrategy: ConnectorAuthStrategy;
  authConfig?: Record<string, unknown>;
  defaultHeaders?: Record<string, string>;
  rateLimitRps?: number;
  isActive: boolean;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConnectorDispatchLogRecord {
  id: string;
  connectorId: string;
  endpoint: string;
  method: string;
  statusCode: number;
  durationMs: number;
  errorMessage?: string;
  dispatchedAt: Date;
}
