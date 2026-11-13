import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class CreateWorkstationDto {
  @IsString()
  @IsNotEmpty()
  workstationName: string;

  @IsNumber()
  @Min(0)
  hourRate: number;

  @IsNumber()
  @Min(1)
  capacity: number;
}
