import { IsString, IsNotEmpty, IsNumber, Min, IsBoolean, IsOptional } from 'class-validator';

export class CreateLeaveTypeDto {
  @IsString()
  @IsNotEmpty()
  leaveTypeName: string;

  @IsNumber()
  @Min(1)
  maxDaysPerYear: number;

  @IsOptional()
  @IsBoolean()
  isUnpaid?: boolean;
}
