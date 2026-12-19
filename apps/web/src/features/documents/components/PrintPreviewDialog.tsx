/**
 * @fileoverview Enterprise Print Preview & Print Manager Modal
 * @module features/documents/components/PrintPreviewDialog
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Maximize2,
  Printer,
  RefreshCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  ExportColumnSpec,
  FooterPlacementMode,
  HeaderPlacementMode,
  MeasurementUnit,
  PaperConfig,
  PaperOrientation,
  RenderDocumentRequestDto,
  RenderedDocumentPreviewDto,
  WatermarkMode,
} from '@elovira/contracts';
import {
  Badge,
  Button,
  Input,
  Label,
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Spinner,
  Switch,
  toast,
} from '@elovira/ui';
import {
  useDocumentBranding,
  useDocumentEngineSettings,
  usePaperPresets,
} from '../hooks/use-documents';
import { documentsApi } from '../services/documents-api';
import {
  FALLBACK_PAPER_PRESETS,
  fromMmFrontend,
  mmToScreenPx,
  resolveInitialPaperConfig,
  resolveSheetDimensionsMm,
  toMmFrontend,
} from '../utils/paper-units';
import { extractDocumentErrorMessage, readDocumentImageFile } from '../utils/document-form.utils';

export interface PrintTabularDataset {
  columns: ExportColumnSpec[];
  rows: Array<Record<string, unknown>>;
  filenamePrefix?: string;
}

export interface PrintPreviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  renderRequest: RenderDocumentRequestDto;
  tabularDataset?: PrintTabularDataset;
}

export const PrintPreviewDialog: React.FC<PrintPreviewDialogProps> = ({
  isOpen,
  onClose,
  title = 'Print Preview & Document Manager',
  renderRequest,
  tabularDataset,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const { data: paperPresets = [] } = usePaperPresets();
  const { data: engineSettings } = useDocumentEngineSettings();
  const { data: branding } = useDocumentBranding();

  const presetOptions = useMemo(
    () => (paperPresets.length > 0 ? paperPresets : FALLBACK_PAPER_PRESETS),
    [paperPresets],
  );

  const [paperConfig, setPaperConfig] = useState<PaperConfig>(() =>
    resolveInitialPaperConfig(
      renderRequest.paperConfig,
      engineSettings?.defaultPaperPreset,
      engineSettings?.defaultDisplayUnit,
      paperPresets,
    ),
  );

  const [zoom, setZoom] = useState<number>(1);
  const [fitMode, setFitMode] = useState<'custom' | 'fit-width' | 'fit-page'>('fit-page');
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({ width: 920, height: 740 });
  const [showMargins, setShowMargins] = useState(true);
  const [showPageBreaks, setShowPageBreaks] = useState(true);
  const [showHeaderFooterOverride, setShowHeaderFooterOverride] = useState<boolean | undefined>(
    renderRequest.showHeaderFooter,
  );
  const [headerPlacementOverride, setHeaderPlacementOverride] = useState<HeaderPlacementMode | undefined>(
    renderRequest.headerPlacement,
  );
  const [footerPlacementOverride, setFooterPlacementOverride] = useState<FooterPlacementMode | undefined>(
    renderRequest.footerPlacement,
  );
  const [watermarkModeOverride, setWatermarkModeOverride] = useState<WatermarkMode | undefined>(
    renderRequest.watermarkMode ?? (renderRequest.watermarkText ? 'text' : undefined),
  );
  const [watermarkTextOverride, setWatermarkTextOverride] = useState<string | undefined>(
    renderRequest.watermarkText,
  );
  const [watermarkImageOverride, setWatermarkImageOverride] = useState<string | undefined>(
    renderRequest.watermarkImageDataUrl,
  );
  const [watermarkOpacityOverride, setWatermarkOpacityOverride] = useState<number | undefined>(
    renderRequest.watermarkOpacity,
  );
  const [showBackgroundGraphics, setShowBackgroundGraphics] = useState(renderRequest.showBackgroundGraphics ?? true);
  const [copies, setCopies] = useState<number>(renderRequest.copies ?? 1);
  const [pageRange, setPageRange] = useState<string>(renderRequest.pageRange ?? 'all');
  const [duplexMode, setDuplexMode] = useState<'single' | 'duplex'>('single');
  const [colorMode, setColorMode] = useState<'color' | 'monochrome'>(
    renderRequest.monochrome ? 'monochrome' : 'color',
  );

  const showHeaderFooter = showHeaderFooterOverride ?? engineSettings?.showHeaderFooterByDefault ?? true;
  const headerPlacement: HeaderPlacementMode =
    headerPlacementOverride ?? engineSettings?.defaultHeaderPlacement ?? 'every_page';
  const footerPlacement: FooterPlacementMode =
    footerPlacementOverride ?? engineSettings?.defaultFooterPlacement ?? 'every_page';
  const watermarkMode: WatermarkMode =
    watermarkModeOverride ?? branding?.watermarkMode ?? 'none';
  const watermarkText = watermarkTextOverride ?? branding?.watermarkText ?? '';
  const watermarkImageDataUrl = watermarkImageOverride ?? branding?.watermarkImageDataUrl;
  const watermarkOpacity = watermarkOpacityOverride ?? branding?.watermarkOpacity ?? 0.12;

  const [isExporting, setIsExporting] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [estimatedPages, setEstimatedPages] = useState(1);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    // Measure fullscreen preview canvas so Fit Width / Fit Page scale accurately across viewports.
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [isOpen]);

  const effectiveDims = useMemo(() => resolveSheetDimensionsMm(paperConfig), [paperConfig]);
  const sheetWidthPx = mmToScreenPx(effectiveDims.widthMm);
  const sheetHeightPx = mmToScreenPx(effectiveDims.heightMm);

  const effectiveZoom = useMemo(() => {
    const availW = Math.max(240, stageSize.width - 64);
    const availH = Math.max(240, stageSize.height - 64);
    if (fitMode === 'fit-width') return Math.min(2, Math.max(0.35, availW / Math.max(180, sheetWidthPx)));
    if (fitMode === 'fit-page') {
      return Math.min(1.6, Math.max(0.35, Math.min(availW / sheetWidthPx, availH / sheetHeightPx)));
    }
    return zoom;
  }, [fitMode, sheetWidthPx, sheetHeightPx, stageSize.height, stageSize.width, zoom]);

  const {
    data: preview = null,
    isFetching: isLoading,
    error: previewError,
    refetch: loadPreview,
  } = useQuery<RenderedDocumentPreviewDto>({
    queryKey: [
      'document-preview',
      renderRequest.documentType,
      renderRequest.templateCode,
      renderRequest.entityId,
      paperConfig,
      showHeaderFooter,
      headerPlacement,
      footerPlacement,
      watermarkMode,
      watermarkText,
      watermarkImageDataUrl,
      watermarkOpacity,
      showBackgroundGraphics,
      colorMode,
      renderRequest.context,
    ],
    queryFn: () =>
      documentsApi.renderPreview({
        ...renderRequest,
        paperConfig,
        showHeaderFooter,
        headerPlacement,
        footerPlacement,
        watermarkMode,
        watermarkText: watermarkMode === 'text' ? watermarkText : undefined,
        watermarkImageDataUrl: watermarkMode === 'image' ? watermarkImageDataUrl : undefined,
        watermarkOpacity,
        showBackgroundGraphics,
        monochrome: colorMode === 'monochrome',
        scale: 1,
      }),
    enabled: isOpen,
    retry: false,
  });

  const handlePresetChange = (code: string) => {
    const preset = presetOptions.find((p) => p.code === code);
    if (!preset) {
      setPaperConfig((prev) => ({ ...prev, presetCode: 'CUSTOM' }));
      return;
    }
    setPaperConfig((prev) => ({
      ...prev,
      presetCode: preset.code,
      widthMm: preset.widthMm,
      heightMm: preset.heightMm,
      orientation: preset.orientation,
      marginsMm: { ...preset.marginsMm },
      isThermal: preset.isThermal,
    }));
  };

  const navigatePage = (nextPage: number) => {
    const clamped = Math.min(estimatedPages, Math.max(1, nextPage));
    setCurrentPage(clamped);
    const printableHeight = Math.max(200, sheetHeightPx - mmToScreenPx(paperConfig.marginsMm.top + paperConfig.marginsMm.bottom));
    iframeRef.current?.contentWindow?.scrollTo({ top: (clamped - 1) * printableHeight, behavior: 'smooth' });
  };

  const handleIframeLoad = () => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    const totalScrollH = doc.documentElement?.scrollHeight || sheetHeightPx;
    const pages = Math.max(1, Math.ceil(totalScrollH / Math.max(200, sheetHeightPx - mmToScreenPx(paperConfig.marginsMm.top + paperConfig.marginsMm.bottom))));
    setEstimatedPages(pages);
    setCurrentPage(1);
  };

  const handleBrowserPrint = async () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) {
      window.print();
      return;
    }
    await documentsApi.logPrintExecution({
      documentType: preview?.documentType || renderRequest.documentType || 'custom_document',
      templateCode: preview?.templateCode || renderRequest.templateCode,
      targetEntityId: renderRequest.entityId,
      paperPreset: paperConfig.presetCode,
      copies,
    }).catch(() => undefined);
    win.focus();
    win.print();
  };

  const handleDownloadPdf = async () => {
    setIsExporting('pdf');
    try {
      await documentsApi.downloadPdfFromRequest(
        {
          ...renderRequest,
          paperConfig,
          showHeaderFooter,
          headerPlacement,
          footerPlacement,
          watermarkMode,
          watermarkText: watermarkMode === 'text' ? watermarkText : undefined,
          watermarkImageDataUrl: watermarkMode === 'image' ? watermarkImageDataUrl : undefined,
          watermarkOpacity,
          showBackgroundGraphics,
          monochrome: colorMode === 'monochrome',
          copies,
          pageRange,
        },
        `${tabularDataset?.filenamePrefix || renderRequest.documentType || 'document'}.pdf`,
      );
      toast.success('PDF generated and downloaded');
    } catch (err) {
      toast.error(extractDocumentErrorMessage(err, 'PDF generation failed'));
    } finally {
      setIsExporting(null);
    }
  };

  const handleDownloadTabular = async (fmt: 'xlsx' | 'csv') => {
    if (!tabularDataset) return;
    setIsExporting(fmt);
    try {
      const resp = await documentsApi.generateOrQueueExport(
        {
          documentType: renderRequest.documentType || 'financial_statement',
          format: fmt,
          columns: tabularDataset.columns,
          rows: tabularDataset.rows,
          title,
        },
        `${tabularDataset.filenamePrefix || 'elovira-export'}.${fmt}`,
      );
      if (resp.asyncJob) {
        toast.info(`Export queued (${resp.asyncJob.id}). View progress in Export History.`);
      } else {
        toast.success(`${fmt.toUpperCase()} downloaded`);
      }
    } catch (err) {
      toast.error(extractDocumentErrorMessage(err, `Failed to export ${fmt.toUpperCase()}`));
    } finally {
      setIsExporting(null);
    }
  };

  const unit = paperConfig.displayUnit || 'mm';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="full"
      title={title}
      bodyClassName="p-0 flex flex-col overflow-hidden"
    >
      <div className="flex flex-1 min-h-0 flex-col bg-background">
        <div className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-12 overflow-y-auto lg:overflow-hidden">
          {/* Left Control Rail */}
          <div className="lg:col-span-4 xl:col-span-3 min-h-0 lg:overflow-y-auto p-4 md:p-5 space-y-3.5 text-xs border-b lg:border-b-0 lg:border-r border-border bg-card">
          <div className="space-y-1.5">
            <Label>Paper Format & Preset</Label>
            <Select value={paperConfig.presetCode} onValueChange={handlePresetChange}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Select paper size" />
              </SelectTrigger>
              <SelectContent>
                {presetOptions.map((p) => (
                  <SelectItem key={p.code} value={p.code}>
                    {p.name}
                  </SelectItem>
                ))}
                <SelectItem value="CUSTOM">Custom Dimensions</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <Label>Width ({unit})</Label>
              <Input
                type="number"
                step="0.1"
                value={fromMmFrontend(paperConfig.widthMm, unit)}
                onChange={(e) =>
                  setPaperConfig((p) => ({
                    ...p,
                    presetCode: 'CUSTOM',
                    widthMm: Math.max(20, toMmFrontend(Number(e.target.value) || 20, unit)),
                  }))
                }
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label>Height ({unit})</Label>
              <Input
                type="number"
                step="0.1"
                value={fromMmFrontend(paperConfig.heightMm, unit)}
                onChange={(e) =>
                  setPaperConfig((p) => ({
                    ...p,
                    presetCode: 'CUSTOM',
                    heightMm: Math.max(20, toMmFrontend(Number(e.target.value) || 20, unit)),
                  }))
                }
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label>Unit</Label>
              <Select
                value={unit}
                onValueChange={(v) => setPaperConfig((p) => ({ ...p, displayUnit: v as MeasurementUnit }))}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mm">mm</SelectItem>
                  <SelectItem value="cm">cm</SelectItem>
                  <SelectItem value="in">in</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label>Orientation</Label>
              <Select
                value={paperConfig.orientation}
                onValueChange={(v) => setPaperConfig((p) => ({ ...p, orientation: v as PaperOrientation }))}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="portrait">Portrait</SelectItem>
                  <SelectItem value="landscape">Landscape</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Copies</Label>
              <Input
                type="number"
                min={1}
                max={99}
                value={copies}
                onChange={(e) => setCopies(Math.max(1, Math.min(99, Number(e.target.value) || 1)))}
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label>Margins (mm) — Top / Right / Bottom / Left</Label>
            <div className="grid grid-cols-4 gap-1.5">
              {(['top', 'right', 'bottom', 'left'] as const).map((edge) => (
                <Input
                  key={edge}
                  type="number"
                  min={0}
                  max={100}
                  aria-label={`${edge} margin mm`}
                  value={paperConfig.marginsMm[edge]}
                  onChange={(e) =>
                    setPaperConfig((p) => ({
                      ...p,
                      marginsMm: { ...p.marginsMm, [edge]: Math.max(0, Number(e.target.value) || 0) },
                    }))
                  }
                  className="h-8 text-xs px-2"
                />
              ))}
            </div>
            <p className="text-[11px] text-slate-500 m-0">
              Built into the printable sheet (works when browser print Margins is None or Default).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label>Page Range</Label>
              <Input
                value={pageRange}
                onChange={(e) => setPageRange(e.target.value)}
                placeholder="all or 1-3"
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label>Color & Duplex</Label>
              <div className="flex gap-1.5">
                <Select value={colorMode} onValueChange={(v) => setColorMode(v as 'color' | 'monochrome')}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="color">Color</SelectItem>
                    <SelectItem value="monochrome">Mono</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={duplexMode} onValueChange={(v) => setDuplexMode(v as 'single' | 'duplex')}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">1-Sided</SelectItem>
                    <SelectItem value="duplex">Duplex</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">Clinic Headers & Footers</span>
              <Switch checked={showHeaderFooter} onCheckedChange={setShowHeaderFooterOverride} />
            </div>

            {showHeaderFooter && (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-[11px]">Header Repeat</Label>
                  <Select
                    value={headerPlacement}
                    onValueChange={(v) => setHeaderPlacementOverride(v as HeaderPlacementMode)}
                  >
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="every_page">Every Page</SelectItem>
                      <SelectItem value="first_page">First Page Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Footer Repeat</Label>
                  <Select
                    value={footerPlacement}
                    onValueChange={(v) => setFooterPlacementOverride(v as FooterPlacementMode)}
                  >
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="every_page">Every Page</SelectItem>
                      <SelectItem value="last_page">Last Page Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            <Separator />

            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-[11px]">Watermark</Label>
                  <Select
                    value={watermarkMode}
                    onValueChange={(v) => setWatermarkModeOverride(v as WatermarkMode)}
                  >
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="text">Text Watermark</SelectItem>
                      <SelectItem value="clinic_logo">Clinic Logo</SelectItem>
                      <SelectItem value="image">Custom Image</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Opacity ({Math.round(watermarkOpacity * 100)}%)</Label>
                  <Input
                    type="number"
                    min={0.04}
                    max={0.5}
                    step={0.02}
                    disabled={watermarkMode === 'none'}
                    value={watermarkOpacity}
                    onChange={(e) =>
                      setWatermarkOpacityOverride(
                        Math.min(0.5, Math.max(0.04, Number(e.target.value) || 0.12)),
                      )
                    }
                    className="h-8 text-xs"
                  />
                </div>
              </div>

              {watermarkMode === 'text' && (
                <Input
                  value={watermarkText}
                  onChange={(e) => setWatermarkTextOverride(e.target.value)}
                  placeholder="Enter watermark text (e.g. CONFIDENTIAL)"
                  className="h-8 text-xs"
                />
              )}

              {watermarkMode === 'clinic_logo' && !branding?.logoDataUrl && (
                <p className="text-[11px] text-amber-600 dark:text-amber-400 m-0">
                  No clinic logo uploaded in Document Branding — falling back to clinic name watermark.
                </p>
              )}

              {watermarkMode === 'image' && (
                <div className="space-y-1">
                  <Input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) =>
                      e.target.files?.[0] &&
                      readDocumentImageFile(e.target.files[0], (url) => setWatermarkImageOverride(url), 'Watermark image')
                    }
                    className="h-8 text-xs"
                  />
                </div>
              )}
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">Background Graphics</span>
              <Switch checked={showBackgroundGraphics} onCheckedChange={setShowBackgroundGraphics} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">Show Margin Guides</span>
              <Switch checked={showMargins} onCheckedChange={setShowMargins} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">Show Page-Break Line</span>
              <Switch checked={showPageBreaks} onCheckedChange={setShowPageBreaks} />
            </div>
          </div>
        </div>

        {/* Right Live Preview Surface */}
        <div className="lg:col-span-8 xl:col-span-9 min-h-0 flex flex-col overflow-hidden bg-slate-200/70 dark:bg-slate-950/80">
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-border bg-card">
            <div className="flex items-center gap-1.5">
              <Badge variant="outline" className="text-[11px]">
                {effectiveDims.widthMm} × {effectiveDims.heightMm} mm · {paperConfig.orientation}
              </Badge>
              {preview && (
                <Badge variant="secondary" className="text-[11px]">
                  {preview.templateCode} v{preview.templateVersion}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={() => navigatePage(currentPage - 1)}
                disabled={currentPage <= 1}
                aria-label="Previous page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </Button>
              <span className="text-xs px-1.5 font-medium text-slate-600 dark:text-slate-300">
                Page {currentPage} / {estimatedPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={() => navigatePage(currentPage + 1)}
                disabled={currentPage >= estimatedPages}
                aria-label="Next page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
              <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1" />
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={() => { setFitMode('custom'); setZoom((z) => Math.max(0.4, Number((z - 0.1).toFixed(2)))); }}
                aria-label="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </Button>
              <span className="text-[11px] w-11 text-center font-mono">
                {Math.round(effectiveZoom * 100)}%
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={() => { setFitMode('custom'); setZoom((z) => Math.min(2, Number((z + 0.1).toFixed(2)))); }}
                aria-label="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </Button>
              <Button
                type="button"
                variant={fitMode === 'fit-width' ? 'default' : 'outline'}
                size="xs"
                onClick={() => setFitMode((m) => (m === 'fit-width' ? 'custom' : 'fit-width'))}
              >
                Fit Width
              </Button>
              <Button
                type="button"
                variant={fitMode === 'fit-page' ? 'default' : 'outline'}
                size="xs"
                onClick={() => setFitMode((m) => (m === 'fit-page' ? 'custom' : 'fit-page'))}
              >
                <Maximize2 className="w-3 h-3 mr-1" /> Fit Page
              </Button>
              <Button type="button" variant="ghost" size="icon-xs" onClick={() => void loadPreview()} aria-label="Refresh preview">
                <RefreshCw className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          <div ref={stageRef} className="flex-1 min-h-0 overflow-auto p-6 md:p-10">
            <div className="w-fit min-w-full min-h-full flex justify-center items-center">
              {previewError && !isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3 text-xs text-rose-600 dark:text-rose-400">
                  <span>{extractDocumentErrorMessage(previewError, 'Failed to render print preview')}</span>
                  <Button type="button" variant="outline" size="xs" onClick={() => void loadPreview()}>
                    Retry Preview
                  </Button>
                </div>
              ) : isLoading && !preview ? (
                <div className="flex flex-col items-center justify-center py-20 gap-2 text-xs text-slate-500">
                  <Spinner size="md" />
                  <span>Composing paged preview...</span>
                </div>
              ) : (
                <div
                  style={{
                    width: `${sheetWidthPx * effectiveZoom}px`,
                    height: `${sheetHeightPx * effectiveZoom}px`,
                    filter: colorMode === 'monochrome' ? 'grayscale(100%)' : undefined,
                  }}
                  className="m-auto relative bg-white shadow-xl border border-slate-300 shrink-0 overflow-hidden transition-all"
                >
                  {showMargins && (
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        top: `${mmToScreenPx(paperConfig.marginsMm.top) * effectiveZoom}px`,
                        bottom: `${mmToScreenPx(paperConfig.marginsMm.bottom) * effectiveZoom}px`,
                        left: `${mmToScreenPx(paperConfig.marginsMm.left) * effectiveZoom}px`,
                        right: `${mmToScreenPx(paperConfig.marginsMm.right) * effectiveZoom}px`,
                        border: '1px dashed rgba(59, 130, 246, 0.35)',
                        pointerEvents: 'none',
                        zIndex: 10,
                      }}
                    />
                  )}
                  {showPageBreaks && estimatedPages > 1 && (
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        top: `${sheetHeightPx * effectiveZoom}px`,
                        left: 0,
                        right: 0,
                        borderTop: '2px dashed rgba(244, 63, 94, 0.45)',
                        pointerEvents: 'none',
                        zIndex: 10,
                      }}
                    />
                  )}
                  <iframe
                    ref={iframeRef}
                    title="Document Print Preview"
                    sandbox="allow-same-origin allow-modals"
                    srcDoc={preview?.html || ''}
                    onLoad={handleIframeLoad}
                    style={{
                      width: `${sheetWidthPx}px`,
                      height: `${sheetHeightPx}px`,
                      transform: `scale(${effectiveZoom})`,
                      transformOrigin: 'top left',
                      border: 'none',
                      background: '#ffffff',
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
        </div>

        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-5 md:px-6 py-3 border-t border-border bg-card">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <div className="flex flex-wrap items-center gap-2">
              {tabularDataset && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isExporting !== null}
                    onClick={() => handleDownloadTabular('csv')}
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5" />
                    {isExporting === 'csv' ? 'Exporting CSV...' : 'Download CSV'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isExporting !== null}
                    onClick={() => handleDownloadTabular('xlsx')}
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5" />
                    {isExporting === 'xlsx' ? 'Exporting Excel...' : 'Download Excel'}
                  </Button>
                </>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isExporting !== null}
                onClick={handleDownloadPdf}
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                {isExporting === 'pdf' ? 'Generating PDF...' : 'Download PDF'}
              </Button>
              <Button type="button" size="sm" onClick={handleBrowserPrint}>
                <Printer className="w-3.5 h-3.5 mr-1.5" />
                Print ({copies} {copies === 1 ? 'copy' : 'copies'})
              </Button>
            </div>
          </div>
      </div>
    </Modal>
  );
};
