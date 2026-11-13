import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CancelLedgerDocDto {
  @ApiProperty({ example: 'Vendor revised pricing terms', description: 'Regulatory reason for cancelling submitted record' })
  @IsString()
  @IsNotEmpty()
  reason!: string;
}
