import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class EvaluateDeviceLoginDto {
  @ApiProperty({ example: 'usr_sarah' })
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @ApiProperty({ example: 'fp_chrome_win11_88a91b' })
  @IsString()
  @IsNotEmpty()
  deviceFingerprint!: string;

  @ApiProperty({ example: '198.51.100.42' })
  @IsString()
  @IsNotEmpty()
  ipAddress!: string;

  @ApiProperty({ example: 40.7128, description: 'Latitude of login location' })
  @IsNumber()
  latitude!: number;

  @ApiProperty({ example: -74.006, description: 'Longitude of login location' })
  @IsNumber()
  longitude!: number;

  @ApiProperty({ example: 'Mozilla/5.0 Windows NT 10.0', required: false })
  @IsOptional()
  @IsString()
  userAgent?: string;
}
