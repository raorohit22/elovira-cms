import { Test, TestingModule } from '@nestjs/testing';
import { OmnichannelDispatcherService } from './omnichannel-dispatcher.service';

describe('OmnichannelDispatcherService (Fleetbase Delivery Standard)', () => {
  let service: OmnichannelDispatcherService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [OmnichannelDispatcherService],
    }).compile();

    service = module.get<OmnichannelDispatcherService>(OmnichannelDispatcherService);
  });

  it('should dispatch notification across prioritized waterfall', async () => {
    const result = await service.dispatch('tenant_omni', {
      recipientUserId: 'usr_david',
      category: 'SECURITY_ALERT',
      title: 'MFA Requested',
      message: 'Your verification code is 884192',
      channelPriority: ['PUSH', 'SMS', 'EMAIL'],
    });

    expect(result.dispatchId).toBeDefined();
    expect(result.delivered).toBe(true);
    expect(result.finalChannel).toBe('PUSH');
  });
});
