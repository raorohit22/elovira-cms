import { Global, Module } from '@nestjs/common';
import { EventBusService } from './event-bus.service';

/**
 * Global Events Module providing decoupled event-driven infrastructure.
 * Exported globally so any domain service can publish or subscribe to domain events.
 */
@Global()
@Module({
  providers: [EventBusService],
  exports: [EventBusService],
})
export class EventsModule {}
