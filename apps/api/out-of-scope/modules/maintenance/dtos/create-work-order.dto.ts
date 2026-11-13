import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, IsArray } from 'class-validator';
import { WorkOrderPartItem } from '../maintenance.types';

export class CreateMaintenanceWorkOrderDto {
  @IsString()
  @IsNotEmpty()
  assetId: string;

  @IsOptional()
  @IsString()
  scheduleId?: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  laborCost?: number;

  @IsOptional()
  @IsArray()
  partsUsed?: WorkOrderPartItem[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  odometerReadingKm?: number;
}
