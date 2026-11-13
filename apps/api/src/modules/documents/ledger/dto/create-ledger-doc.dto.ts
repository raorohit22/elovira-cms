import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsString } from 'class-validator';

export class CreateLedgerDocDto {
  @ApiProperty({ example: 'PurchaseOrder', description: 'Domain entity name for the submittable record' })
  @IsString()
  @IsNotEmpty()
  entityType!: string;

  @ApiProperty({ example: { total: 15000, vendorId: 'vnd_01' }, description: 'Payload payload data' })
  @IsObject()
  payload!: Record<string, unknown>;
}
