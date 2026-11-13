import { IsString, IsNotEmpty, IsNumber, Min, IsArray, IsOptional } from 'class-validator';
import { SalaryComponentItem } from '../hr.types';

export class CreateSalaryStructureDto {
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @IsNumber()
  @Min(0)
  baseSalary: number;

  @IsOptional()
  @IsArray()
  allowances?: SalaryComponentItem[];

  @IsOptional()
  @IsArray()
  deductions?: SalaryComponentItem[];

  @IsOptional()
  @IsString()
  currency?: string;
}
