import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ELOVIRA_ICON_CATALOG } from '@elovira/ui/icons';
import { IconGalleryDevPage } from '../components/IconGalleryDevPage';

const webRoot = resolve(import.meta.dirname, '../../../../');

describe('Dev-Only Icon Preview Gallery', () => {
  it('renders all Batch 1 icons across Light/Dark surfaces and all 3 enterprise sizes', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <IconGalleryDevPage />
      </MemoryRouter>,
    );

    expect(html).toContain('Elovira Proprietary Animated Icon System');
    expect(html).toContain('Light Surface');
    expect(html).toContain('Dark Surface');
    expect(html).toContain('24px');
    expect(html).toContain('36px');
    expect(html).toContain('48px');

    const decodedHtml = html.replace(/&amp;/g, '&');
    for (const item of ELOVIRA_ICON_CATALOG) {
      expect(decodedHtml).toContain(item.label);
      expect(decodedHtml).toContain(`data-icon-key="${item.key}"`);
    }
  });

  it('strictly gates /__dev/icons behind import.meta.env.DEV and never exposes a routes/ file', () => {
    const routerSource = readFileSync(resolve(webRoot, 'src/router/index.tsx'), 'utf8');
    expect(routerSource).toContain('import.meta.env.DEV');
    expect(routerSource).toContain('/__dev/icons');

    expect(existsSync(resolve(webRoot, 'src/routes/__dev'))).toBe(false);
    expect(existsSync(resolve(webRoot, 'src/routes/icon-gallery'))).toBe(false);

    const indexCss = readFileSync(resolve(webRoot, 'src/index.css'), 'utf8');
    expect(indexCss).toContain('@elovira/ui/icons.css');
  });
});
