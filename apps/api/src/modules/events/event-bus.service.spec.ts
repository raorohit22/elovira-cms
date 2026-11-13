import { EventBusService } from './event-bus.service';

describe('EventBusService (Decoupled Domain Events)', () => {
  let bus: EventBusService;

  beforeEach(() => {
    bus = new EventBusService();
  });

  it('should invoke exact subscribers and wildcard subscribers', async () => {
    const exactEvents: any[] = [];
    const wildcardEvents: any[] = [];

    bus.subscribe('order.placed', (e) => {
      exactEvents.push(e);
    });

    bus.subscribe('order.*', (e) => {
      wildcardEvents.push(e);
    });

    await bus.publish('order.placed', { orderId: 'ord_1', total: 150 });

    expect(exactEvents.length).toBe(1);
    expect(exactEvents[0].payload.orderId).toBe('ord_1');

    expect(wildcardEvents.length).toBe(1);
    expect(wildcardEvents[0].name).toBe('order.placed');
  });
});
