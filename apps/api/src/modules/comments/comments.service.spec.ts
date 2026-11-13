/**
 * @fileoverview Comments Service Unit Tests
 */

import { CommentsService } from './comments.service';

describe('CommentsService (Module 33)', () => {
  let service: CommentsService;
  const tenantA = 'tenant_cmt_a';

  beforeEach(() => {
    service = new CommentsService();
  });

  it('should post comments, parse @mentions, and retrieve chronological list', async () => {
    const comment = await service.createComment(tenantA, 'usr_author', {
      entityType: 'Invoice',
      entityId: 'inv_100',
      content: 'Hey @sarah and @alex.smith, please review discount code',
      isInternal: true,
      tags: ['discount', 'review'],
    });

    expect(comment.id).toBeDefined();
    expect(comment.mentions).toEqual(['sarah', 'alex.smith']);
    expect(comment.isInternal).toBe(true);

    const list = await service.getComments(tenantA, 'Invoice', 'inv_100');
    expect(list.length).toBe(1);
    expect(list[0].id).toBe(comment.id);
  });

  it('should create and list categorization tags', async () => {
    await service.createTag(tenantA, {
      name: 'critical',
      color: '#dc2626',
    });

    const tags = await service.listTags(tenantA);
    expect(tags.length).toBe(1);
    expect(tags[0].name).toBe('critical');
    expect(tags[0].color).toBe('#dc2626');
  });
});
