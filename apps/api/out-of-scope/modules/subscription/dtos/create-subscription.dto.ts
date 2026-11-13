import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, IsObject } from 'class-validator';

export class CreateSubscriptionDto {
  @IsString()
  @IsNotEmpty()
  customerId!: string;

  @IsString()
  @IsNotEmpty()
  planId!: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  quantity?: number;

  @IsString()
  @IsOptional()
  startDate?: string;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, unknown>;
}
