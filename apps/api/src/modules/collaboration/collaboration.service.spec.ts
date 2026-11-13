/**
 * @fileoverview Unit Test Suite for CollaborationService (Module 36)
 * @module modules/collaboration/collaboration.service.spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { CollaborationService } from './collaboration.service';

describe('CollaborationService (Module 36)', () => {
  let service: CollaborationService;
  const tenantId = 'tenant_enterprise_01';
  const authorId = 'usr_engineer01';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CollaborationService],
    }).compile();

    service = module.get<CollaborationService>(CollaborationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Threaded Comments & @Mentions Parsing', () => {
    it('should add comment and automatically parse @user mentions', async () => {
      const comment = await service.addComment(
        {
          recordType: 'Task',
          recordId: 'task_1001',
          content: 'Hey @usr_alice and @usr_bob, please check this PR!',
        },
        authorId,
        tenantId,
      );

      expect(comment.id).toMatch(/^cmt_/);
      expect(comment.mentions).toHaveLength(2);
      expect(comment.mentions).toContain('usr_alice');
      expect(comment.mentions).toContain('usr_bob');

      // Verify activity feed event was recorded
      const feed = await service.getRecordActivityFeed('Task', 'task_1001', tenantId);
      expect(feed).toHaveLength(1);
      expect(feed[0].eventType).toBe('comment_added');
    });

    it('should filter internal notes when requested', async () => {
      await service.addComment(
        {
          recordType: 'Invoice',
          recordId: 'inv_500',
          content: 'Public customer note',
          isInternal: false,
        },
        authorId,
        tenantId,
      );

      await service.addComment(
        {
          recordType: 'Invoice',
          recordId: 'inv_500',
          content: 'Internal confidential fraud check note',
          isInternal: true,
        },
        authorId,
        tenantId,
      );

      const allComments = await service.getRecordComments('Invoice', 'inv_500', tenantId, true);
      expect(allComments).toHaveLength(2);

      const publicOnly = await service.getRecordComments('Invoice', 'inv_500', tenantId, false);
      expect(publicOnly).toHaveLength(1);
      expect(publicOnly[0].content).toBe('Public customer note');
    });
  });

  describe('Emoji Reactions', () => {
    it('should add and remove emoji reactions', async () => {
      const comment = await service.addComment(
        {
          recordType: 'Task',
          recordId: 'task_2002',
          content: 'Deployment completed successfully!',
        },
        authorId,
        tenantId,
      );

      const withReaction = await service.addReaction(
        comment.id,
        'rocket',
        'usr_lead01',
        tenantId,
      );
      expect(withReaction.reactions).toHaveLength(1);
      expect(withReaction.reactions[0].emoji).toBe('rocket');

      const removed = await service.removeReaction(
        comment.id,
        'rocket',
        'usr_lead01',
        tenantId,
      );
      expect(removed.reactions).toHaveLength(0);
    });
  });
});
