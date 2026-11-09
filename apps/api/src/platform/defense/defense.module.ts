import { Global, Module } from '@nestjs/common';
import { RequestContextService } from './request-context.service';
import { RequestContextMiddleware } from './request-context.middleware';
import { TokenAuthMiddleware } from './token-auth.middleware';
import { DefaultDenyAuthGuard } from './default-deny-auth.guard';
import { RbacGuard } from './rbac.guard';
import { ThrottlerGuard } from './throttler.guard';
import { TransformResponseInterceptor } from './transform-response.interceptor';
import { GlobalExceptionFilter } from './global-exception.filter';

@Global()
@Module({
  providers: [
    RequestContextService,
    RequestContextMiddleware,
    TokenAuthMiddleware,
    DefaultDenyAuthGuard,
    RbacGuard,
    ThrottlerGuard,
    TransformResponseInterceptor,
    GlobalExceptionFilter,
  ],
  exports: [
    RequestContextService,
    RequestContextMiddleware,
    TokenAuthMiddleware,
    DefaultDenyAuthGuard,
    RbacGuard,
    ThrottlerGuard,
    TransformResponseInterceptor,
    GlobalExceptionFilter,
  ],
})
export class DefenseModule {}
