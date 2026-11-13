import { IsString, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';

export class CreateFacilityDto {
  @IsString()
  @IsNotEmpty()
  facilityCode: string;

  @IsString()
  @IsNotEmpty()
  facilityName: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsNumber()
  @IsOptional()
  latitude?: number;

  @IsNumber()
  @IsOptional()
  longitude?: number;
}
