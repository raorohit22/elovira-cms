/**
 * @fileoverview Security Ops & Device Anomaly Threat Detection Module (Module 37)
 * @module modules/security-ops/security-ops.module
 */

import { Global, Module } from '@nestjs/common';
import { SecurityOpsService } from './security-ops.service';
import { SecurityOpsController } from './security-ops.controller';
import { DeviceAnomalyService } from './services/device-anomaly.service';
import { DeviceAnomalyController } from './controllers/device-anomaly.controller';
import { EncryptionService } from './services/encryption.service';

@Global()
@Module({
  controllers: [SecurityOpsController, DeviceAnomalyController],
  providers: [SecurityOpsService, DeviceAnomalyService, EncryptionService],
  exports: [SecurityOpsService, DeviceAnomalyService, EncryptionService],
})
export class SecurityOpsModule {}
