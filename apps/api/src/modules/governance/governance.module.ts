/**
 * @fileoverview Privacy, Data Governance & Compliance Module (Module 27)
 * @module modules/governance/governance.module
 * @description
 * Bundles consent management, Subject Access Requests, and data anonymization processors.
 */

import { Module } from '@nestjs/common';
import { GovernanceService } from './governance.service';
import { GovernanceController } from './governance.controller';

@Module({
  controllers: [GovernanceController],
  providers: [GovernanceService],
  exports: [GovernanceService],
})
export class GovernanceModule {}
