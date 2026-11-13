import { IsArray, IsNotEmpty, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ProcessChunkDto {
  @ApiProperty({
    description: 'Array of row data objects in the current chunk batch',
    example: [{ name: 'Acme Corp', email: 'billing@acme.com' }],
  })
  @IsArray()
  @IsNotEmpty()
  @IsObject({ each: true })
  rows!: Record<string, unknown>[];
}
