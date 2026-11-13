import { IsString, IsNotEmpty } from 'class-validator';

export class RecordPaymentFailureDto {
  @IsString()
  @IsNotEmpty()
  failureReason!: string;
}
