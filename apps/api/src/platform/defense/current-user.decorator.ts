import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface AuthenticatedUserContext {
  id: string;
  email: string;
  tenantId: string;
  roles: string[];
  permissions: string[];
}

export const CurrentUser = createParamDecorator(
  (data: keyof AuthenticatedUserContext | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as AuthenticatedUserContext | undefined;
    return data && user ? user[data] : user;
  },
);
