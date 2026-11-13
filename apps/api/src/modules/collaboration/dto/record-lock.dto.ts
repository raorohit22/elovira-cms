import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class AcquireLockDto {
  @ApiProperty({ example: 'Invoice' })
  @IsString()
  @IsNotEmpty()
  entityType!: string;

  @ApiProperty({ example: 'inv_101' })
  @IsString()
  @IsNotEmpty()
  recordId!: string;

  @ApiProperty({ example: 60, minimum: 10, maximum: 300, description: 'Lock duration in seconds' })
  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(300)
  ttlSeconds?: number;
}

export class ReleaseLockDto {
  @ApiProperty({ example: 'Invoice' })
  @IsString()
  @IsNotEmpty()
  entityType!: string;

  @ApiProperty({ example: 'inv_101' })
  @IsString()
  @IsNotEmpty()
  recordId!: string;
}
