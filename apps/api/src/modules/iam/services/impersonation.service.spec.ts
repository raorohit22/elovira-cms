import { Test, TestingModule } from '@nestjs/testing';
import { ImpersonationService } from './impersonation.service';

describe('ImpersonationService (Privileged Delegation Standard)', () => {
  let service: ImpersonationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ImpersonationService],
    }).compile();

    service = module.get<ImpersonationService>(ImpersonationService);
  });

  it('should initiate short-lived impersonation session and validate token', async () => {
    const session = await service.startImpersonation(
      'tenant_imp',
      'usr_superadmin',
      'usr_target',
      'Support ticket investigation',
    );

    expect(session.sessionId).toBeDefined();
    expect(session.isActive).toBe(true);
    expect(session.delegationToken).toBeDefined();

    const validated = await service.validateDelegation('tenant_imp', session.delegationToken);
    expect(validated).not.toBeNull();
    expect(validated?.targetUserId).toBe('usr_target');

    // Terminate session
    await service.terminateImpersonation('tenant_imp', session.sessionId);
    const afterTermination = await service.validateDelegation('tenant_imp', session.delegationToken);
    expect(afterTermination).toBeNull();
  });
});
