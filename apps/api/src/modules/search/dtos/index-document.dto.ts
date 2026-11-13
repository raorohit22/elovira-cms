import { IsString, IsNotEmpty, IsOptional, IsArray, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class IndexDocumentDto {
  @ApiProperty({ description: 'Unique document identifier', example: 'doc_123' })
  @IsString()
  @IsNotEmpty()
  id!: string;

  @ApiProperty({ description: 'Entity classification category', example: 'Article' })
  @IsString()
  @IsNotEmpty()
  entityType!: string;

  @ApiProperty({ description: 'Primary document headline or title', example: 'Enterprise Architecture Blueprint' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ description: 'Searchable content body text', example: 'Detailed specifications for microservices and IAM...' })
  @IsString()
  @IsNotEmpty()
  body!: string;

  @ApiPropertyOptional({ description: 'Faceted categorization tags', example: ['architecture', 'security'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ description: 'Arbitrary structured metadata attributes' })
  @IsOptional()
  @IsObject()
  attributes?: Record<string, unknown>;
}
