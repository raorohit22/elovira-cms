import { Controller, Get, Post, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 04. Appointments')
@ApiBearerAuth()
@Controller('clinic/appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @RequirePermissions('appointments:write')
  @ApiOperation({ summary: 'Schedule a patient appointment with collision prevention' })
  @ApiResponse({ status: 201, description: 'Appointment booked successfully' })
  @ApiResponse({ status: 409, description: 'Doctor is already booked for this requested time slot' })
  async create(@Body() dto: CreateAppointmentDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.appointmentsService.createAppointment(tenantId, dto);
  }

  @Get()
  @RequirePermissions('appointments:read')
  @ApiOperation({ summary: 'List scheduled appointments with doctor/patient/date filters' })
  async list(
    @Query('patientId') patientId?: string,
    @Query('practitionerId') practitionerId?: string,
    @Query('date') date?: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.appointmentsService.listAppointments(tenantId, { patientId, practitionerId, date });
  }

  @Post(':id/cancel')
  @RequirePermissions('appointments:write')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel an appointment with a cancellation reason' })
  async cancel(@Param('id') id: string, @Body('reason') reason: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return { success: await this.appointmentsService.cancelAppointment(tenantId, id, reason || 'Cancelled by clinic') };
  }
}
