import { IsString, IsNotEmpty, IsIn, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DispatchRequestDto {
  @ApiProperty({ description: 'Target endpoint relative path', example: '/charges' })
  @IsString()
  @IsNotEmpty()
  endpoint!: string;

  @ApiProperty({ description: 'HTTP method', enum: ['GET', 'POST', 'PUT', 'DELETE'], example: 'POST' })
  @IsIn(['GET', 'POST', 'PUT', 'DELETE'])
  method!: string;

  @ApiPropertyOptional({ description: 'Arbitrary request body payload' })
  @IsOptional()
  body?: unknown;
}
