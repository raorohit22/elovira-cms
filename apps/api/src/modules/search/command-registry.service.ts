/**
 * @fileoverview RBAC-Enforced Command Registry & Audited Execution Engine
 * @module modules/search/command-registry.service
 */

import * as crypto from 'crypto';
import { ForbiddenException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import type {
  CommandCatalogResponse,
  CommandDefinition,
  ExecuteCommandResponse,
} from '@elovira/contracts';
import { RequestContext } from '../../common/context/request-context';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { hasAnyPermission } from '../../common/utils/permission-matcher';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { ENTERPRISE_COMMAND_CATALOG } from './command-registry.catalog';
import type { ExecuteCommandDto } from './dtos/command-center.dto';
import { CommandPreferencesRepository } from './repositories/command-preferences.repository';

@Injectable()
export class CommandRegistryService {
  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly prefsRepo?: CommandPreferencesRepository,
  ) {}

  private isAuthorized(user: AuthenticatedUser, command: CommandDefinition): boolean {
    const perms = new Set(user.permissions || []);
    const denied = new Set(user.deniedPermissions || []);
    const effective = user.isSuperAdmin || perms.has('*') ? new Set([...perms, '*']) : perms;
    if (command.requiredPermissions.length === 0) return true;
    return hasAnyPermission(effective, command.requiredPermissions, denied);
  }

  getAuthorizedCommands(user: AuthenticatedUser): CommandCatalogResponse {
    return {
      commands: ENTERPRISE_COMMAND_CATALOG.filter((cmd) => this.isAuthorized(user, cmd)),
    };
  }

  async executeCommand(
    user: AuthenticatedUser,
    dto: ExecuteCommandDto,
  ): Promise<ExecuteCommandResponse> {
    const command = ENTERPRISE_COMMAND_CATALOG.find((c) => c.id === dto.commandId);
    if (!command) {
      throw new NotFoundException(`Command '${dto.commandId}' not found`);
    }
    if (!this.isAuthorized(user, command)) {
      throw new ForbiddenException('You do not have permission to execute this command');
    }
    if (command.requiresConfirmation && !dto.confirmed) {
      return {
        executed: false,
        commandId: command.id,
        message: command.confirmationText || 'Confirmation required before executing this command.',
      };
    }

    const tenantId = user.tenantId || RequestContext.getTenantId() || 'system';
    const auditId = await this.auditCommand(tenantId, user.id, command, dto.context);

    if (this.prefsRepo) {
      await this.prefsRepo.recordCommandExecution(tenantId, user.id, {
        commandId: command.id,
        title: command.title,
        group: command.group,
        actionKey: command.actionKey,
        path: command.path,
        executedAt: new Date().toISOString(),
      });
    }

    return {
      executed: true,
      commandId: command.id,
      message: `Executed: ${command.title}`,
      redirectPath: command.path,
      auditId,
    };
  }

  private async auditCommand(
    tenantId: string,
    actorId: string,
    command: CommandDefinition,
    context?: Record<string, string>,
  ): Promise<string | undefined> {
    if (!this.dbService?.getPool?.()) return undefined;
    try {
      const id = `audit_${crypto.randomBytes(8).toString('hex')}`;
      await this.dbService.query(
        `INSERT INTO audit_logs (
           id, action, actor_id, actor_type, resource_type, resource_id, changes, tenant_id, created_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, NOW())`,
        [
          id,
          'COMMAND_PALETTE_EXECUTED',
          actorId,
          'USER',
          'command',
          command.id,
          JSON.stringify({ actionKey: command.actionKey, title: command.title, context: context || {} }),
          tenantId,
        ],
        tenantId,
      );
      return id;
    } catch {
      return undefined;
    }
  }
}
