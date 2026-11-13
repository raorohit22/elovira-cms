import { IsString, IsNotEmpty, IsDateString, IsNumber, IsArray, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class StatementLineInputDto {
  @IsDateString()
  transactionDate: string;

  @IsNumber()
  amount: number;

  @IsString()
  @IsOptional()
  referenceNumber?: string;

  @IsString()
  @IsOptional()
  description?: string;
}

export class ImportBankStatementDto {
  @IsString()
  @IsNotEmpty()
  bankAccountId: string;

  @IsDateString()
  statementDate: string;

  @IsNumber()
  openingBalance: number;

  @IsNumber()
  closingBalance: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StatementLineInputDto)
  lines: StatementLineInputDto[];
}
