import { IsString, IsNotEmpty, IsArray, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateApiKeyDto {
  @ApiProperty({ description: 'Display label for the API key', example: 'CI/CD Deployment Key' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'List of scoped permissions granted to key', example: ['data:read', 'data:write'] })
  @IsArray()
  @IsString({ each: true })
  permissions!: string[];

  @ApiPropertyOptional({ description: 'Expiration date ISO string' })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
