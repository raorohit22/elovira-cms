/**
 * @fileoverview Safe AST Template Lexer, Dot-Path Resolver & HTML Sanitizer
 * @module modules/documents/engine/template-ast.helper
 * @description
 * Zero-eval template tokenization and escaping helpers. Blocks prototype pollution,
 * script injection, and inline event handlers in HTML templates.
 */

export type AstNode =
  | { kind: 'text'; value: string }
  | { kind: 'var'; rawExpr: string; escape: boolean }
  | { kind: 'if'; condPath: string; negate: boolean; truthy: AstNode[]; falsy: AstNode[] }
  | { kind: 'each'; listPath: string; body: AstNode[]; emptyBody: AstNode[] };

const FORBIDDEN_SEGMENTS = new Set(['__proto__', 'constructor', 'prototype']);

export function escapeHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeHtmlFragment(html: string): string {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<(iframe|object|embed|form)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(iframe|object|embed|meta|base)\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[\s\S]*?\2/gi, '$1=$2#$2');
}

export function resolveDotPath(scopeStack: ReadonlyArray<Record<string, unknown>>, path: string): unknown {
  const trimmed = path.trim();
  if (!trimmed) return undefined;

  if (trimmed === 'this') {
    for (let i = scopeStack.length - 1; i >= 0; i -= 1) {
      if ('__this__' in scopeStack[i]) return scopeStack[i].__this__;
    }
    return undefined;
  }

  const segments = trimmed.split('.');
  if (segments.some((s) => FORBIDDEN_SEGMENTS.has(s))) {
    return undefined;
  }

  for (let sIdx = scopeStack.length - 1; sIdx >= 0; sIdx -= 1) {
    let cursor: unknown = scopeStack[sIdx];
    let matched = true;
    for (let i = 0; i < segments.length; i += 1) {
      if (cursor === null || cursor === undefined || typeof cursor !== 'object') {
        matched = false;
        break;
      }
      const record = cursor as Record<string, unknown>;
      if (i === 0 && !(segments[0] in record)) {
        matched = false;
        break;
      }
      cursor = record[segments[i]];
    }
    if (matched) return cursor;
  }
  return undefined;
}

export function isTruthyValue(val: unknown): boolean {
  if (Array.isArray(val)) return val.length > 0;
  return Boolean(val);
}

interface RawToken {
  type: 'text' | 'open_if' | 'open_unless' | 'else' | 'close_if' | 'close_unless' | 'open_each' | 'close_each' | 'expr' | 'raw_expr';
  value: string;
}

export function tokenizeTemplate(source: string): RawToken[] {
  const tokens: RawToken[] = [];
  const regex = /(\{\{\{[\s\S]+?\}\}\}|\{\{[\s\S]+?\}\})/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(source)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: source.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('{{{') && raw.endsWith('}}}')) {
      tokens.push({ type: 'raw_expr', value: raw.slice(3, -3).trim() });
    } else {
      const inner = raw.slice(2, -2).trim();
      if (inner.startsWith('#if ')) tokens.push({ type: 'open_if', value: inner.slice(4).trim() });
      else if (inner.startsWith('#unless ')) tokens.push({ type: 'open_unless', value: inner.slice(8).trim() });
      else if (inner === 'else') tokens.push({ type: 'else', value: '' });
      else if (inner === '/if') tokens.push({ type: 'close_if', value: '' });
      else if (inner === '/unless') tokens.push({ type: 'close_unless', value: '' });
      else if (inner.startsWith('#each ')) tokens.push({ type: 'open_each', value: inner.slice(6).trim() });
      else if (inner === '/each') tokens.push({ type: 'close_each', value: '' });
      else tokens.push({ type: 'expr', value: inner });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < source.length) {
    tokens.push({ type: 'text', value: source.slice(lastIndex) });
  }
  return tokens;
}

export function buildAst(tokens: RawToken[], index = 0, stopAt: readonly string[] = []): { nodes: AstNode[]; nextIndex: number; stopToken?: RawToken['type'] } {
  const nodes: AstNode[] = [];
  let i = index;

  while (i < tokens.length) {
    const tok = tokens[i];
    if (stopAt.includes(tok.type)) {
      return { nodes, nextIndex: i + 1, stopToken: tok.type };
    }

    if (tok.type === 'text') {
      nodes.push({ kind: 'text', value: tok.value });
      i += 1;
      continue;
    }

    if (tok.type === 'expr' || tok.type === 'raw_expr') {
      nodes.push({ kind: 'var', rawExpr: tok.value, escape: tok.type === 'expr' });
      i += 1;
      continue;
    }

    if (tok.type === 'open_if' || tok.type === 'open_unless') {
      const negate = tok.type === 'open_unless';
      const closeType = negate ? 'close_unless' : 'close_if';
      const branchA = buildAst(tokens, i + 1, ['else', closeType]);
      let falsy: AstNode[] = [];
      i = branchA.nextIndex;
      if (branchA.stopToken === 'else') {
        const branchB = buildAst(tokens, i, [closeType]);
        falsy = branchB.nodes;
        i = branchB.nextIndex;
        if (branchB.stopToken !== closeType) throw new Error(`Unclosed {{#${negate ? 'unless' : 'if'} ${tok.value}}}`);
      } else if (branchA.stopToken !== closeType) {
        throw new Error(`Unclosed {{#${negate ? 'unless' : 'if'} ${tok.value}}}`);
      }
      nodes.push({ kind: 'if', condPath: tok.value, negate, truthy: branchA.nodes, falsy });
      continue;
    }

    if (tok.type === 'open_each') {
      const first = buildAst(tokens, i + 1, ['else', 'close_each']);
      let emptyBody: AstNode[] = [];
      i = first.nextIndex;
      if (first.stopToken === 'else') {
        const second = buildAst(tokens, i, ['close_each']);
        emptyBody = second.nodes;
        i = second.nextIndex;
        if (second.stopToken !== 'close_each') throw new Error(`Unclosed {{#each ${tok.value}}}`);
      } else if (first.stopToken !== 'close_each') {
        throw new Error(`Unclosed {{#each ${tok.value}}}`);
      }
      nodes.push({ kind: 'each', listPath: tok.value, body: first.nodes, emptyBody });
      continue;
    }

    throw new Error(`Unexpected template block tag '${tok.type}'`);
  }

  return { nodes, nextIndex: i };
}
