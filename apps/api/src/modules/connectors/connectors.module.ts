/**
 * @fileoverview Integration Engine, API Gateway & Connectors Module (Module 28)
 * @module modules/connectors/connectors.module
 * @description
 * Bundles external integration connector registries and dispatch routers.
 */

import { Module } from '@nestjs/common';
import { ConnectorsService } from './connectors.service';
import { ConnectorsController } from './connectors.controller';

@Module({
  controllers: [ConnectorsController],
  providers: [ConnectorsService],
  exports: [ConnectorsService],
})
export class ConnectorsModule {}
