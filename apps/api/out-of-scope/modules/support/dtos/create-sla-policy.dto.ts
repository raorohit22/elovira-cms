import { IsString, IsNotEmpty, IsEnum, IsNumber, Min } from 'class-validator';
import { TicketPriority } from '../support.types';

export class CreateSlaPolicyDto {
  @IsString()
  @IsNotEmpty()
  policyName: string;

  @IsEnum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
  priority: TicketPriority;

  @IsNumber()
  @Min(0.5)
  responseTimeHours: number;

  @IsNumber()
  @Min(1)
  resolutionTimeHours: number;
}
