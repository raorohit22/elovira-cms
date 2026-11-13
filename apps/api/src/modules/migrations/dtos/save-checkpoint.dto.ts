import { IsString, IsNotEmpty, IsNumber, Min, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SaveCheckpointDto {
  @ApiProperty({ description: 'External integration source name', example: 'salesforce-crm' })
  @IsString()
  @IsNotEmpty()
  remoteSource!: string;

  @ApiProperty({ description: 'Total records synchronized in this pass', example: 1200 })
  @IsNumber()
  @Min(0)
  recordsSynced!: number;

  @ApiPropertyOptional({ description: 'Opaque pagination cursor token from external API' })
  @IsOptional()
  @IsString()
  cursor?: string;
}
