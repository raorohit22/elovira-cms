import { ApiProperty } from '@nestjs/swagger';
import { IsObject } from 'class-validator';

export class AmendLedgerDocDto {
  @ApiProperty({ example: { total: 14200, notes: 'Discount applied' }, description: 'Amended payload data' })
  @IsObject()
  updatedPayload!: Record<string, unknown>;
}
