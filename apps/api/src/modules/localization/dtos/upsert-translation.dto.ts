import { IsString, IsNotEmpty, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpsertTranslationDto {
  @ApiProperty({ description: 'Namespace category', example: 'common' })
  @IsString()
  @IsNotEmpty()
  namespace!: string;

  @ApiProperty({ description: 'Translation translation key identifier', example: 'greetings.welcome' })
  @IsString()
  @IsNotEmpty()
  key!: string;

  @ApiProperty({
    description: 'Map of locale codes to translated text strings',
    example: { 'en-US': 'Welcome, {name}!', 'es-ES': '¡Bienvenido, {name}!', 'ar-SA': 'مرحبا {name}!' },
  })
  @IsObject()
  values!: Record<string, string>;
}
