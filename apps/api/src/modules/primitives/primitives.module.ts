/**
 * @fileoverview Domain Primitives & Spatial Geospatial Module
 * @module modules/primitives/primitives.module
 */

import { Module } from '@nestjs/common';
import { PrimitivesService } from './primitives.service';
import { PrimitivesController } from './primitives.controller';
import { SpatialService } from './services/spatial.service';
import { SpatialController } from './controllers/spatial.controller';
import { SpatialGeofenceRepository } from './spatial-geofence.repository';

@Module({
  controllers: [PrimitivesController, SpatialController],
  providers: [PrimitivesService, SpatialService, SpatialGeofenceRepository],
  exports: [PrimitivesService, SpatialService, SpatialGeofenceRepository],
})
export class PrimitivesModule {}
