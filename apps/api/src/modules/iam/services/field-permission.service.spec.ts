import { Test, TestingModule } from '@nestjs/testing';
import { FieldPermissionService } from './field-permission.service';
import { ForbiddenException } from '@nestjs/common';

describe('FieldPermissionService (Frappe PermLevels 0-9 Standard)', () => {
  let service: FieldPermissionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FieldPermissionService],
    }).compile();

    service = module.get<FieldPermissionService>(FieldPermissionService);
  });

  it('should mask/redact sensitive fields when caller lacks required role perm level', async () => {
    // baseSalary requires HR_ADMIN role (PermLevel 2)
    await service.setRule('tenant_fp', 'role_hr', 'Employee', 'baseSalary', 2, true, true);

    const fullRecord = { name: 'John Doe', department: 'Engineering', baseSalary: 125000 };

    // Standard employee viewing record
    const sanitizedEmployee = await service.filterReadPayload('tenant_fp', ['role_employee'], 'Employee', fullRecord);
    expect(sanitizedEmployee.name).toBe('John Doe');
    expect(sanitizedEmployee.baseSalary).toBeUndefined();

    // HR Admin viewing record
    const sanitizedHr = await service.filterReadPayload('tenant_fp', ['role_hr'], 'Employee', fullRecord);
    expect(sanitizedHr.name).toBe('John Doe');
    expect(sanitizedHr.baseSalary).toBe(125000);
  });

  it('should block unauthorized writes to protected fields', async () => {
    await service.setRule('tenant_fp', 'role_cfo', 'Account', 'creditLimit', 3, true, true);

    // Standard clerk modifying creditLimit
    await expect(
      service.validateWritePayload('tenant_fp', ['role_clerk'], 'Account', { creditLimit: 900000 }),
    ).rejects.toThrow(ForbiddenException);

    // CFO modifying creditLimit
    await expect(
      service.validateWritePayload('tenant_fp', ['role_cfo'], 'Account', { creditLimit: 900000 }),
    ).resolves.toBeUndefined();
  });
});
