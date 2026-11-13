import { IsObject, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RenderDocumentDto {
  @ApiProperty({
    description: 'Dynamic key-value context variables for token interpolation',
    example: { number: 'INV-2026-001', customer: 'Acme International' },
  })
  @IsObject()
  @IsNotEmpty()
  context!: Record<string, unknown>;
}
