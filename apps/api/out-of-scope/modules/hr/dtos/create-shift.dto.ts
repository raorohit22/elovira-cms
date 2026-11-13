import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class CreateShiftDto {
  @IsString()
  @IsNotEmpty()
  shiftName: string;

  @IsString()
  @IsNotEmpty()
  startTime: string; // "09:00"

  @IsString()
  @IsNotEmpty()
  endTime: string;   // "17:00"

  @IsNumber()
  @Min(0)
  gracePeriodMinutes: number;
}
