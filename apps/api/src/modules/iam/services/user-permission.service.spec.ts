import { Test, TestingModule } from '@nestjs/testing';
import { UserPermissionService } from './user-permission.service';
import { ForbiddenException } from '@nestjs/common';

describe('UserPermissionService (Contextual User Match Standard)', () => {
  let service: UserPermissionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UserPermissionService],
    }).compile();

    service = module.get<UserPermissionService>(UserPermissionService);
  });

  it('should enforce department-level row access restrictions', async () => {
    await service.setPermission('tenant_up', 'usr_pediatrician', 'department', ['Pediatrics', 'ICU']);

    // Allowed department
    const allowed = await service.evaluateAccess('tenant_up', 'usr_pediatrician', 'department', 'Pediatrics');
    expect(allowed).toBe(true);

    // Restricted department in strict mode throws ForbiddenException
    await expect(
      service.evaluateAccess('tenant_up', 'usr_pediatrician', 'department', 'Cardiology'),
    ).rejects.toThrow(ForbiddenException);
  });
});
