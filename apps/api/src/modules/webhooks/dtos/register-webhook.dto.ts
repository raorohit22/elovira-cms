import { IsArray, IsNotEmpty, IsString, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterWebhookDto {
  @ApiProperty({ example: 'https://api.external-partner.com/webhooks/events' })
  @IsUrl({ require_tld: false })
  @IsNotEmpty()
  url: string;

  @ApiProperty({ example: ['user.registered', 'order.*'] })
  @IsArray()
  @IsString({ each: true })
  events: string[];

  @ApiProperty({ example: 'My Webhook Integration' })
  @IsString()
  @IsNotEmpty()
  description: string;
}
