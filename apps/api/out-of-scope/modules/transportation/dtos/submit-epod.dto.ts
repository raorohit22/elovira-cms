import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class SubmitEpodDto {
  @IsString()
  @IsNotEmpty()
  recipientName: string;

  @IsString()
  @IsNotEmpty()
  signatureUrl: string;

  @IsString()
  @IsOptional()
  photoUrl?: string;

  @IsNumber()
  deviceLatitude: number;

  @IsNumber()
  deviceLongitude: number;
}
