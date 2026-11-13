import { IsString, IsNotEmpty, IsOptional, IsArray, IsObject, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterPluginDto {
  @ApiProperty({ description: 'Plugin package name', example: 'analytics-telemetry-pack' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Semantic version tag', example: '1.0.0' })
  @IsString()
  @Matches(/^\d+\.\d+\.\d+$/, { message: 'version must adhere to semver X.Y.Z format' })
  version!: string;

  @ApiPropertyOptional({ description: 'Plugin capability description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Package author / vendor organization', example: 'Acme DevTools' })
  @IsOptional()
  @IsString()
  author?: string;

  @ApiPropertyOptional({ description: 'Dependencies manifest map' })
  @IsOptional()
  @IsObject()
  dependencies?: Record<string, string>;

  @ApiPropertyOptional({ description: 'Lifecycle extension hooks subscribed to', example: ['onOrderCompleted', 'beforeUserCreated'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  extensionHooks?: string[];
}
