import { Module } from '@nestjs/common';
import { WmsService } from './wms.service';
import { WmsController } from './wms.controller';
import { CatalogModule } from '../catalog/catalog.module';

@Module({
  imports: [CatalogModule],
  controllers: [WmsController],
  providers: [WmsService],
  exports: [WmsService],
})
export class WmsModule {}
