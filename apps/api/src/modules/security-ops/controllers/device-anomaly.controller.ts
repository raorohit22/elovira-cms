/**
 * @fileoverview Device Anomaly & Impossible Travel Controller
 * @module modules/security-ops/controllers/device-anomaly.controller
 */

import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DeviceAnomalyService } from '../services/device-anomaly.service';
import { EvaluateDeviceLoginDto } from '../dto/evaluate-device-login.dto';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';

@ApiTags('Security Ops & Device Anomaly')
@ApiBearerAuth()
@Controller('security-ops/devices')
export class DeviceAnomalyController {
  constructor(private readonly anomalyService: DeviceAnomalyService) {}

  @Post('evaluate')
  @RequirePermissions('security_ops:read')
  @ApiOperation({ summary: 'Evaluate device login for novelty and impossible-travel anomalies' })
  evaluateLogin(@CurrentTenant() tenantId: string, @Body() dto: EvaluateDeviceLoginDto) {
    return this.anomalyService.evaluateLogin(tenantId, dto);
  }
}
