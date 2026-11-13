/**
 * @fileoverview Data Transfer Object for Adding Reactions
 * @module modules/collaboration/dtos/add-reaction.dto
 */

import { IsIn, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddReactionDto {
  @ApiProperty({
    example: 'thumbs_up',
    enum: ['thumbs_up', 'heart', 'rocket', 'eyes', 'check', 'fire'],
    description: 'Reaction emoji name',
  })
  @IsIn(['thumbs_up', 'heart', 'rocket', 'eyes', 'check', 'fire'])
  @IsNotEmpty()
  emoji: string;
}
