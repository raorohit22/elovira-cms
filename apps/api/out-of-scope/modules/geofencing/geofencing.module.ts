/**
 * @fileoverview Enterprise Geofencing & Spatial Boundaries Module
 * @module modules/geofencing/geofencing.module
 */

import { Module } from '@nestjs/common';
import { GeofencingController } from './geofencing.controller';
import { GeofencingService } from './geofencing.service';
import { SpatialIntersectionService } from './services/spatial-intersection.service';
import { GeofencingRepository } from './repositories/geofencing.repository';
import { DatabaseModule } from '../../infrastructure/database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [GeofencingController],
  providers: [GeofencingService, SpatialIntersectionService, GeofencingRepository],
  exports: [GeofencingService, SpatialIntersectionService, GeofencingRepository],
})
export class GeofencingModule {}
