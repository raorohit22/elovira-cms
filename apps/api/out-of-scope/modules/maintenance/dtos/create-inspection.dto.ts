import { IsString, IsNotEmpty, IsNumber, Min, IsArray } from 'class-validator';
import { InspectionCheckItem } from '../maintenance.types';

export class CreateInspectionDto {
  @IsString()
  @IsNotEmpty()
  assetId: string;

  @IsString()
  @IsNotEmpty()
  inspectorId: string;

  @IsNumber()
  @Min(0)
  odometerKm: number;

  @IsArray()
  checklist: InspectionCheckItem[];
}
