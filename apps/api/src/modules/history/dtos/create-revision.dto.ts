import { IsString, IsNotEmpty, IsObject, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRevisionDto {
  @ApiProperty({ description: 'Target entity classification', example: 'Contract' })
  @IsString()
  @IsNotEmpty()
  entityType!: string;

  @ApiProperty({ description: 'Target entity identifier', example: 'ctr_888' })
  @IsString()
  @IsNotEmpty()
  entityId!: string;

  @ApiProperty({ description: 'Full entity serialized state snapshot' })
  @IsObject()
  @IsNotEmpty()
  snapshot!: Record<string, unknown>;

  @ApiPropertyOptional({ description: 'Justification or business rationale for revision change' })
  @IsOptional()
  @IsString()
  changeReason?: string;
}
