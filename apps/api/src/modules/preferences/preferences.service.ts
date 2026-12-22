/**
 * @fileoverview Business Logic & Authorization Enforcement for Saved Table Views & Filter Presets
 * @module modules/preferences/preferences.service
 */

import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { SavedTableView, SavedViewScope } from '@elovira/contracts';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { hasAnyPermission } from '../../common/utils/permission-matcher';
import type { CreateSavedViewDto, ListSavedViewsQueryDto, UpdateSavedViewDto } from './dtos/saved-view.dto';
import { PreferencesRepository } from './repositories/preferences.repository';

@Injectable()
export class PreferencesService {
  constructor(private readonly repository: PreferencesRepository) {}

  private canManageOrgViews(user: AuthenticatedUser): boolean {
    if (user.isSuperAdmin) return true;
    return hasAnyPermission(user.permissions || [], ['settings:write', 'branding:write', 'settings:*']);
  }

  private assertScopeWriteAuthorized(user: AuthenticatedUser, scope: SavedViewScope): void {
    if (scope === 'organization' && !this.canManageOrgViews(user)) {
      throw new ForbiddenException(
        'Organization-shared views require settings:write or branding:write permissions',
      );
    }
  }

  private assertRecordWriteAuthorized(user: AuthenticatedUser, view: SavedTableView): void {
    if (view.scope === 'organization') {
      this.assertScopeWriteAuthorized(user, 'organization');
      return;
    }
    if (view.userId !== user.id) {
      throw new ForbiddenException('You can only modify your own personal saved views');
    }
  }

  async listViews(user: AuthenticatedUser, query: ListSavedViewsQueryDto): Promise<SavedTableView[]> {
    const tenantId = user.tenantId || 'system';
    const moduleKey = query.moduleKey?.trim() || undefined;
    return this.repository.listAccessibleViews(tenantId, user.id, moduleKey, query.kind);
  }

  async createOrReplaceView(user: AuthenticatedUser, dto: CreateSavedViewDto): Promise<SavedTableView> {
    const scope: SavedViewScope = dto.scope === 'organization' ? 'organization' : 'personal';
    this.assertScopeWriteAuthorized(user, scope);

    return this.repository.upsertView({
      tenantId: user.tenantId || 'system',
      userId: user.id,
      moduleKey: dto.moduleKey.trim(),
      kind: dto.kind === 'filter' ? 'filter' : 'table',
      scope,
      name: dto.name.trim(),
      state: dto.state,
      isDefault: Boolean(dto.isDefault),
    });
  }

  async updateView(
    user: AuthenticatedUser,
    id: string,
    dto: UpdateSavedViewDto,
  ): Promise<SavedTableView> {
    const tenantId = user.tenantId || 'system';
    const existing = await this.repository.findById(tenantId, id);
    if (!existing) {
      throw new NotFoundException(`Saved view '${id}' not found`);
    }
    this.assertRecordWriteAuthorized(user, existing);
    if (dto.scope) {
      this.assertScopeWriteAuthorized(user, dto.scope);
    }
    return this.repository.updateView(tenantId, existing, dto);
  }

  async deleteView(user: AuthenticatedUser, id: string): Promise<{ deleted: true; id: string }> {
    const tenantId = user.tenantId || 'system';
    const existing = await this.repository.findById(tenantId, id);
    if (!existing) {
      throw new NotFoundException(`Saved view '${id}' not found`);
    }
    this.assertRecordWriteAuthorized(user, existing);
    await this.repository.deleteView(tenantId, id);
    return { deleted: true, id };
  }
}
