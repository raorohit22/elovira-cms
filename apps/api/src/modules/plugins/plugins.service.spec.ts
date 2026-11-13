/**
 * @fileoverview Plugins Service Unit Tests
 */

import { PluginsService } from './plugins.service';

describe('PluginsService (Module 31)', () => {
  let service: PluginsService;
  const tenantA = 'tenant_plug_a';

  beforeEach(() => {
    service = new PluginsService();
  });

  it('should install, toggle activation, and query extension hooks', async () => {
    const plugin = await service.installPlugin(tenantA, {
      name: 'audit-slack-notifier',
      version: '1.0.0',
      description: 'Dispatches high-risk audit events to Slack channel',
      extensionHooks: ['onSecurityAlert', 'onUserLocked'],
    });

    expect(plugin.id).toBeDefined();
    expect(plugin.status).toBe('installed');

    // Activate plugin
    const activated = await service.togglePlugin(tenantA, plugin.id, true);
    expect(activated.status).toBe('active');
    expect(activated.activatedAt).toBeDefined();

    // Query hooks
    const subscribers = await service.getHookSubscribers(tenantA, 'onSecurityAlert');
    expect(subscribers).toContain('audit-slack-notifier');

    // Disable plugin
    const disabled = await service.togglePlugin(tenantA, plugin.id, false);
    expect(disabled.status).toBe('disabled');

    const subsAfter = await service.getHookSubscribers(tenantA, 'onSecurityAlert');
    expect(subsAfter.length).toBe(0);
  });
});
