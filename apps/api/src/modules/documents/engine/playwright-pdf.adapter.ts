/**
 * @fileoverview Playwright-Core HTML/CSS to PDF Rendering Adapter
 * @module modules/documents/engine/playwright-pdf.adapter
 * @description
 * Converts self-contained HTML + CSS @page layouts into selectable-text multipage PDFs
 * using a configured Chromium binary when available (supporting full CSS grids, repeated headers,
 * RTL layout, and Unicode / Indic typography). Safely degrades by returning null when Chromium is
 * not installed on lightweight dev/test hosts.
 */

import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import * as fs from 'fs';
import type { Browser } from 'playwright-core';
import { EffectivePaperMetrics } from './paper-size.service';

export interface PlaywrightRenderOptions {
  html: string;
  metrics: EffectivePaperMetrics;
  showHeaderFooter?: boolean;
  showBackgroundGraphics?: boolean;
  headerHtml?: string;
  footerHtml?: string;
  timeoutMs?: number;
}

@Injectable()
export class PlaywrightPdfAdapter implements OnModuleDestroy {
  private readonly logger = new Logger(PlaywrightPdfAdapter.name);
  private browserPromise: Promise<Browser | null> | null = null;

  resolveExecutablePath(): string | null {
    const candidates = [
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
      process.env.CHROME_BIN,
      '/usr/bin/chromium-browser',
      '/usr/bin/chromium',
      '/usr/bin/google-chrome',
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    ].filter((p): p is string => Boolean(p && p.trim()));

    for (const candidate of candidates) {
      try {
        if (fs.existsSync(candidate)) return candidate;
      } catch {
        // Ignore filesystem probe errors
      }
    }
    return null;
  }

  async isAvailable(): Promise<boolean> {
    if (process.env.ELOVIRA_DISABLE_CHROMIUM_PDF === 'true') return false;
    return this.resolveExecutablePath() !== null;
  }

  private async getBrowser(): Promise<Browser | null> {
    if (process.env.ELOVIRA_DISABLE_CHROMIUM_PDF === 'true') return null;
    const executablePath = this.resolveExecutablePath();
    if (!executablePath) return null;

    if (this.browserPromise) {
      const existing = await this.browserPromise;
      if (existing && existing.isConnected()) return existing;
      this.browserPromise = null;
    }

    this.browserPromise = (async () => {
      try {
        const pw = await import('playwright-core');
        return await pw.chromium.launch({
          executablePath,
          headless: true,
          args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
        });
      } catch (err) {
        this.logger.warn(`[PlaywrightPdfAdapter] Chromium launch failed, falling back to PDFKit: ${(err as Error).message}`);
        return null;
      }
    })();

    return this.browserPromise;
  }

  async renderHtmlToPdf(opts: PlaywrightRenderOptions): Promise<Buffer | null> {
    const browser = await this.getBrowser();
    if (!browser) return null;

    const context = await browser.newContext({ javaScriptEnabled: false });
    try {
      const page = await context.newPage();
      // Strict SSRF guard: permit only self-contained document & data URIs
      await page.route('**/*', (route) => {
        const url = route.request().url();
        if (url.startsWith('about:') || url.startsWith('data:')) {
          return route.continue();
        }
        return route.abort();
      });

      const timeout = opts.timeoutMs ?? 15000;
      await page.setContent(opts.html, { waitUntil: 'load', timeout });

      const pdf = await page.pdf({
        width: `${opts.metrics.widthMm}mm`,
        height: `${opts.metrics.heightMm}mm`,
        printBackground: opts.showBackgroundGraphics ?? true,
        // HTML LayoutComposer enforces @page { margin: 0 } + inner thead/tfoot/side padding margins cleanly.
        displayHeaderFooter: false,
        margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
        preferCSSPageSize: true,
      });
      return Buffer.from(pdf);
    } finally {
      await context.close().catch(() => undefined);
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (!this.browserPromise) return;
    const browser = await this.browserPromise.catch(() => null);
    this.browserPromise = null;
    if (browser) {
      await browser.close().catch(() => undefined);
    }
  }
}
