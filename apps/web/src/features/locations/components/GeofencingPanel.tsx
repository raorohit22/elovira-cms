/**
 * @file GeofencingPanel.tsx
 * @description Enterprise Campus & Outreach Geofence Perimeter Console wired to `/primitives/spatial`.
 *
 * @module features/locations/components/GeofencingPanel
 */

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Navigation, ShieldAlert, Trash2, Plus } from "lucide-react";
import {
  Button,
  Input,
  Badge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import { apiClient } from "@/lib/api-client";
import { formatMachineLabel } from "@/lib/display-labels";

interface GeoZoneRecord {
  id: string;
  name: string;
  code: string;
  branch_id: string | null;
  fence_type: "CIRCLE" | "POLYGON";
  center_latitude: string | number | null;
  center_longitude: string | number | null;
  radius_meters: string | number | null;
}

interface GeoEventRecord {
  id: string;
  event_type: string;
  subject_id: string;
  geofence_name: string;
  latitude: string | number;
  longitude: string | number;
  metadata?: { distanceMeters?: number; isInside?: boolean };
  occurred_at: string;
}

export const GeofencingPanel: React.FC<{ branches: Array<{ id: string; name: string }> }> = ({
  branches,
}) => {
  const queryClient = useQueryClient();
  const { data: zones = [] } = useQuery<GeoZoneRecord[]>({
    queryKey: ["spatial-zones"],
    queryFn: () => apiClient.get<GeoZoneRecord[]>("/primitives/spatial/zones"),
  });

  const { data: events = [] } = useQuery<GeoEventRecord[]>({
    queryKey: ["spatial-events"],
    queryFn: () => apiClient.get<GeoEventRecord[]>("/primitives/spatial/events"),
  });

  const [name, setName] = useState("Main Campus Perimeter");
  const [code, setCode] = useState("GEO-MAIN-01");
  const [branchId, setBranchId] = useState("");
  const [lat, setLat] = useState("40.7128");
  const [lon, setLon] = useState("-74.0060");
  const [radiusMeters, setRadiusMeters] = useState("250");

  const [pingZoneId, setPingZoneId] = useState("");
  const [pingLat, setPingLat] = useState("40.7130");
  const [pingLon, setPingLon] = useState("-74.0058");
  const [checkResult, setCheckResult] = useState<{
    isInside: boolean;
    distanceMeters: number;
    zoneName: string;
  } | null>(null);

  const createZoneMutation = useMutation({
    mutationFn: () =>
      apiClient.post("/primitives/spatial/zones", {
        name,
        code,
        branchId: branchId || undefined,
        fenceType: "CIRCLE",
        centerLatitude: Number(lat),
        centerLongitude: Number(lon),
        radiusMeters: Number(radiusMeters) || 250,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["spatial-zones"] });
    },
  });

  const deleteZoneMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/primitives/spatial/zones/${id}`),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["spatial-zones"] }),
  });

  const checkInMutation = useMutation({
    mutationFn: (zoneId: string) =>
      apiClient.post<{ isInside: boolean; distanceMeters: number; zoneName: string }>(
        `/primitives/spatial/zones/${zoneId}/check-in`,
        {
          latitude: Number(pingLat),
          longitude: Number(pingLon),
          subjectType: "CLINIC_STAFF",
        },
      ),
    onSuccess: (res) => {
      setCheckResult(res);
      void queryClient.invalidateQueries({ queryKey: ["spatial-events"] });
    },
  });

  const targetZoneId = pingZoneId || zones[0]?.id || "";

  return (
    <div className="rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          <h6 className="text-sm font-semibold">Campus & Outreach Geofence Perimeters</h6>
        </div>
        <Badge variant="secondary" className="text-[11px]">{zones.length} Active Zones</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-6 gap-2 items-end">
        <div>
          <Label className="block text-[11px] font-medium">Zone Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} className="h-8 text-xs" />
        </div>
        <div>
          <Label className="block text-[11px] font-medium">Code</Label>
          <Input value={code} onChange={(e) => setCode(e.target.value)} className="h-8 text-xs font-mono" />
        </div>
        <div>
          <Label className="block text-[11px] font-medium">Branch</Label>
          <Select
            value={branchId || "__all__"}
            onValueChange={(value) => setBranchId(value === "__all__" ? "" : value)}
          >
            <SelectTrigger className="h-8 w-full rounded-xs text-xs">
              <SelectValue placeholder="All Branches" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All Branches</SelectItem>
              {branches.map((b) => (
                <SelectItem key={b.id} value={b.id}>
                  {b.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="block text-[11px] font-medium">Center Lat</Label>
          <Input value={lat} onChange={(e) => setLat(e.target.value)} className="h-8 text-xs font-mono" />
        </div>
        <div>
          <Label className="block text-[11px] font-medium">Center Lng / Radius (m)</Label>
          <div className="flex gap-1">
            <Input value={lon} onChange={(e) => setLon(e.target.value)} className="h-8 text-xs font-mono" />
            <Input value={radiusMeters} onChange={(e) => setRadiusMeters(e.target.value)} className="h-8 w-16 text-xs font-mono" />
          </div>
        </div>
        <Button type="button" size="sm" onClick={() => createZoneMutation.mutate()} className="h-8 bg-primary text-white text-xs">
          <Plus className="h-3.5 w-3.5 mr-1" /> Add Zone
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-muted-foreground">Configured Zones</div>
          {zones.length === 0 ? (
            <p className="text-xs text-muted-foreground">No geofence zones registered yet.</p>
          ) : (
            <div className="space-y-1.5">
              {zones.map((z) => (
                <div key={z.id} className="flex items-center justify-between rounded-xs border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs">
                  <div>
                    <div className="font-semibold">{z.name} <code className="text-[10px] text-muted-foreground">({z.code})</code></div>
                    <div className="text-[11px] text-muted-foreground">
                      {z.center_latitude}, {z.center_longitude} · Radius {z.radius_meters}m
                    </div>
                  </div>
                  <Button type="button" variant="ghost" size="icon-xs" onClick={() => deleteZoneMutation.mutate(z.id)}>
                    <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2 rounded-xs border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/40 dark:bg-slate-900/30">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <Navigation className="h-3.5 w-3.5 text-primary" /> Verify Staff / Kiosk GPS Check-In
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <Select
              value={targetZoneId || undefined}
              onValueChange={setPingZoneId}
              disabled={zones.length === 0}
            >
              <SelectTrigger className="h-8 w-44 rounded-xs text-xs">
                <SelectValue placeholder="Select zone" />
              </SelectTrigger>
              <SelectContent>
                {zones.map((z) => (
                  <SelectItem key={z.id} value={z.id}>
                    {z.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input value={pingLat} onChange={(e) => setPingLat(e.target.value)} className="h-8 w-24 text-xs font-mono" />
            <Input value={pingLon} onChange={(e) => setPingLon(e.target.value)} className="h-8 w-24 text-xs font-mono" />
            <Button
              type="button"
              size="sm"
              disabled={!targetZoneId || checkInMutation.isPending}
              onClick={() => targetZoneId && checkInMutation.mutate(targetZoneId)}
              className="h-8 text-xs"
            >
              Verify Coordinate
            </Button>
          </div>
          {checkResult && (
            <div className={`text-xs p-2 rounded-xs ${checkResult.isInside ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
              {checkResult.zoneName}: <strong>{checkResult.isInside ? "INSIDE PERIMETER" : "OUTSIDE PERIMETER"}</strong> ({checkResult.distanceMeters}m from center)
            </div>
          )}
          {events.length > 0 && (
            <div className="text-[11px] text-muted-foreground space-y-1 pt-1 max-h-24 overflow-y-auto">
              {events.slice(0, 4).map((ev) => (
                <div key={ev.id} className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <ShieldAlert className="h-3 w-3" /> {ev.geofence_name}: {formatMachineLabel(ev.event_type)}
                  </span>
                  <span>{ev.metadata?.distanceMeters ?? 0}m</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
