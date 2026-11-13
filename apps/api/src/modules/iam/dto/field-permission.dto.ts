import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, IsObject, IsString, Max, Min } from 'class-validator';

export class SetFieldPermissionDto {
  @ApiProperty({ example: 'role_hr_officer' })
  @IsString()
  @IsNotEmpty()
  roleId!: string;

  @ApiProperty({ example: 'Employee' })
  @IsString()
  @IsNotEmpty()
  entityType!: string;

  @ApiProperty({ example: 'baseSalary' })
  @IsString()
  @IsNotEmpty()
  fieldName!: string;

  @ApiProperty({ example: 2, minimum: 0, maximum: 9, description: 'Permission level required to read/write this field' })
  @IsInt()
  @Min(0)
  @Max(9)
  permLevel!: number;

  @ApiProperty({ example: true })
  @IsBoolean()
  allowRead!: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  allowWrite!: boolean;
}

export class FilterPayloadDto {
  @ApiProperty({ example: 'Employee' })
  @IsString()
  @IsNotEmpty()
  entityType!: string;

  @ApiProperty({ example: ['role_hr_officer'] })
  @IsNotEmpty()
  roleIds!: string[];

  @ApiProperty({ example: { name: 'Alice', baseSalary: 120000, ssn: '999-00-1111' } })
  @IsObject()
  payload!: Record<string, unknown>;
}
