import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
import { LoggingModule } from './platform/logging/logging.module';
import { DatabaseModule } from './platform/database/database.module';
import { RedisModule } from './platform/redis/redis.module';
import { DefenseModule } from './platform/defense/defense.module';
import { HealthModule } from './platform/health/health.module';
import { AuthModule } from './modules/identity/auth.module';

import { RequestContextMiddleware } from './platform/defense/request-context.middleware';
import { TokenAuthMiddleware } from './platform/defense/token-auth.middleware';
import { DefaultDenyAuthGuard } from './platform/defense/default-deny-auth.guard';
import { RbacGuard } from './platform/defense/rbac.guard';
import { ThrottlerGuard } from './platform/defense/throttler.guard';
import { TransformResponseInterceptor } from './platform/defense/transform-response.interceptor';
import { GlobalExceptionFilter } from './platform/defense/global-exception.filter';

@Module({
  imports: [LoggingModule, DatabaseModule, RedisModule, DefenseModule, HealthModule, AuthModule],
  providers: [
    {
      provide: APP_GUARD,
      useClass: DefaultDenyAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RbacGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformResponseInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestContextMiddleware, TokenAuthMiddleware).forRoutes('*');
  }
}
