import { IsString, IsNotEmpty, IsIn, IsOptional, IsObject, IsNumber, Min, IsUrl } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ConnectorProtocol, ConnectorAuthStrategy } from '../connectors.types';

export class CreateConnectorDto {
  @ApiProperty({ description: 'Connector display name', example: 'Payment Gateway Partner' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Connection protocol', enum: ['http_rest', 'graphql', 'webhook', 'sftp'], example: 'http_rest' })
  @IsIn(['http_rest', 'graphql', 'webhook', 'sftp'])
  protocol!: ConnectorProtocol;

  @ApiProperty({ description: 'Remote host base URL', example: 'https://api.partner.com/v1' })
  @IsUrl({ require_tld: false })
  baseUrl!: string;

  @ApiProperty({
    description: 'Authentication strategy mechanism',
    enum: ['none', 'api_key', 'bearer_token', 'basic', 'oauth2'],
    example: 'bearer_token',
  })
  @IsIn(['none', 'api_key', 'bearer_token', 'basic', 'oauth2'])
  authStrategy!: ConnectorAuthStrategy;

  @ApiPropertyOptional({ description: 'Encrypted or credential parameters (e.g. token, key, secret)' })
  @IsOptional()
  @IsObject()
  authConfig?: Record<string, unknown>;

  @ApiPropertyOptional({ description: 'Default request headers to inject into each call' })
  @IsOptional()
  @IsObject()
  defaultHeaders?: Record<string, string>;

  @ApiPropertyOptional({ description: 'Maximum requests allowed per second', example: 50, default: 10 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  rateLimitRps?: number;
}
