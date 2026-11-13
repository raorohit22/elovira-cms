import { IsString, IsOptional } from 'class-validator';

export class ProcessBillingRunDto {
  @IsString()
  @IsOptional()
  asOfDate?: string;
}
