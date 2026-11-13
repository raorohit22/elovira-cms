import { IsString, IsNotEmpty, IsDateString } from 'class-validator';

export class CreateFiscalYearDto {
  @IsString()
  @IsNotEmpty()
  yearName: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;
}
