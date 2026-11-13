import { IsString, IsNotEmpty, IsNumber, Min, IsArray, ValidateNested, IsOptional, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class BOMItemDto {
  @IsString()
  @IsNotEmpty()
  itemId: string;

  @IsNumber()
  @Min(0.0001)
  qtyPerUnit: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  scrapPercentage?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  costRate?: number;
}

export class CreateBomDto {
  @IsString()
  @IsNotEmpty()
  bomNumber: string;

  @IsString()
  @IsNotEmpty()
  itemId: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  quantity?: number;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BOMItemDto)
  items: BOMItemDto[];
}
