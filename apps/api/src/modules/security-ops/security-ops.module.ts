/**
 * @fileoverview Security Ops, Network IP Access Control & Threat Detection Module (Module 37)
 * @module modules/security-ops/security-ops.module
 */

import { Global, Module } from '@nestjs/common';
import { DeviceAnomalyController } from './controllers/device-anomaly.controller';
import { SecurityCenterController } from './controllers/security-center.controller';
import { SecurityActivityRepository } from './repositories/security-activity.repository';
import { SecurityDirectoryRepository } from './repositories/security-directory.repository';
import { SecurityIpPolicyRepository } from './repositories/security-ip-policy.repository';
import { SecurityOpsController } from './security-ops.controller';
import { SecurityOpsService } from './security-ops.service';
import { DeviceAnomalyService } from './services/device-anomaly.service';
import { EncryptionService } from './services/encryption.service';
import { NetworkAccessService } from './services/network-access.service';
import { SecurityCenterService } from './services/security-center.service';
import { ThreatDetectionService } from './services/threat-detection.service';

@Global()
@Module({
  controllers: [SecurityOpsController, DeviceAnomalyController, SecurityCenterController],
  providers: [
    SecurityIpPolicyRepository,
    SecurityActivityRepository,
    SecurityDirectoryRepository,
    ThreatDetectionService,
    NetworkAccessService,
    SecurityCenterService,
    SecurityOpsService,
    DeviceAnomalyService,
    EncryptionService,
  ],
  exports: [
    SecurityIpPolicyRepository,
    SecurityActivityRepository,
    SecurityDirectoryRepository,
    ThreatDetectionService,
    NetworkAccessService,
    SecurityCenterService,
    SecurityOpsService,
    DeviceAnomalyService,
    EncryptionService,
  ],
})
export class SecurityOpsModule {}
