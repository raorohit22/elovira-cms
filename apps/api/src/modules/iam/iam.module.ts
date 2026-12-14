import { Module, Global } from '@nestjs/common';
import { IamService } from './iam.service';
import { IamController } from './iam.controller';
import { IamRepository } from './repositories/iam.repository';
import { IamSessionService } from './services/iam-session.service';
import { PasswordService } from './services/password.service';
import { TokenService } from './services/token.service';
import { PolicyEngineService } from './services/policy-engine.service';
import { ApiKeyService } from './services/api-key.service';
import { FieldPermissionService } from './services/field-permission.service';
import { FieldPermissionController } from './controllers/field-permission.controller';
import { UserPermissionService } from './services/user-permission.service';
import { UserPermissionController } from './controllers/user-permission.controller';
import { ImpersonationService } from './services/impersonation.service';
import { ImpersonationController } from './controllers/impersonation.controller';
import { UserManagementService } from './services/user-management.service';
import { AuthorizationEngineService } from './services/authorization-engine.service';
import { DynamicRoleService } from './services/dynamic-role.service';
import { AccessGovernanceService } from './services/access-governance.service';
import { BreakGlassService } from './services/break-glass.service';
import { EnterpriseIamController } from './controllers/enterprise-iam.controller';
import { BreakGlassController } from './controllers/break-glass.controller';

@Global()
@Module({
  controllers: [
    IamController,
    FieldPermissionController,
    UserPermissionController,
    ImpersonationController,
    EnterpriseIamController,
    BreakGlassController,
  ],
  providers: [
    IamRepository,
    IamSessionService,
    IamService,
    PasswordService,
    TokenService,
    PolicyEngineService,
    ApiKeyService,
    FieldPermissionService,
    UserPermissionService,
    ImpersonationService,
    UserManagementService,
    AuthorizationEngineService,
    DynamicRoleService,
    AccessGovernanceService,
    BreakGlassService,
  ],
  exports: [
    IamRepository,
    IamSessionService,
    IamService,
    PasswordService,
    TokenService,
    PolicyEngineService,
    ApiKeyService,
    FieldPermissionService,
    UserPermissionService,
    ImpersonationService,
    UserManagementService,
    AuthorizationEngineService,
    DynamicRoleService,
    AccessGovernanceService,
    BreakGlassService,
  ],
})
export class IamModule {}
