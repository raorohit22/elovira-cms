import { IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';

export class CreateUomDto {
  @IsString()
  @IsNotEmpty()
  uomCode: string;

  @IsString()
  @IsNotEmpty()
  uomName: string;

  @IsBoolean()
  @IsOptional()
  isInteger?: boolean;
}
