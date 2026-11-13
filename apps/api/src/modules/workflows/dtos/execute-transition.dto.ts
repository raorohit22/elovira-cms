import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ExecuteTransitionDto {
  @ApiProperty({ example: 'doc_12345' })
  @IsString()
  @IsNotEmpty()
  recordId: string;

  @ApiProperty({ example: 'Draft' })
  @IsString()
  @IsNotEmpty()
  currentState: string;

  @ApiProperty({ example: 'submit_for_approval' })
  @IsString()
  @IsNotEmpty()
  action: string;

  @ApiProperty({ example: 'Ready for manager review', required: false })
  @IsString()
  @IsOptional()
  comment?: string;
}
