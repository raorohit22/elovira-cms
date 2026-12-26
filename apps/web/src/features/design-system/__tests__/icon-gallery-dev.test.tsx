import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ELOVIRA_ICON_CATALOG } from '@elovira/ui/icons';
import { IconGalleryDevPage } from '../components/IconGalleryDevPage';

const webRoot = resolve(import.meta.dirname, '../../../../');

describe('Dev-Only Icon Preview Gallery', () => {
  it('renders all 79 curated icons across Light/Dark surfaces and all 3 enterprise sizes', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <IconGalleryDevPage />
      </MemoryRouter>,
    );

    expect(ELOVIRA_ICON_CATALOG).toHaveLength(79);
    expect(html).toContain('Elovira Proprietary Animated Icon Library');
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
  }, 15_000);

  it('strictly gates /__dev/icons behind DEV or explicit dev build flag and excludes production builds', () => {
    const routerSource = readFileSync(resolve(webRoot, 'src/router/index.tsx'), 'utf8');
    expect(routerSource).toContain('import.meta.env.DEV');
    expect(routerSource).toContain('VITE_ENABLE_DEV_GALLERY');
    expect(routerSource).toContain('/__dev/icons');

    const dockerfile = readFileSync(resolve(webRoot, 'Dockerfile'), 'utf8');
    expect(dockerfile).toContain('ARG VITE_ENABLE_DEV_GALLERY=false');

    const prodCompose = readFileSync(
      resolve(webRoot, '../../docker/compose/compose.production.yml'),
      'utf8',
    );
    expect(prodCompose).not.toContain('VITE_ENABLE_DEV_GALLERY');

    expect(existsSync(resolve(webRoot, 'src/routes/__dev'))).toBe(false);
    expect(existsSync(resolve(webRoot, 'src/routes/icon-gallery'))).toBe(false);

    const indexCss = readFileSync(resolve(webRoot, 'src/index.css'), 'utf8');
    expect(indexCss).toContain('@elovira/ui/icons.css');
  });
});
