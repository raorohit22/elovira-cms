import { IsString, IsNotEmpty, IsEnum, IsOptional, IsDateString } from 'class-validator';
import { AttendanceStatus } from '../hr.types';

export class RecordAttendanceDto {
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @IsString()
  @IsNotEmpty()
  attendanceDate: string; // YYYY-MM-DD

  @IsEnum(['PRESENT', 'ABSENT', 'HALF_DAY', 'ON_LEAVE'])
  status: AttendanceStatus;

  @IsOptional()
  @IsDateString()
  inTime?: string;

  @IsOptional()
  @IsDateString()
  outTime?: string;

  @IsOptional()
  @IsString()
  shiftId?: string;
}
