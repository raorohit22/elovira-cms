import { Module, forwardRef } from '@nestjs/common';
import { SubcontractingService } from './subcontracting.service';
import { SubcontractingController } from './subcontracting.controller';
import { InventoryModule } from '../inventory/inventory.module';
import { OutboxModule } from '../outbox/outbox.module';

@Module({
  imports: [
    forwardRef(() => InventoryModule),
    forwardRef(() => OutboxModule),
  ],
  controllers: [SubcontractingController],
  providers: [SubcontractingService],
  exports: [SubcontractingService],
})
export class SubcontractingModule {}
