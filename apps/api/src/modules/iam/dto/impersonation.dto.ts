import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class StartImpersonationDto {
  @ApiProperty({ example: 'usr_john_doe', description: 'Target user ID to impersonate' })
  @IsString()
  @IsNotEmpty()
  targetUserId!: string;

  @ApiProperty({ example: 'Reproducing billing ticket #8841', description: 'Mandatory compliance reason for audit trail' })
  @IsString()
  @IsNotEmpty()
  reason!: string;
}

export class TerminateImpersonationDto {
  @ApiProperty({ example: 'imp_sess_93fa8211' })
  @IsString()
  @IsNotEmpty()
  impersonationSessionId!: string;
}
