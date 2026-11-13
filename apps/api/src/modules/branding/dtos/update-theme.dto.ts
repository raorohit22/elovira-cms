import { IsString, IsNotEmpty, IsOptional, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const HEX_COLOR_REGEX = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

export class UpdateThemeDto {
  @ApiProperty({ description: 'Primary brand hex color', example: '#2563eb' })
  @IsString()
  @Matches(HEX_COLOR_REGEX, { message: 'primaryColor must be a valid hex color code' })
  primaryColor!: string;

  @ApiProperty({ description: 'Secondary UI hex color', example: '#475569' })
  @IsString()
  @Matches(HEX_COLOR_REGEX, { message: 'secondaryColor must be a valid hex color code' })
  secondaryColor!: string;

  @ApiPropertyOptional({ description: 'Accent accent hex color', example: '#f59e0b' })
  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR_REGEX, { message: 'accentColor must be a valid hex color code' })
  accentColor?: string;

  @ApiPropertyOptional({ description: 'Canvas background hex color', example: '#ffffff' })
  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR_REGEX, { message: 'backgroundColor must be a valid hex color code' })
  backgroundColor?: string;

  @ApiPropertyOptional({ description: 'Primary typography hex color', example: '#0f172a' })
  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR_REGEX, { message: 'textColor must be a valid hex color code' })
  textColor?: string;

  @ApiPropertyOptional({ description: 'Component border radius token', example: '0.5rem' })
  @IsOptional()
  @IsString()
  borderRadius?: string;

  @ApiPropertyOptional({ description: 'CSS font family stack', example: 'Inter, sans-serif' })
  @IsOptional()
  @IsString()
  fontFamily?: string;

  @ApiPropertyOptional({ description: 'Optional sandboxed custom CSS stylesheet overrides' })
  @IsOptional()
  @IsString()
  customCss?: string;
}
