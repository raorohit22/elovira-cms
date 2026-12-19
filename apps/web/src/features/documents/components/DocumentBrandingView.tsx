/**
 * @fileoverview Reusable Document Branding Configuration View
 * @module features/documents/components/DocumentBrandingView
 */

import React, { useState } from 'react';
import { Save } from 'lucide-react';
import type {
  DocumentBrandingProfileDto,
  FooterLayoutStyle,
  HeaderLayoutStyle,
  WatermarkMode,
} from '@elovira/contracts';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Spinner,
  Switch,
  Textarea,
  toast,
} from '@elovira/ui';
import { useDocumentBranding, useDocumentConfigMutations } from '../hooks/use-documents';
import { extractDocumentErrorMessage, readDocumentImageFile } from '../utils/document-form.utils';

export const DocumentBrandingView: React.FC = () => {
  const { data: branding, isLoading } = useDocumentBranding();
  const { saveBranding } = useDocumentConfigMutations();
  const [draft, setDraft] = useState<DocumentBrandingProfileDto | null>(null);
  const form = draft ?? branding ?? null;
  const setForm = (next: DocumentBrandingProfileDto) => setDraft(next);

  if (isLoading || !form) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="md" />
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Strip server-managed metadata before sending mutable branding settings
      const mutableBranding: Partial<DocumentBrandingProfileDto> = { ...form };
      delete mutableBranding.id;
      delete mutableBranding.tenantId;
      delete mutableBranding.updatedAt;
      await saveBranding.mutateAsync(mutableBranding);
      setDraft(null);
      toast.success('Document branding saved');
    } catch (err) {
      toast.error(extractDocumentErrorMessage(err, 'Failed to save document branding'));
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 text-xs">
      <Card className="rounded-xs shadow-none border-slate-200 dark:border-slate-800">
        <CardHeader><CardTitle className="text-sm">Clinic Identity, Contact & Regulatory Details</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>Clinic Printable Name</Label>
            <Input value={form.clinicName} onChange={(e) => setForm({ ...form, clinicName: e.target.value })} className="h-8" />
          </div>
          <div className="space-y-1">
            <Label>Tagline / Specialty Header</Label>
            <Input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="h-8" />
          </div>
          <div className="space-y-1 md:col-span-2">
            <Label>Clinic Address Lines (comma-separated)</Label>
            <Input
              value={form.addressLines.join(', ')}
              onChange={(e) => setForm({ ...form, addressLines: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
              placeholder="100 Healthcare Blvd, Suite 400, New York, NY 10001"
              className="h-8"
            />
          </div>
          <div className="space-y-1">
            <Label>Phone</Label>
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="h-8" />
          </div>
          <div className="space-y-1">
            <Label>Email</Label>
            <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-8" />
          </div>
          <div className="space-y-1">
            <Label>Website</Label>
            <Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="h-8" />
          </div>
          <div className="space-y-1">
            <Label>Clinic Registration #</Label>
            <Input value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} className="h-8" />
          </div>
          <div className="space-y-1">
            <Label>Tax / GSTIN ID</Label>
            <Input value={form.taxId} onChange={(e) => setForm({ ...form, taxId: e.target.value })} className="h-8" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label>Primary Color</Label>
              <Input type="color" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="h-8 p-1" />
            </div>
            <div className="space-y-1">
              <Label>Accent Color</Label>
              <Input type="color" value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} className="h-8 p-1" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xs shadow-none border-slate-200 dark:border-slate-800">
        <CardHeader><CardTitle className="text-sm">Layout, Signatures, Stamp & Verification QR</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label>Header Layout</Label>
            <Select value={form.headerLayout} onValueChange={(v) => setForm({ ...form, headerLayout: v as HeaderLayoutStyle })}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="split">Split (Logo/Info Left · QR Right)</SelectItem>
                <SelectItem value="centered">Centered Clinic Masthead</SelectItem>
                <SelectItem value="compact">Compact Strip</SelectItem>
                <SelectItem value="minimal">Minimal</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Footer Layout</Label>
            <Select value={form.footerLayout} onValueChange={(v) => setForm({ ...form, footerLayout: v as FooterLayoutStyle })}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="standard">Standard Legal & Page Date</SelectItem>
                <SelectItem value="detailed">Detailed Multi-Line Footer</SelectItem>
                <SelectItem value="minimal">Minimal</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Clinic Logo Upload</Label>
            <Input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => e.target.files?.[0] && readDocumentImageFile(e.target.files[0], (url) => setForm({ ...form, logoDataUrl: url }), 'Clinic logo')} className="h-8 text-xs" />
            {form.logoDataUrl && <img src={form.logoDataUrl} alt="Clinic Logo" className="h-10 object-contain border border-slate-200 rounded-xs p-1 mt-1 bg-white" />}
          </div>
          <div className="space-y-1">
            <Label>Default Signature Image</Label>
            <Input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => e.target.files?.[0] && readDocumentImageFile(e.target.files[0], (url) => setForm({ ...form, signatureDataUrl: url }), 'Signature image')} className="h-8 text-xs" />
            {form.signatureDataUrl && <img src={form.signatureDataUrl} alt="Authorized Signature" className="h-10 object-contain border border-slate-200 rounded-xs p-1 mt-1 bg-white" />}
          </div>
          <div className="space-y-1">
            <Label>Authorized Signatory Caption</Label>
            <Input value={form.signatureLabel} onChange={(e) => setForm({ ...form, signatureLabel: e.target.value })} className="h-8" />
          </div>
          <div className="space-y-1">
            <Label>Official Stamp Image</Label>
            <Input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => e.target.files?.[0] && readDocumentImageFile(e.target.files[0], (url) => setForm({ ...form, stampDataUrl: url }), 'Stamp image')} className="h-8 text-xs" />
          </div>
          <div className="space-y-1 md:col-span-2">
            <Label>Footer Legal & Terms Text</Label>
            <Textarea value={form.footerLegalText} onChange={(e) => setForm({ ...form, footerLegalText: e.target.value })} rows={2} className="text-xs" />
          </div>
          <div className="flex items-center justify-between">
            <span>Include Verification QR Code on Invoices/Rx</span>
            <Switch checked={form.showQrCode} onCheckedChange={(v) => setForm({ ...form, showQrCode: v })} />
          </div>
          <div className="flex items-center justify-between">
            <span>Show DRAFT Watermark on Unapproved Templates</span>
            <Switch checked={form.showWatermarkOnDraft} onCheckedChange={(v) => setForm({ ...form, showWatermarkOnDraft: v })} />
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xs shadow-none border-slate-200 dark:border-slate-800">
        <CardHeader><CardTitle className="text-sm">Default Print Watermark (Text or Clinic Logo / Image)</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label>Watermark Mode</Label>
            <Select
              value={form.watermarkMode || 'none'}
              onValueChange={(v) => setForm({ ...form, watermarkMode: v as WatermarkMode })}
            >
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Default Watermark</SelectItem>
                <SelectItem value="text">Diagonal Text Watermark</SelectItem>
                <SelectItem value="clinic_logo">Clinic Logo Watermark (Uses Uploaded Logo)</SelectItem>
                <SelectItem value="image">Custom Image Watermark</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Watermark Opacity ({Math.round((form.watermarkOpacity ?? 0.12) * 100)}%)</Label>
            <Input
              type="number"
              min={0.04}
              max={0.5}
              step={0.02}
              value={form.watermarkOpacity ?? 0.12}
              onChange={(e) => setForm({ ...form, watermarkOpacity: Math.min(0.5, Math.max(0.04, Number(e.target.value) || 0.12)) })}
              className="h-8"
            />
          </div>
          {(form.watermarkMode === 'text') && (
            <div className="space-y-1 md:col-span-2">
              <Label>Watermark Text</Label>
              <Input
                value={form.watermarkText || ''}
                onChange={(e) => setForm({ ...form, watermarkText: e.target.value })}
                placeholder="e.g. CONFIDENTIAL · ORIGINAL COPY"
                className="h-8"
              />
            </div>
          )}
          {(form.watermarkMode === 'image') && (
            <div className="space-y-1 md:col-span-2">
              <Label>Custom Watermark Image (PNG/JPEG/WEBP)</Label>
              <Input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => e.target.files?.[0] && readDocumentImageFile(e.target.files[0], (url) => setForm({ ...form, watermarkImageDataUrl: url }), 'Watermark image')}
                className="h-8 text-xs"
              />
              {form.watermarkImageDataUrl && (
                <img src={form.watermarkImageDataUrl} alt="Custom Watermark" className="h-12 object-contain border border-slate-200 rounded-xs p-1 mt-1 bg-white" />
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={saveBranding.isPending}>
          <Save className="w-3.5 h-3.5 mr-1.5" /> Save Document Branding
        </Button>
      </div>
    </form>
  );
};
