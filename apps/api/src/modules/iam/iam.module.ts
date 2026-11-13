import { Module, Global } from '@nestjs/common';
import { IamService } from './iam.service';
import { IamController } from './iam.controller';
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

@Global()
@Module({
  controllers: [
    IamController,
    FieldPermissionController,
    UserPermissionController,
    ImpersonationController,
  ],
  providers: [
    IamService,
    PasswordService,
    TokenService,
    PolicyEngineService,
    ApiKeyService,
    FieldPermissionService,
    UserPermissionService,
    ImpersonationService,
  ],
  exports: [
    IamService,
    PasswordService,
    TokenService,
    PolicyEngineService,
    ApiKeyService,
    FieldPermissionService,
    UserPermissionService,
    ImpersonationService,
  ],
})
export class IamModule {}
