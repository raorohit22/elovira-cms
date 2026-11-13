import { IsString, IsNotEmpty, IsOptional, IsUrl } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateAssetsDto {
  @ApiPropertyOptional({ description: 'URL to light-mode organizational logo', example: 'https://cdn.example.com/logo.svg' })
  @IsOptional()
  @IsUrl({ require_tld: false })
  logoUrl?: string;

  @ApiPropertyOptional({ description: 'URL to dark-mode organizational logo', example: 'https://cdn.example.com/logo-dark.svg' })
  @IsOptional()
  @IsUrl({ require_tld: false })
  logoDarkUrl?: string;

  @ApiPropertyOptional({ description: 'URL to browser tab favicon', example: 'https://cdn.example.com/favicon.ico' })
  @IsOptional()
  @IsUrl({ require_tld: false })
  faviconUrl?: string;

  @ApiProperty({ description: 'Customized application brand title', example: 'Acme Enterprise Portal' })
  @IsString()
  @IsNotEmpty()
  appTitle!: string;

  @ApiPropertyOptional({ description: 'Customer support helpdesk URL', example: 'https://help.acme.com' })
  @IsOptional()
  @IsUrl({ require_tld: false })
  supportUrl?: string;

  @ApiPropertyOptional({ description: 'Footer legal copyright text', example: '© 2026 Acme Corp. All rights reserved.' })
  @IsOptional()
  @IsString()
  copyrightNotice?: string;
}
