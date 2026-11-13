import { IsString, IsNotEmpty, IsEnum } from 'class-validator';
import { PaymentMethod } from '../storefront.types';

export class CheckoutCartDto {
  @IsString()
  @IsNotEmpty()
  customerId: string;

  @IsString()
  @IsNotEmpty()
  deliveryAddress: string;

  @IsEnum(['CASH_ON_DELIVERY', 'WALLET', 'CREDIT_CARD'])
  paymentMethod: PaymentMethod;
}
