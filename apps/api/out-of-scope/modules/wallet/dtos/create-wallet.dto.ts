import { IsString, IsNotEmpty, IsIn, IsOptional } from 'class-validator';
import { WalletOwnerType } from '../wallet.types';

export class CreateWalletDto {
  @IsIn(['DRIVER', 'VENDOR', 'CUSTOMER'])
  ownerType: WalletOwnerType;

  @IsString()
  @IsNotEmpty()
  ownerId: string;

  @IsString()
  @IsOptional()
  currency?: string;
}
