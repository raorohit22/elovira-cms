/**
 * @fileoverview Paper Sizes & Thermal/Label Configuration View
 * @module features/documents/components/PaperSizesView
 */

import React, { useState } from 'react';
import { Plus, Ruler, Trash2 } from 'lucide-react';
import type { PaperOrientation, PaperPresetCategory } from '@elovira/contracts';
import { formatPaperCategoryLabel, formatPaperOrientationLabel } from '@/lib/display-labels';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from '@elovira/ui';
import { useDocumentConfigMutations, usePaperPresets } from '../hooks/use-documents';
import { extractDocumentErrorMessage } from '../utils/document-form.utils';

export const PaperSizesView: React.FC = () => {
  const { data: presets = [], isLoading } = usePaperPresets();
  const { savePaper, deletePaper } = useDocumentConfigMutations();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<PaperPresetCategory>('custom');
  const [widthMm, setWidthMm] = useState(80);
  const [heightMm, setHeightMm] = useState(140);
  const [orientation, setOrientation] = useState<PaperOrientation>('portrait');
  const [marginMm, setMarginMm] = useState(4);
  const [isThermal, setIsThermal] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) {
      toast.error('Preset code and display name are required');
      return;
    }
    try {
      await savePaper.mutateAsync({
        code: code.trim().toUpperCase(),
        name: name.trim(),
        category,
        widthMm: Number(widthMm),
        heightMm: Number(heightMm),
        orientation,
        marginsMm: { top: marginMm, bottom: marginMm, left: marginMm, right: marginMm },
        isThermal,
        isActive: true,
      });
      toast.success(`Saved paper preset ${code.toUpperCase()}`);
      setIsModalOpen(false);
      setCode('');
      setName('');
    } catch (err) {
      toast.error(extractDocumentErrorMessage(err, 'Failed to save paper preset'));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Paper Sizes, Thermal Rolls & Label Presets
          </h3>
          <p className="text-xs text-slate-500">
            Standard ISO/ANSI sizes, 58mm/80mm POS thermal paper, barcode specimen labels, ID cards, and custom dimensions.
          </p>
        </div>
        <Button type="button" size="sm" onClick={() => setIsModalOpen(true)}>
          <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Custom Paper Size
        </Button>
      </div>

      <Card className="rounded-xs border border-slate-200 dark:border-slate-800 shadow-none">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Dimensions (mm)</TableHead>
                <TableHead>Margins (T/R/B/L)</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && presets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-xs text-slate-500 py-8">Loading paper presets...</TableCell>
                </TableRow>
              ) : (
                presets.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs font-semibold">{p.code}</TableCell>
                    <TableCell className="text-xs">{p.name}</TableCell>
                    <TableCell><Badge variant="outline" className="text-[10px]">{formatPaperCategoryLabel(p.category)}</Badge></TableCell>
                    <TableCell className="text-xs font-mono">{p.widthMm} × {p.heightMm} ({formatPaperOrientationLabel(p.orientation)})</TableCell>
                    <TableCell className="text-xs font-mono">{p.marginsMm.top}/{p.marginsMm.right}/{p.marginsMm.bottom}/{p.marginsMm.left} mm</TableCell>
                    <TableCell>
                      {p.isThermal ? <Badge variant="secondary">Thermal</Badge> : <Badge variant="outline">Sheet</Badge>}
                    </TableCell>
                    <TableCell className="text-right">
                      {!p.isSystem ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={async () => {
                            await deletePaper.mutateAsync(p.id);
                            toast.success(`Removed preset '${p.name}'`);
                          }}
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                        </Button>
                      ) : (
                        <span className="text-[11px] text-slate-400">System</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Custom Paper Preset" className="max-w-lg">
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Code</Label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="CLINIC_SLIP_90" className="h-8 font-mono uppercase" />
            </div>
            <div className="space-y-1">
              <Label>Display Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="90mm Custom Slip" className="h-8" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label>Width (mm)</Label>
              <Input type="number" step="0.1" value={widthMm} onChange={(e) => setWidthMm(Number(e.target.value))} className="h-8" />
            </div>
            <div className="space-y-1">
              <Label>Height (mm)</Label>
              <Input type="number" step="0.1" value={heightMm} onChange={(e) => setHeightMm(Number(e.target.value))} className="h-8" />
            </div>
            <div className="space-y-1">
              <Label>Uniform Margin (mm)</Label>
              <Input type="number" step="0.5" value={marginMm} onChange={(e) => setMarginMm(Number(e.target.value))} className="h-8" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as PaperPresetCategory)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="custom">Custom</SelectItem>
                  <SelectItem value="thermal">Thermal Roll</SelectItem>
                  <SelectItem value="label">Specimen / Barcode Label</SelectItem>
                  <SelectItem value="card">ID Card</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Orientation</Label>
              <Select value={orientation} onValueChange={(v) => setOrientation(v as PaperOrientation)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="portrait">Portrait</SelectItem>
                  <SelectItem value="landscape">Landscape</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span>Thermal Receipt / Continuous Roll</span>
            <Switch checked={isThermal} onCheckedChange={setIsThermal} />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={savePaper.isPending}>
              <Ruler className="w-3.5 h-3.5 mr-1.5" /> Save Preset
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
