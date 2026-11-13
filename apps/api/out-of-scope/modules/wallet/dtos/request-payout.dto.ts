import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class RequestPayoutDto {
  @IsNumber()
  @Min(1.0, { message: 'Minimum payout disbursement is $1.00' })
  amount: number;

  @IsString()
  @IsNotEmpty()
  destinationBankCode: string;

  @IsString()
  @IsNotEmpty()
  destinationAccount: string;

  @IsString()
  @IsNotEmpty()
  idempotencyKey: string;
}
