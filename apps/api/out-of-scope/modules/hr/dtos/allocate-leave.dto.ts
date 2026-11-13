import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class AllocateLeaveDto {
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @IsString()
  @IsNotEmpty()
  leaveTypeId: string;

  @IsNumber()
  year: number;

  @IsNumber()
  @Min(1)
  totalDays: number;
}
