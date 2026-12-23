/**
 * @fileoverview Authorization & Execution Context Builder for Global Search
 * @module modules/search/global-search-context.helper
 */

import { ForbiddenException } from '@nestjs/common';
import { RequestContext } from '../../common/context/request-context';
import { AuthenticatedUser } from '../../common/types/auth.types';
import { hasAnyPermission } from '../../common/utils/permission-matcher';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { GlobalSearchQueryDto } from './dtos/global-search-query.dto';
import {
  parseGlobalSearchQuery,
  resolveEntityTypeRestrictions,
  resolveSearchDateBounds,
} from './global-search-query.parser';
import type { SearchExecutionContext } from './global-search.types';

const STAFF_CAPABILITY_PERMS = [
  'clinic:patients:read',
  'clinic:appointments:read',
  'clinic:doctor-portal:read',
  'clinic:queue:read',
  'clinic:encounters:read',
  'clinic:lab:read',
  'clinic:radiology:read',
  'clinic:pharmacy:read',
  'clinic:invoices:read',
  'clinic:finance:read',
  'clinic:staff:read',
  'clinic:branches:read',
  'clinic:dashboard:read',
  'users:read',
  'iam:roles:read',
  'audit:read',
] as const;

export function buildLightweightSearchContext(
  tenantId: string,
  user: AuthenticatedUser,
  hasPgTrgm: boolean,
): SearchExecutionContext {
  const userPermissions = new Set(user.permissions || []);
  const deniedPermissions = new Set(user.deniedPermissions || []);
  const isSuperAdmin = Boolean(user.isSuperAdmin || userPermissions.has('*'));
  const allowedBranches =
    Array.isArray(user.allowedBranches) && user.allowedBranches.length > 0
      ? user.allowedBranches
      : ['*'];
  const isPatientOnly = Boolean(
    user.patientId &&
      !isSuperAdmin &&
      !hasAnyPermission(userPermissions, STAFF_CAPABILITY_PERMS, deniedPermissions),
  );

  return {
    tenantId,
    user,
    userPermissions,
    deniedPermissions,
    isSuperAdmin,
    isPatientOnly,
    hasPgTrgm,
    allowedBranches,
    category: 'all',
    statuses: [],
    dateBounds: {},
    datePreset: 'all',
    fuzzy: true,
    limitPerEntity: 6,
    parsed: { rawQuery: '', freeQuery: '', freeTerms: [], operators: {} },
  };
}

export async function buildFullSearchContext(
  dbService: DatabaseService | undefined,
  tenantId: string,
  user: AuthenticatedUser,
  query: GlobalSearchQueryDto,
  parsed: ReturnType<typeof parseGlobalSearchQuery>,
  hasPgTrgm: boolean,
): Promise<SearchExecutionContext> {
  const base = buildLightweightSearchContext(tenantId, user, hasPgTrgm);
  const requestedBranch = query.branchId?.trim() || RequestContext.getBranchId() || user.branchId;

  if (
    requestedBranch &&
    !base.isSuperAdmin &&
    !base.allowedBranches.includes('*') &&
    !base.allowedBranches.includes(requestedBranch)
  ) {
    throw new ForbiddenException(
      'Access denied: requested branch filter exceeds your authorized clinic branches',
    );
  }

  const combinedStatuses = [...(query.statuses || [])];
  if (parsed.operators.status) combinedStatuses.push(parsed.operators.status);

  let linkedPractitionerId: string | undefined;
  const needsDoctorLookup =
    !base.isSuperAdmin &&
    !hasAnyPermission(base.userPermissions, ['clinic:appointments:read', 'clinic:prescriptions:read'], base.deniedPermissions) &&
    hasAnyPermission(base.userPermissions, ['own:appointments:read', 'clinic:doctor-portal:read'], base.deniedPermissions);

  if (needsDoctorLookup && dbService?.getPool?.()) {
    const pracRes = await dbService.query<{ id: string }>(
      `SELECT id FROM cln_practitioners WHERE tenant_id = $1 AND user_id = $2 LIMIT 1`,
      [tenantId, user.id],
      tenantId,
    );
    linkedPractitionerId = pracRes.rows[0]?.id;
  }

  return {
    ...base,
    linkedPractitionerId,
    activeBranchId: requestedBranch || undefined,
    category: query.category || 'all',
    entityTypes: resolveEntityTypeRestrictions(query.entityTypes, parsed.operators),
    statuses: Array.from(new Set(combinedStatuses.filter(Boolean))),
    departmentId: query.departmentId?.trim() || undefined,
    practitionerId: query.practitionerId?.trim() || undefined,
    dateBounds: resolveSearchDateBounds(query.dateRange, query.from, query.to, parsed.operators.date),
    datePreset: query.dateRange || 'all',
    fuzzy: query.fuzzy !== false,
    limitPerEntity: query.limitPerCategory ?? 6,
    parsed,
  };
}
