import { IsString, IsNotEmpty, IsEnum, IsNumber, Min, IsOptional, IsDateString } from 'class-validator';
import { AssetCategory, DepreciationMethod } from '../maintenance.types';

export class CreateAssetDto {
  @IsString()
  @IsNotEmpty()
  assetCode: string;

  @IsString()
  @IsNotEmpty()
  assetName: string;

  @IsEnum(['VEHICLE', 'EQUIPMENT', 'MACHINERY', 'FACILITY'])
  category: AssetCategory;

  @IsOptional()
  @IsString()
  vehicleId?: string;

  @IsDateString()
  purchaseDate: string;

  @IsNumber()
  @Min(0)
  purchaseCost: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  salvageValue?: number;

  @IsNumber()
  @Min(1)
  usefulLifeMonths: number;

  @IsOptional()
  @IsEnum(['STRAIGHT_LINE', 'DOUBLE_DECLINING'])
  depreciationMethod?: DepreciationMethod;

  @IsOptional()
  @IsNumber()
  @Min(0)
  currentOdometerKm?: number;
}
