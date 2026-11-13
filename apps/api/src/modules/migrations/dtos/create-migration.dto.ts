import { IsString, IsNotEmpty, IsNumber, Min, IsArray, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class MigrationStepDto {
  @ApiProperty({ description: 'Order of step execution', example: 1 })
  @IsNumber()
  @Min(1)
  stepNumber!: number;

  @ApiProperty({ description: 'Step description', example: 'Backfill customer tier field' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Target entity classification', example: 'Customer' })
  @IsString()
  @IsNotEmpty()
  targetEntity!: string;

  @ApiProperty({ description: 'Action transformation identifier', example: 'backfillCustomerTier' })
  @IsString()
  @IsNotEmpty()
  action!: string;
}

export class CreateMigrationDto {
  @ApiProperty({ description: 'Migration pipeline title', example: 'V2 Customer Schema Upgrade' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Monotonic integer version number', example: 2 })
  @IsNumber()
  @Min(1)
  version!: number;

  @ApiProperty({ description: 'Sequential migration steps', type: [MigrationStepDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MigrationStepDto)
  steps!: MigrationStepDto[];
}
