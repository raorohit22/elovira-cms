import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, IsIn } from 'class-validator';
import { BillingInterval } from '../subscription.types';

export class CreateSubscriptionPlanDto {
  @IsString()
  @IsNotEmpty()
  planCode!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsIn(['DAILY', 'WEEKLY', 'MONTHLY', 'ANNUAL'])
  @IsOptional()
  billingInterval?: BillingInterval;

  @IsNumber()
  @Min(1)
  @IsOptional()
  intervalCount?: number;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsNumber()
  @Min(0)
  amount!: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  trialPeriodDays?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  gracePeriodDays?: number;
}
