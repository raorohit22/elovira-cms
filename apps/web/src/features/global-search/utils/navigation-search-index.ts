/**
 * @fileoverview Permission-Filtered Navigation & Quick-Action Search Index
 * @module features/global-search/utils/navigation-search-index
 */

import { NAVIGATION_REGISTRY } from '@/config/navigation';
import { isRouteAuthorized } from '@/config/route-permissions';
import type { PermissionSubject } from '@/lib/permissions';
import { hasAnyPermission } from '@/lib/permissions';
import type { NavItem, NavSection } from '@/types/navigation';
import type {
  GlobalSearchCategory,
  NavigationSearchEntry,
} from '../types/global-search.types';

const SECTION_CATEGORY_MAP: Readonly<Record<string, Exclude<GlobalSearchCategory, 'all'>>> = {
  dashboards: 'other',
  doctor_portal: 'appointments',
  nursing_ops: 'clinical',
  clinic_core: 'patients',
  diagnostics_pharmacy: 'clinical',
  clinic_ops_billing: 'finance',
  support_locations: 'other',
  administration_iam: 'administration',
};

interface QuickActionSpec {
  id: string;
  title: string;
  subtitle: string;
  path: string;
  category: Exclude<GlobalSearchCategory, 'all'>;
  keywords: string;
  requiredPermissions: readonly string[];
}

const CURATED_QUICK_ACTIONS: readonly QuickActionSpec[] = [
  {
    id: 'qa_reg_patient',
    title: 'Register New Patient',
    subtitle: 'Create outpatient registration & assign MRN',
    path: '/clinic/patients/create-patient',
    category: 'patients',
    keywords: 'add patient register new outpatient mrn',
    requiredPermissions: ['clinic:patients:write'],
  },
  {
    id: 'qa_new_appt',
    title: 'Schedule New Appointment',
    subtitle: 'Book a clinic consultation or follow-up slot',
    path: '/receptionist-new-appointment',
    category: 'appointments',
    keywords: 'book appointment schedule consultation slot',
    requiredPermissions: ['clinic:appointments:write'],
  },
  {
    id: 'qa_gen_token',
    title: 'Generate OPD Queue Token',
    subtitle: 'Check in walk-in or booked patient to live queue',
    path: '/receptionist-queue-generate-token',
    category: 'appointments',
    keywords: 'token queue walk-in check-in opd',
    requiredPermissions: ['clinic:queue:write'],
  },
  {
    id: 'qa_new_invoice',
    title: 'Create Patient Invoice',
    subtitle: 'Generate itemized billing statement & record payment',
    path: '/invoices/add-invoice',
    category: 'finance',
    keywords: 'bill invoice payment receipt charge',
    requiredPermissions: ['clinic:invoices:write'],
  },
  {
    id: 'qa_upload_lab',
    title: 'Upload Lab / Diagnostic Report',
    subtitle: 'Attach diagnostic PDFs or test results to patient order',
    path: '/clinical/upload-reports',
    category: 'clinical',
    keywords: 'lab upload report pathology test result',
    requiredPermissions: ['clinic:lab:write', 'clinic:documents:write'],
  },
  {
    id: 'qa_ip_control',
    title: 'IP Access Control & Security',
    subtitle: 'Inspect active user IPs, block CIDR ranges & trusted networks',
    path: '/security/ip-access-control',
    category: 'administration',
    keywords: 'ip block allowlist security network audit',
    requiredPermissions: ['security.ip.read', 'security:read', 'settings:read'],
  },
  {
    id: 'qa_appearance',
    title: 'Appearance & Personalization',
    subtitle: 'Customize theme colors, UI density, layout & accessibility',
    path: '/appearance-settings',
    category: 'administration',
    keywords: 'theme dark mode density compact layout appearance',
    requiredPermissions: [],
  },
];

function collectAuthorizedNavEntries(
  sections: readonly NavSection[],
  user: PermissionSubject | null | undefined,
): NavigationSearchEntry[] {
  const entries: NavigationSearchEntry[] = [];
  const seenPaths = new Set<string>();

  const visitItem = (
    item: NavItem,
    section: NavSection,
    parentTitle?: string,
  ) => {
    if (item.path && !seenPaths.has(item.path) && isRouteAuthorized(item.path, user)) {
      seenPaths.add(item.path);
      const category = SECTION_CATEGORY_MAP[section.id] || 'other';
      const groupLabel = parentTitle ? `${section.sectionTitle} / ${parentTitle}` : section.sectionTitle;
      entries.push({
        id: `nav_${item.id}`,
        kind: 'route',
        title: item.title,
        subtitle: groupLabel,
        sectionTitle: section.sectionTitle,
        path: item.path,
        category,
        keywords: `${item.title} ${section.sectionTitle} ${parentTitle || ''} ${item.path}`.toLowerCase(),
      });
    }
    if (item.children?.length) {
      for (const child of item.children) {
        visitItem(child, section, item.title);
      }
    }
  };

  for (const section of sections) {
    for (const item of section.items) {
      visitItem(item, section);
    }
  }
  return entries;
}

/**
 * Returns every command shortcut and navigation route the signed-in user is permitted to open.
 */
export function buildAuthorizedNavigationIndex(
  user: PermissionSubject | null | undefined,
): {
  quickActions: NavigationSearchEntry[];
  routes: NavigationSearchEntry[];
} {
  if (!user) {
    return { quickActions: [], routes: [] };
  }

  const quickActions: NavigationSearchEntry[] = [];
  for (const spec of CURATED_QUICK_ACTIONS) {
    if (!isRouteAuthorized(spec.path, user)) continue;
    if (
      spec.requiredPermissions.length > 0 &&
      !hasAnyPermission(spec.requiredPermissions, user)
    ) {
      continue;
    }
    quickActions.push({
      id: spec.id,
      kind: 'quick_action',
      title: spec.title,
      subtitle: spec.subtitle,
      sectionTitle: 'Quick Actions',
      path: spec.path,
      category: spec.category,
      keywords: `${spec.title} ${spec.subtitle} ${spec.keywords}`.toLowerCase(),
    });
  }

  const routes = collectAuthorizedNavEntries(NAVIGATION_REGISTRY, user);
  return { quickActions, routes };
}

/** Filters authorized routes & quick actions deterministically by query text and selected category. */
export function filterNavigationEntries(
  entries: readonly NavigationSearchEntry[],
  queryText: string,
  category: GlobalSearchCategory,
  limit = 6,
): NavigationSearchEntry[] {
  const cleanQuery = queryText.trim().toLowerCase();
  if (!cleanQuery) return [];
  const words = cleanQuery.split(/\s+/).filter(Boolean);

  const scored: Array<{ entry: NavigationSearchEntry; score: number }> = [];
  for (const entry of entries) {
    if (category !== 'all' && entry.category !== category) continue;
    const titleLower = entry.title.toLowerCase();
    const matchesAllWords = words.every(
      (w) => titleLower.includes(w) || entry.keywords.includes(w),
    );
    if (!matchesAllWords) continue;

    let score = 100;
    if (titleLower === cleanQuery) score = 500;
    else if (titleLower.startsWith(cleanQuery)) score = 350;
    else if (titleLower.includes(cleanQuery)) score = 250;
    if (entry.kind === 'quick_action') score += 40;
    scored.push({ entry, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.entry);
}
