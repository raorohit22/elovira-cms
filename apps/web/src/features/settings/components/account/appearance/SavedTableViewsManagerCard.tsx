/**
 * @fileoverview Personal Saved Table Views & Filter Presets Management Card
 * @module features/settings/components/account/appearance/SavedTableViewsManagerCard
 */

import React from 'react';
import { Bookmark, Building2, Filter, Table2, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  toast,
} from '@elovira/ui';
import { useAllSavedViewsQuery, useDeleteViewMutation } from '@/hooks/useSavedViews';

export const SavedTableViewsManagerCard: React.FC = () => {
  const { data: views = [], isLoading } = useAllSavedViewsQuery();
  const deleteMutation = useDeleteViewMutation();

  const handleDelete = async (id: string, name: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success(`Deleted "${name}"`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to delete view');
    }
  };

  return (
    <Card className="rounded-xs shadow-none border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Bookmark className="h-4 w-4 text-primary" />
          Saved Table Views &amp; Filter Presets
        </CardTitle>
        <CardDescription className="text-xs">
          Inspect or clean up personal column layouts, custom views, and filter presets saved across modules.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-xs text-muted-foreground">Loading saved views...</p>
        ) : views.length === 0 ? (
          <EmptyState
            className="py-5 border border-dashed border-border rounded-xs"
            title="No custom views saved yet"
            description='Use "Save Current View" or "Presets" inside any table or filter bar to save configurations.'
          />
        ) : (
          <div className="divide-y divide-border rounded-xs border border-border">
            {views.map((view) => (
              <div
                key={view.id}
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {view.kind === 'filter' ? (
                    <Filter className="h-3.5 w-3.5 text-primary shrink-0" />
                  ) : (
                    <Table2 className="h-3.5 w-3.5 text-primary shrink-0" />
                  )}
                  <span className="font-semibold text-foreground truncate">{view.name}</span>
                  <Badge variant="outline" className="text-[10px]">
                    {view.moduleKey}
                  </Badge>
                  <Badge variant="secondary" className="text-[10px] capitalize gap-1">
                    {view.scope === 'organization' && <Building2 className="h-2.5 w-2.5" />}
                    {view.scope}
                  </Badge>
                  {view.isDefault && (
                    <Badge variant="default" className="text-[10px]">
                      Default
                    </Badge>
                  )}
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  aria-label={`Delete saved view ${view.name}`}
                  disabled={deleteMutation.isPending}
                  onClick={() => void handleDelete(view.id, view.name)}
                  className="text-muted-foreground hover:text-destructive gap-1"
                >
                  <Trash2 className="h-3 w-3" />
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
