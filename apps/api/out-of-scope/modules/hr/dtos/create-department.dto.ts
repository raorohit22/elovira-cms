import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateDepartmentDto {
  @IsString()
  @IsNotEmpty()
  departmentName: string;

  @IsOptional()
  @IsString()
  parentDepartmentId?: string;
}
