import { IsString, IsNotEmpty, IsEmail, IsOptional, IsEnum } from 'class-validator';
import { LeadSource } from '../crm.types';

export class CreateLeadDto {
  @IsString()
  @IsNotEmpty()
  leadName: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  company?: string;

  @IsOptional()
  @IsEnum(['WEBSITE', 'REFERRAL', 'CAMPAIGN', 'COLD_CALL', 'PARTNER', 'OTHER'])
  source?: LeadSource;

  @IsOptional()
  @IsString()
  notes?: string;
}
