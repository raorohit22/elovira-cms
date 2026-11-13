import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsNotEmpty, IsString } from 'class-validator';

export class SetUserPermissionDto {
  @ApiProperty({ example: 'usr_sarah' })
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @ApiProperty({ example: 'department', description: 'Dimension attribute to restrict (e.g. department, territory)' })
  @IsString()
  @IsNotEmpty()
  dimension!: string;

  @ApiProperty({ example: ['Pediatrics', 'Emergency'], description: 'Whitelisted attribute values allowed for this user' })
  @IsArray()
  allowedValues!: string[];

  @ApiProperty({ example: true, description: 'If true, access is denied if target value is outside allowed values' })
  @IsBoolean()
  isStrict!: boolean;
}

export class EvaluateUserPermissionDto {
  @ApiProperty({ example: 'usr_sarah' })
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @ApiProperty({ example: 'department' })
  @IsString()
  @IsNotEmpty()
  dimension!: string;

  @ApiProperty({ example: 'Cardiology' })
  @IsString()
  @IsNotEmpty()
  targetValue!: string;
}
