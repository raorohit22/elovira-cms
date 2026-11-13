import { IsString, IsNotEmpty, IsIn, IsNumber, Min } from 'class-validator';
import { WalletTransactionType } from '../wallet.types';

export class TransactWalletDto {
  @IsIn(['CREDIT', 'DEBIT', 'HOLD', 'RELEASE'])
  transactionType: WalletTransactionType;

  @IsNumber()
  @Min(0.01, { message: 'Transaction amount must be at least $0.01' })
  amount: number;

  @IsString()
  @IsNotEmpty()
  referenceType: string;

  @IsString()
  @IsNotEmpty()
  referenceId: string;

  @IsString()
  @IsNotEmpty()
  idempotencyKey: string;
}
