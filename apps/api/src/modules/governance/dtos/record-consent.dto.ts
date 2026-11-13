import { IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RecordConsentDto {
  @ApiProperty({ description: 'Target user identifier', example: 'usr_123' })
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @ApiProperty({ description: 'Data processing purpose category', example: 'marketing_communication' })
  @IsString()
  @IsNotEmpty()
  purpose!: string;

  @ApiProperty({ description: 'Whether consent is granted or withdrawn', example: true })
  @IsBoolean()
  isGranted!: boolean;

  @ApiPropertyOptional({ description: 'Client IP address capturing consent timestamp', example: '192.168.1.1' })
  @IsOptional()
  @IsString()
  ipAddress?: string;
}
