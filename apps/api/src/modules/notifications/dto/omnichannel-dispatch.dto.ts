import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export type DispatchChannelType = 'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH' | 'IN_APP';

export class OmnichannelDispatchDto {
  @ApiProperty({ example: 'usr_sarah' })
  @IsString()
  @IsNotEmpty()
  recipientUserId!: string;

  @ApiProperty({ required: false, example: 'patient@clinic.dev' })
  @IsOptional()
  @IsString()
  recipientEmail?: string;

  @ApiProperty({ required: false, example: '+15551234567' })
  @IsOptional()
  @IsString()
  recipientPhone?: string;

  @ApiProperty({ example: 'SECURITY_ALERT' })
  @IsString()
  @IsNotEmpty()
  category!: string;

  @ApiProperty({ example: 'Unrecognized Device Login', description: 'Subject or title' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ example: 'A login from an unrecognized device was detected from IP 203.0.113.19.' })
  @IsString()
  @IsNotEmpty()
  message!: string;

  @ApiProperty({ example: ['PUSH', 'SMS', 'WHATSAPP', 'EMAIL', 'IN_APP'], description: 'Prioritized channel cascade' })
  @IsArray()
  channelPriority!: DispatchChannelType[];

  @ApiProperty({ example: { actionUrl: 'https://app.corp/security' }, required: false })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
