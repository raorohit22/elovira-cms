/**
 * @fileoverview NestJS Module for User & Organization Saved Table Views / Filter Presets
 * @module modules/preferences/preferences.module
 */

import { Global, Module } from '@nestjs/common';
import { PreferencesController } from './preferences.controller';
import { PreferencesService } from './preferences.service';
import { PreferencesRepository } from './repositories/preferences.repository';

@Global()
@Module({
  controllers: [PreferencesController],
  providers: [PreferencesRepository, PreferencesService],
  exports: [PreferencesService, PreferencesRepository],
})
export class PreferencesModule {}
