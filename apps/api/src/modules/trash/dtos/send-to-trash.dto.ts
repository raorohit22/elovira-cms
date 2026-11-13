import { IsString, IsNotEmpty, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendToTrashDto {
  @ApiProperty({ description: 'Entity classification category', example: 'Customer' })
  @IsString()
  @IsNotEmpty()
  entityType!: string;

  @ApiProperty({ description: 'Primary ID of deleted record', example: 'cust_987' })
  @IsString()
  @IsNotEmpty()
  entityId!: string;

  @ApiProperty({ description: 'Display name / label of the entity', example: 'Acme Corporation' })
  @IsString()
  @IsNotEmpty()
  entityName!: string;

  @ApiProperty({ description: 'Full serialized entity snapshot payload' })
  @IsObject()
  @IsNotEmpty()
  payload!: Record<string, unknown>;
}
