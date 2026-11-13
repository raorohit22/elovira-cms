import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsIn, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class OmnichannelDispatchDto {
  @ApiProperty({ example: 'usr_sarah' })
  @IsString()
  @IsNotEmpty()
  recipientUserId!: string;

  @ApiProperty({ example: 'SECURITY_ALERT', enum: ['SECURITY_ALERT', 'BILLING', 'TRANSACTION', 'GENERAL'] })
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

  @ApiProperty({ example: ['PUSH', 'SMS', 'EMAIL', 'IN_APP'], description: 'Prioritized channel cascade' })
  @IsArray()
  channelPriority!: ('EMAIL' | 'SMS' | 'PUSH' | 'IN_APP')[];

  @ApiProperty({ example: { actionUrl: 'https://app.corp/security' }, required: false })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
