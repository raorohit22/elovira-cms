import { IsBoolean, IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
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

  @ApiPropertyOptional({ description: 'Organization default theme mode', enum: ['light', 'dark', 'system'] })
  @IsOptional()
  @IsIn(['light', 'dark', 'system'])
  defaultThemeMode?: 'light' | 'dark' | 'system';

  @ApiPropertyOptional({
    description: 'Organization default navigation layout',
    enum: ['default', 'mini', 'hidden', 'full-width', 'horizontal'],
  })
  @IsOptional()
  @IsIn(['default', 'mini', 'hidden', 'full-width', 'horizontal'])
  defaultLayoutMode?: 'default' | 'mini' | 'hidden' | 'full-width' | 'horizontal';

  @ApiPropertyOptional({ description: 'Organization default sidebar surface token' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  defaultSidebarColor?: string;

  @ApiPropertyOptional({ description: 'Organization default topbar surface token' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  defaultTopbarColor?: string;

  @ApiPropertyOptional({ description: 'Organization default accent palette token' })
  @IsOptional()
  @IsString()
  @MaxLength(32)
  defaultThemeColor?: string;

  @ApiPropertyOptional({ description: 'Organization default content density', enum: ['comfortable', 'compact', 'ultra-compact'] })
  @IsOptional()
  @IsIn(['comfortable', 'compact', 'ultra-compact'])
  defaultDensity?: 'comfortable' | 'compact' | 'ultra-compact';

  @ApiPropertyOptional({ description: 'Organization default border radius', enum: ['sharp', 'default', 'rounded'] })
  @IsOptional()
  @IsIn(['sharp', 'default', 'rounded'])
  defaultBorderRadius?: 'sharp' | 'default' | 'rounded';

  @ApiPropertyOptional({ description: 'When enabled, enforces org primary/accent palette across users' })
  @IsOptional()
  @IsBoolean()
  enforceOrgPalette?: boolean;
}
