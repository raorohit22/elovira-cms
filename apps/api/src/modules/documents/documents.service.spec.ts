/**
 * @fileoverview Documents Service Unit Tests
 */

import { DocumentsService } from './documents.service';

describe('DocumentsService (Module 25)', () => {
  let service: DocumentsService;
  const tenantA = 'tenant_docs_a';

  beforeEach(() => {
    service = new DocumentsService();
  });

  it('should render document template with variable substitutions and loops', async () => {
    await service.createTemplate(tenantA, {
      code: 'INVOICE_TEST',
      name: 'Invoice Test',
      format: 'html',
      headerTemplate: '<header>Acme Global</header>',
      footerTemplate: '<footer>Page 1 of 1</footer>',
      content:
        '<h1>Invoice {{invoiceNum}}</h1><p>Customer: {{customerName}}</p><ul>{{#each items}}<li>{{description}}: ${{price}}</li>{{/each}}</ul>',
    });

    const rendered = await service.renderDocument(tenantA, 'INVOICE_TEST', {
      invoiceNum: 'INV-2026-99',
      customerName: 'Wayne Enterprises',
      items: [
        { description: 'Gadget', price: 100 },
        { description: 'Widget', price: 250 },
      ],
    });

    expect(rendered.content).toContain('<header>Acme Global</header>');
    expect(rendered.content).toContain('<h1>Invoice INV-2026-99</h1>');
    expect(rendered.content).toContain('<p>Customer: Wayne Enterprises</p>');
    expect(rendered.content).toContain('<li>Gadget: $100</li>');
    expect(rendered.content).toContain('<li>Widget: $250</li>');
    expect(rendered.content).toContain('<footer>Page 1 of 1</footer>');
  });
});
