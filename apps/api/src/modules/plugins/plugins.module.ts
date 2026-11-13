/**
 * @fileoverview Module, Package & Plugin Management Module (Module 31)
 * @module modules/plugins/plugins.module
 * @description
 * Bundles modular plugin lifecycle management and extension hook registries.
 */

import { Module } from '@nestjs/common';
import { PluginsService } from './plugins.service';
import { PluginsController } from './plugins.controller';

@Module({
  controllers: [PluginsController],
  providers: [PluginsService],
  exports: [PluginsService],
})
export class PluginsModule {}
