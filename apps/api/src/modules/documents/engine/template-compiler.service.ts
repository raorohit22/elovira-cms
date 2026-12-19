/**
 * @fileoverview Safe Enterprise Document Template Compiler & Validator
 * @module modules/documents/engine/template-compiler.service
 * @description
 * Deterministic, sandboxed AST template compiler supporting nested dot paths,
 * HTML escaping, safe built-in value formatters, conditionals (`#if` / `#unless`),
 * iterable sections (`#each`), and static XSS / placeholder validation.
 */

import { BadRequestException, Injectable } from '@nestjs/common';
import {
  AstNode,
  buildAst,
  escapeHtml,
  isTruthyValue,
  resolveDotPath,
  sanitizeHtmlFragment,
  tokenizeTemplate,
} from './template-ast.helper';

export interface TemplateValidationResult {
  valid: boolean;
  placeholders: string[];
  errors: string[];
  warnings: string[];
}

export interface TemplateCompileOptions {
  escapeHtmlOutput: boolean;
  localeCode?: string;
  currencyCode?: string;
  timezone?: string;
}

@Injectable()
export class TemplateCompilerService {
  validate(source: string, knownPlaceholders?: ReadonlySet<string>): TemplateValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const placeholders = new Set<string>();

    if (/<script\b|javascript:|on[a-z]+\s*=/i.test(source)) {
      errors.push('Unsafe script tag, javascript: URI, or inline event handler detected');
    }

    try {
      const tokens = tokenizeTemplate(source);
      const parsed = buildAst(tokens);
      this.collectPlaceholders(parsed.nodes, placeholders);
    } catch (err) {
      errors.push((err as Error).message);
    }

    if (knownPlaceholders && knownPlaceholders.size > 0) {
      for (const key of placeholders) {
        if (!key.startsWith('@') && !knownPlaceholders.has(key) && !key.startsWith('system.')) {
          warnings.push(`Unregistered placeholder '{{${key}}}'`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      placeholders: Array.from(placeholders),
      errors,
      warnings,
    };
  }

  compileAndRender(
    source: string,
    context: Record<string, unknown>,
    options: TemplateCompileOptions = { escapeHtmlOutput: true },
  ): string {
    const validation = this.validate(source);
    if (!validation.valid) {
      throw new BadRequestException(`Invalid document template: ${validation.errors.join('; ')}`);
    }
    const tokens = tokenizeTemplate(source);
    const { nodes } = buildAst(tokens);
    const rendered = this.evalNodes(nodes, [context], options);
    return options.escapeHtmlOutput ? sanitizeHtmlFragment(rendered) : rendered;
  }

  private collectPlaceholders(nodes: AstNode[], out: Set<string>, loopPrefix?: string): void {
    for (const node of nodes) {
      if (node.kind === 'var') {
        const key = this.extractExpressionPath(node.rawExpr);
        if (key && key !== 'this') out.add(loopPrefix ? `${loopPrefix}[].${key}` : key);
      } else if (node.kind === 'if') {
        out.add(node.condPath);
        this.collectPlaceholders(node.truthy, out, loopPrefix);
        this.collectPlaceholders(node.falsy, out, loopPrefix);
      } else if (node.kind === 'each') {
        out.add(node.listPath);
        this.collectPlaceholders(node.body, out, node.listPath);
        this.collectPlaceholders(node.emptyBody, out, loopPrefix);
      }
    }
  }

  private extractExpressionPath(rawExpr: string): string {
    const parts = rawExpr.trim().split(/\s+/);
    const first = parts[0];
    if (['formatCurrency', 'formatDate', 'formatNumber', 'upper', 'lower', 'default'].includes(first) && parts[1]) {
      return parts[1];
    }
    return first;
  }

  private evalNodes(
    nodes: AstNode[],
    scopeStack: ReadonlyArray<Record<string, unknown>>,
    opts: TemplateCompileOptions,
  ): string {
    let out = '';
    for (const node of nodes) {
      if (node.kind === 'text') {
        out += node.value;
      } else if (node.kind === 'var') {
        const raw = this.evalExpression(node.rawExpr, scopeStack, opts);
        const text = raw === null || raw === undefined ? '' : String(raw);
        if (node.escape && opts.escapeHtmlOutput) {
          out += escapeHtml(text);
        } else {
          out += opts.escapeHtmlOutput ? sanitizeHtmlFragment(text) : text;
        }
      } else if (node.kind === 'if') {
        const cond = isTruthyValue(resolveDotPath(scopeStack, node.condPath));
        const activeBranch = (node.negate ? !cond : cond) ? node.truthy : node.falsy;
        out += this.evalNodes(activeBranch, scopeStack, opts);
      } else if (node.kind === 'each') {
        const rawList = resolveDotPath(scopeStack, node.listPath);
        if (Array.isArray(rawList) && rawList.length > 0) {
          for (let idx = 0; idx < rawList.length; idx += 1) {
            const entry = rawList[idx];
            const itemScope: Record<string, unknown> =
              entry && typeof entry === 'object' && !Array.isArray(entry)
                ? { ...(entry as Record<string, unknown>), '@index': idx + 1, '@zeroIndex': idx, '@first': idx === 0, '@last': idx === rawList.length - 1, __this__: entry }
                : { '@index': idx + 1, '@zeroIndex': idx, '@first': idx === 0, '@last': idx === rawList.length - 1, __this__: entry };
            out += this.evalNodes(node.body, [...scopeStack, itemScope], opts);
          }
        } else {
          out += this.evalNodes(node.emptyBody, scopeStack, opts);
        }
      }
    }
    return out;
  }

  private normalizeLocale(raw?: string): string {
    if (!raw || !raw.trim()) return 'en-US';
    const candidate = raw.trim().replace(/_/g, '-');
    try {
      const supported = Intl.DateTimeFormat.supportedLocalesOf([candidate]);
      return supported[0] || 'en-US';
    } catch {
      return 'en-US';
    }
  }

  private normalizeTimeZone(raw?: string): string {
    if (!raw || !raw.trim()) return 'UTC';
    const trimmed = raw.trim();
    const offsetMatch = trimmed.match(/([+-])\s*(\d{1,2})(?::?(\d{2}))?/);
    // Display strings like "(+5:30) GMT" are common in tenant configs; convert them into ISO offsets Intl accepts.
    const candidates = [trimmed];
    if (offsetMatch) {
      const sign = offsetMatch[1];
      const hrs = offsetMatch[2].padStart(2, '0');
      const mins = (offsetMatch[3] || '00').padStart(2, '0');
      candidates.unshift(`${sign}${hrs}:${mins}`);
    }
    for (const candidate of candidates) {
      try {
        new Intl.DateTimeFormat('en-US', { timeZone: candidate });
        return candidate;
      } catch {
        // Try next candidate
      }
    }
    return 'UTC';
  }

  private evalExpression(
    rawExpr: string,
    scopeStack: ReadonlyArray<Record<string, unknown>>,
    opts: TemplateCompileOptions,
  ): unknown {
    const trimmed = rawExpr.trim();
    const parts = trimmed.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [trimmed];
    const fn = parts[0];
    const locale = this.normalizeLocale(opts.localeCode);

    if (fn === 'formatCurrency' && parts[1]) {
      const amount = Number(resolveDotPath(scopeStack, parts[1]) ?? 0);
      const currency = (parts[2]?.replace(/^['"]|['"]$/g, '') || opts.currencyCode || 'USD').toUpperCase();
      try {
        return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
      } catch {
        return `${currency} ${amount.toFixed(2)}`;
      }
    }
    if (fn === 'formatDate' && parts[1]) {
      const val = resolveDotPath(scopeStack, parts[1]);
      if (!val) return '';
      const dt = new Date(String(val));
      if (Number.isNaN(dt.getTime())) return String(val);
      const timeZone = this.normalizeTimeZone(opts.timezone);
      try {
        return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone }).format(dt);
      } catch {
        return dt.toISOString().slice(0, 10);
      }
    }
    if (fn === 'formatNumber' && parts[1]) {
      const num = Number(resolveDotPath(scopeStack, parts[1]) ?? 0);
      try {
        return new Intl.NumberFormat(locale).format(num);
      } catch {
        return String(num);
      }
    }
    if (fn === 'upper' && parts[1]) {
      return String(resolveDotPath(scopeStack, parts[1]) ?? '').toUpperCase();
    }
    if (fn === 'lower' && parts[1]) {
      return String(resolveDotPath(scopeStack, parts[1]) ?? '').toLowerCase();
    }
    if (fn === 'default' && parts[1]) {
      const val = resolveDotPath(scopeStack, parts[1]);
      const fallback = (parts[2] || '').replace(/^['"]|['"]$/g, '');
      return val === null || val === undefined || val === '' ? fallback : val;
    }

    return resolveDotPath(scopeStack, trimmed);
  }
}
