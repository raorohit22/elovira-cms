/**
 * @fileoverview Displays targeted and observed users associated with an IP/CIDR rule
 * @module features/security/components/IpRuleUsersCell
 */

import React from 'react';
import { Globe, User, Users } from 'lucide-react';
import { Badge } from '@elovira/ui';
import type { IpRuleItem } from '../types/security';

export interface IpRuleUsersCellProps {
  rule: IpRuleItem;
  onInspectUser: (userId: string) => void;
}

export const IpRuleUsersCell: React.FC<IpRuleUsersCellProps> = ({ rule, onInspectUser }) => {
  const targetUser = rule.targetUser || null;
  const observed = (rule.associatedUsers || []).filter((u) => !targetUser || u.id !== targetUser.id);
  const totalCount = rule.associatedUsersCount ?? (rule.associatedUsers?.length || 0);
  const extraCount = Math.max(0, totalCount - (rule.associatedUsers?.length || 0));

  if (!targetUser && observed.length === 0) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Globe className="h-3.5 w-3.5 shrink-0" />
        <span>No user login matched (external IP)</span>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {targetUser ? (
        <div className="flex items-center gap-1.5 flex-wrap">
          <Badge variant="outline" className="text-[10px]">
            Target User
          </Badge>
          <button
            type="button"
            onClick={() => onInspectUser(targetUser.id)}
            className="inline-flex items-center gap-1 text-left text-xs font-medium text-primary hover:underline focus:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded-xs"
          >
            <User className="h-3 w-3 shrink-0" />
            <span>{targetUser.fullName}</span>
            {targetUser.email ? <span className="text-[11px] text-muted-foreground">({targetUser.email})</span> : null}
          </button>
        </div>
      ) : null}

      {observed.slice(0, 2).map((usr) => (
        <div key={usr.id} className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => onInspectUser(usr.id)}
            className="inline-flex items-center gap-1 text-left text-xs font-medium text-foreground hover:text-primary hover:underline focus:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded-xs"
          >
            <User className="h-3 w-3 shrink-0 text-muted-foreground" />
            <span>{usr.fullName}</span>
            {usr.email ? <span className="text-[11px] text-muted-foreground">• {usr.email}</span> : null}
          </button>
        </div>
      ))}

      {(totalCount >= 2 || extraCount > 0 || observed.length > 2) ? (
        <div className="flex items-center gap-1.5 pt-0.5">
          {totalCount >= 2 ? (
            <Badge variant="secondary" className="text-[10px] gap-1">
              <Users className="h-2.5 w-2.5" />
              Shared IP ({totalCount} users)
            </Badge>
          ) : null}
          {(extraCount > 0 || observed.length > 2) ? (
            <span className="text-[11px] text-muted-foreground">
              +{extraCount + Math.max(0, observed.length - 2)} more
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
