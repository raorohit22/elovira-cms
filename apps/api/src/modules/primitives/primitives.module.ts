/**
 * @fileoverview Domain Primitives & Spatial Geospatial Module
 * @module modules/primitives/primitives.module
 */

import { Module } from '@nestjs/common';
import { PrimitivesService } from './primitives.service';
import { PrimitivesController } from './primitives.controller';
import { SpatialService } from './services/spatial.service';
import { SpatialController } from './controllers/spatial.controller';

@Module({
  controllers: [PrimitivesController, SpatialController],
  providers: [PrimitivesService, SpatialService],
  exports: [PrimitivesService, SpatialService],
})
export class PrimitivesModule {}
