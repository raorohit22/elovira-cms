import { IsString, IsNotEmpty, IsOptional, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const HEX_COLOR_REGEX = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

export class CreateTagDto {
  @ApiProperty({ description: 'Tag label keyword', example: 'urgent' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ description: 'UI badge hex color token', example: '#ef4444' })
  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR_REGEX, { message: 'color must be a valid hex code' })
  color?: string;

  @ApiPropertyOptional({ description: 'Constrain tag availability to specific entity type', example: 'Ticket' })
  @IsOptional()
  @IsString()
  entityType?: string;
}
