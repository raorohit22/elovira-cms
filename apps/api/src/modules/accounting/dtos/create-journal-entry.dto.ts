import { IsString, IsNotEmpty, IsDateString, IsArray, ValidateNested, IsNumber, Min, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class JournalEntryLineDto {
  @IsString()
  @IsNotEmpty()
  accountId: string;

  @IsNumber()
  @Min(0)
  debitAmount: number;

  @IsNumber()
  @Min(0)
  creditAmount: number;

  @IsString()
  @IsOptional()
  partyType?: string;

  @IsString()
  @IsOptional()
  partyId?: string;

  @IsString()
  @IsOptional()
  userRemark?: string;
}

export class CreateJournalEntryDto {
  @IsString()
  @IsNotEmpty()
  voucherNo: string;

  @IsDateString()
  postingDate: string;

  @IsString()
  @IsNotEmpty()
  fiscalYearId: string;

  @IsString()
  @IsOptional()
  userRemark?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => JournalEntryLineDto)
  lines: JournalEntryLineDto[];
}
