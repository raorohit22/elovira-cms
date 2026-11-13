import { IsString, IsNotEmpty, IsIn, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IpRuleAction } from '../security-ops.types';

export class CreateIpRuleDto {
  @ApiProperty({ description: 'Target IPv4 or IPv6 address or CIDR range', example: '198.51.100.25' })
  @IsString()
  @IsNotEmpty()
  ipAddress!: string;

  @ApiProperty({ description: 'Rule policy decision', enum: ['block', 'allow'], example: 'block' })
  @IsIn(['block', 'allow'])
  action!: IpRuleAction;

  @ApiProperty({ description: 'Security incident justification or threat rationale', example: 'Repeated failed login probe' })
  @IsString()
  @IsNotEmpty()
  reason!: string;

  @ApiPropertyOptional({ description: 'Optional automated expiration timestamp for temporary block' })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
