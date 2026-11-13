import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateSettingDto {
  @ApiProperty({ example: 'app.notification.email_enabled' })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({ example: true })
  @IsNotEmpty()
  value: any;

  @ApiProperty({ example: 'Flag to enable or disable automated email dispatch', required: false })
  @IsString()
  @IsOptional()
  description?: string;
}
