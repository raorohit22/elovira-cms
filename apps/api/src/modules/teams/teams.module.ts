/**
 * @fileoverview User, Team & Membership Management Module (Module 2)
 * @module modules/teams/teams.module
 */

import { Module } from '@nestjs/common';
import { TeamsService } from './teams.service';
import { TeamsController } from './teams.controller';

@Module({
  controllers: [TeamsController],
  providers: [TeamsService],
  exports: [TeamsService],
})
export class TeamsModule {}
