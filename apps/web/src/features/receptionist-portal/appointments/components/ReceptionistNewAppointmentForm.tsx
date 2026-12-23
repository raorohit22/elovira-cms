/**
 * @file ReceptionistNewAppointmentForm.tsx
 * @description Live front-desk appointment booking form (RHF + Zod) backed by /clinic/appointments.
 * @module features/receptionist-portal/appointments/components/ReceptionistNewAppointmentForm
 */

import React, { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, CalendarPlus, Loader2 } from "lucide-react";

import {
  Card,
  CardContent,
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  toast,
  Label,
} from "@elovira/ui";
import { usePatients } from "@/lib/hooks/use-patients";
import { useDoctors } from "@/lib/hooks/use-doctors";
import { useCreateAppointment } from "@/lib/hooks/use-appointments";
import type { ApiError } from "@/lib/api-client";

const bookingSchema = z.object({
  patientId: z.string().min(1, "Select a registered patient"),
  practitionerId: z.string().min(1, "Select an attending doctor"),
  appointmentType: z.enum(["CONSULTATION", "FOLLOW_UP", "TELEHEALTH", "EMERGENCY"]),
  date: z.string().min(4, "Date is required"),
  time: z.string().min(4, "Time slot is required"),
  durationMinutes: z.coerce.number().min(5).max(120),
  reason: z.string().optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export const ReceptionistNewAppointmentForm: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedPatientId = searchParams.get("patientId") || "";
  const { data: patients = [], isLoading: loadingPatients } = usePatients(1, 100);
  const { data: doctors = [], isLoading: loadingDoctors } = useDoctors(1, 100);
  const createAppointment = useCreateAppointment();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema) as never,
    defaultValues: {
      patientId: "",
      practitionerId: "",
      appointmentType: "CONSULTATION",
      date: new Date().toISOString().slice(0, 10),
      time: "10:00",
      durationMinutes: 20,
      reason: "",
    },
  });

  const patientIdVal = useWatch({ control, name: "patientId" });
  const practitionerIdVal = useWatch({ control, name: "practitionerId" });
  const appointmentType = useWatch({ control, name: "appointmentType" });

  useEffect(() => {
    if (requestedPatientId && patients.some((p) => p.id === requestedPatientId)) {
      if (patientIdVal !== requestedPatientId) {
        setValue("patientId", requestedPatientId);
      }
      return;
    }
    if (!patientIdVal && patients.length > 0) {
      setValue("patientId", patients[0].id);
    }
  }, [patients, patientIdVal, requestedPatientId, setValue]);

  useEffect(() => {
    if (!practitionerIdVal && doctors.length > 0) {
      setValue("practitionerId", doctors[0].id);
    }
  }, [doctors, practitionerIdVal, setValue]);

  const onSubmit = async (values: BookingFormValues) => {
    const startTimeIso = `${values.date}T${values.time}:00.000Z`;
    try {
      const created = await createAppointment.mutateAsync({
        patientId: values.patientId,
        practitionerId: values.practitionerId,
        appointmentType: values.appointmentType,
        startTime: startTimeIso,
        durationMinutes: values.durationMinutes,
        reason: values.reason?.trim() || undefined,
      });
      toast.success(`Appointment ${created.appointmentNumber} booked successfully`);
      navigate("/receptionist-appointments");
    } catch (err) {
      const apiErr = err as ApiError;
      const msg = Array.isArray(apiErr?.message) ? apiErr.message.join(", ") : apiErr?.message;
      toast.error(msg || "Unable to schedule appointment");
    }
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto elovira-flow-container">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="icon-xs" className="h-8 w-8 text-muted-foreground">
            <Link to="/receptionist-appointments">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-lg font-bold text-foreground">New Appointment</h1>
            <p className="text-xs text-muted-foreground">
              Schedule a clinic consultation slot with real-time collision validation
            </p>
          </div>
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
        <CardContent className="p-6">
          {loadingPatients || loadingDoctors ? (
            <div className="py-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading patients & doctor directory...
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold text-foreground mb-1 block">Patient *</Label>
                  <Select
                    value={patientIdVal || undefined}
                    onValueChange={(value) => setValue("patientId", value, { shouldValidate: true })}
                    disabled={patients.length === 0}
                  >
                    <SelectTrigger className="w-full h-9 text-xs rounded-xs">
                      <SelectValue placeholder={loadingPatients ? "Loading patients..." : "Select patient..."} />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.firstName} {p.lastName} ({p.mrn})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.patientId && <p className="text-[11px] text-rose-500 mt-1">{errors.patientId.message}</p>}
                </div>

                <div>
                  <Label className="text-xs font-semibold text-foreground mb-1 block">Attending Doctor *</Label>
                  <Select
                    value={practitionerIdVal || undefined}
                    onValueChange={(value) => setValue("practitionerId", value, { shouldValidate: true })}
                    disabled={doctors.length === 0}
                  >
                    <SelectTrigger className="w-full h-9 text-xs rounded-xs">
                      <SelectValue placeholder={loadingDoctors ? "Loading doctors..." : "Select doctor..."} />
                    </SelectTrigger>
                    <SelectContent>
                      {doctors.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          Dr. {d.firstName} {d.lastName} — {d.specialty}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.practitionerId && <p className="text-[11px] text-rose-500 mt-1">{errors.practitionerId.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <Label className="text-xs font-semibold text-foreground mb-1 block">Visit Type</Label>
                  <Select
                    value={appointmentType}
                    onValueChange={(value) =>
                      setValue(
                        "appointmentType",
                        value as "CONSULTATION" | "FOLLOW_UP" | "TELEHEALTH" | "EMERGENCY",
                        { shouldValidate: true },
                      )
                    }
                  >
                    <SelectTrigger className="w-full h-9 text-xs rounded-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CONSULTATION">In-Person Consultation</SelectItem>
                      <SelectItem value="FOLLOW_UP">Follow-Up</SelectItem>
                      <SelectItem value="TELEHEALTH">Telehealth Video</SelectItem>
                      <SelectItem value="EMERGENCY">Urgent Priority</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs font-semibold text-foreground mb-1 block">Date *</Label>
                  <Input type="date" {...register("date")} className="h-9 text-xs rounded-xs" />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-foreground mb-1 block">Time *</Label>
                  <Input type="time" {...register("time")} className="h-9 text-xs rounded-xs" />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-foreground mb-1 block">Duration (min)</Label>
                  <Input type="number" min={5} max={120} {...register("durationMinutes")} className="h-9 text-xs rounded-xs" />
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold text-foreground mb-1 block">Reason / Clinical Notes</Label>
                <Textarea
                  {...register("reason")}
                  placeholder="Enter visit reason, symptoms, or referral notes..."
                  rows={3}
                  className="text-xs rounded-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button asChild variant="outline" size="sm" className="h-8 text-xs rounded-xs">
                  <Link to="/receptionist-appointments">Cancel</Link>
                </Button>
                <Button type="submit" size="sm" disabled={isSubmitting} className="h-8 text-xs rounded-xs bg-primary text-white">
                  <CalendarPlus className="w-3.5 h-3.5 mr-1.5" />
                  {isSubmitting ? "Booking..." : "Save Appointment"}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
