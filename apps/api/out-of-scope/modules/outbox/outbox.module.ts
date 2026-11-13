import { Module, forwardRef } from '@nestjs/common';
import { OutboxService } from './outbox.service';
import { OutboxController } from './outbox.controller';
import { CrossModuleOrchestratorService } from './cross-module-orchestrator.service';
import { EventsModule } from '../events/events.module';
import { SalesModule } from '../sales/sales.module';
import { WmsModule } from '../wms/wms.module';
import { InventoryModule } from '../inventory/inventory.module';
import { WalletModule } from '../wallet/wallet.module';
import { AccountingModule } from '../accounting/accounting.module';

@Module({
  imports: [
    EventsModule,
    forwardRef(() => SalesModule),
    forwardRef(() => WmsModule),
    forwardRef(() => InventoryModule),
    forwardRef(() => WalletModule),
    forwardRef(() => AccountingModule),
  ],
  controllers: [OutboxController],
  providers: [OutboxService, CrossModuleOrchestratorService],
  exports: [OutboxService, CrossModuleOrchestratorService],
})
export class OutboxModule {}
