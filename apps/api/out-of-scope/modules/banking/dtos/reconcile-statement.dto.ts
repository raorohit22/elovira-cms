import { IsString, IsNotEmpty, IsArray, IsOptional } from 'class-validator';

export class ManualMatchPairDto {
  @IsString()
  @IsNotEmpty()
  statementLineId: string;

  @IsString()
  @IsNotEmpty()
  voucherNo: string;
}

export class ReconcileStatementDto {
  @IsArray()
  @IsOptional()
  manualMatches?: ManualMatchPairDto[];
}
