import { IsString, IsNotEmpty, IsIn, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SarType } from '../governance.types';

export class CreateSarDto {
  @ApiProperty({ description: 'Data subject user identifier', example: 'usr_123' })
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @ApiProperty({
    description: 'Subject Access Request category (export or erasure/right-to-be-forgotten)',
    enum: ['export_data', 'erasure_request'],
    example: 'export_data',
  })
  @IsIn(['export_data', 'erasure_request'])
  requestType!: SarType;

  @ApiPropertyOptional({ description: 'Additional compliance or legal context notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}
