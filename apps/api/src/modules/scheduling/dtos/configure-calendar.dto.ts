import { IsString, IsNotEmpty, IsArray, IsNumber, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Data Transfer Object for setting up a tenant operational business calendar.
 */
export class ConfigureCalendarDto {
  @ApiProperty({ description: 'Name of the business calendar', example: 'Standard Corporate Hours' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Operating business days (1=Mon ... 5=Fri)', example: [1, 2, 3, 4, 5] })
  @IsArray()
  @IsNumber({}, { each: true })
  businessDays!: number[];

  @ApiProperty({ description: 'Workday opening time (HH:mm format)', example: '09:00' })
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'startTime must be in HH:mm 24-hour format' })
  startTime!: string;

  @ApiProperty({ description: 'Workday closing time (HH:mm format)', example: '17:00' })
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'endTime must be in HH:mm 24-hour format' })
  endTime!: string;

  @ApiProperty({ description: 'ISO date strings marking public holidays / non-working dates', example: ['2026-12-25', '2026-01-01'] })
  @IsArray()
  @IsString({ each: true })
  holidays!: string[];
}
