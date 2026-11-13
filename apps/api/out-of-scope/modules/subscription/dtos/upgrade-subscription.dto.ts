import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class UpgradeSubscriptionDto {
  @IsString()
  @IsNotEmpty()
  newPlanId!: string;

  @IsBoolean()
  @IsOptional()
  prorate: boolean = true;
}
