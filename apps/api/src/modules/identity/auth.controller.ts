/**
 * @fileoverview Authentication HTTP Controller
 * @description Exposes login, token refresh, logout, session query, and tenant switching endpoints.
 */

import {
  Controller,
  Inject,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
  BadRequestException,
  PipeTransform,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { Public } from '../../platform/defense/public.decorator';
import {
  CurrentUser,
  AuthenticatedUserContext,
} from '../../platform/defense/current-user.decorator';
import {
  LoginSchema,
  RefreshTokenSchema,
  SwitchTenantSchema,
  LoginDto,
  RefreshTokenDto,
  SwitchTenantDto,
} from '@elovira/contracts';
import { ZodSchema } from 'zod';

class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodSchema) {}

  transform(value: unknown) {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      const issues = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ');
      throw new BadRequestException(`Validation error: ${issues}`);
    }
    return result.data;
  }
}

@ApiTags('Authentication & Identity')
@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate user credentials and issue tokens' })
  @ApiResponse({ status: 200, description: 'Authentication successful' })
  @UsePipes(new ZodValidationPipe(LoginSchema))
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Renew access token using refresh token' })
  @ApiResponse({ status: 200, description: 'Token renewed successfully' })
  @UsePipes(new ZodValidationPipe(RefreshTokenSchema))
  async refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke active refresh token session' })
  async logout(@CurrentUser('id') userId: string, @Body('refreshToken') refreshToken?: string) {
    await this.authService.logout(userId, refreshToken);
    return { message: 'Logged out successfully.' };
  }

  @Get('me')
  @ApiOperation({ summary: 'Get current authenticated user profile and memberships' })
  async getMe(@CurrentUser() user: AuthenticatedUserContext) {
    return this.authService.getMe(user.id, user.tenantId);
  }

  @Post('switch-tenant')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Switch active clinic tenant context' })
  @UsePipes(new ZodValidationPipe(SwitchTenantSchema))
  async switchTenant(@CurrentUser('id') userId: string, @Body() dto: SwitchTenantDto) {
    return this.authService.switchTenant(userId, dto);
  }
}
