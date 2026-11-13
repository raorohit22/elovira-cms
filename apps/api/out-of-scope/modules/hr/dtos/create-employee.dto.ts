import { IsString, IsNotEmpty, IsEmail, IsEnum, IsNumber, Min, IsDateString, IsOptional } from 'class-validator';
import { EmployeeStatus, EmploymentType } from '../hr.types';

export class CreateEmployeeDto {
  @IsString()
  @IsNotEmpty()
  employeeNumber: string;

  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  departmentId: string;

  @IsString()
  @IsNotEmpty()
  designation: string;

  @IsOptional()
  @IsEnum(['ACTIVE', 'PROBATION', 'SUSPENDED', 'TERMINATED'])
  status?: EmployeeStatus;

  @IsEnum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN'])
  employmentType: EmploymentType;

  @IsDateString()
  joiningDate: string;

  @IsNumber()
  @Min(0)
  baseSalary: number;

  @IsOptional()
  @IsString()
  currency?: string;
}
