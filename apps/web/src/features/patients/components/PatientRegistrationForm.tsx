/**
 * @fileoverview Shared Enterprise Patient Registration & Edit Form (React Hook Form + Zod)
 * @module features/patients/components/PatientRegistrationForm
 */

import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ChevronLeft, Loader2, Save, UserPlus } from "lucide-react";
import {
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
import {
  useCreatePatient,
  usePatient,
  useUpdatePatient,
  type Patient,
} from "@/lib/hooks/use-patients";
import type { ApiError } from "@/lib/api-client";

const patientSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  dateOfBirth: z.string().min(4, "Date of birth is required"),
  gender: z.enum(["MALE", "FEMALE", "OTHER", "UNKNOWN"]),
  bloodGroup: z.string().optional(),
  phone: z.string().trim().min(5, "Valid phone number is required"),
  email: z.union([z.string().email("Invalid email address"), z.literal("")]).optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  emergencyContactRelation: z.string().optional(),
});

type PatientFormValues = z.infer<typeof patientSchema>;

interface PatientRegistrationFormProps {
  patientId?: string;
  backTo: "/clinic/patients" | "/receptionist-patients";
  title?: string;
  subtitle?: string;
}

function getApiErrorMessage(err: unknown, fallback: string): string {
  const apiErr = err as ApiError;
  if (Array.isArray(apiErr?.message)) return apiErr.message.join(", ");
  return apiErr?.message || fallback;
}

function toDefaults(patient?: Patient): PatientFormValues {
  return {
    firstName: patient?.firstName || "",
    lastName: patient?.lastName || "",
    dateOfBirth: patient?.dateOfBirth || "1990-01-01",
    gender: patient?.gender || "MALE",
    bloodGroup: patient?.bloodGroup || "",
    phone: patient?.phone || "",
    email: patient?.email || "",
    address: patient?.address || "",
    city: patient?.city || "",
    emergencyContactName: patient?.emergencyContactName || "",
    emergencyContactPhone: patient?.emergencyContactPhone || "",
    emergencyContactRelation: patient?.emergencyContactRelation || "",
  };
}

export const PatientRegistrationForm: React.FC<PatientRegistrationFormProps> = ({
  patientId,
  backTo,
  title,
  subtitle,
}) => {
  const navigate = useNavigate();
  const isEditMode = Boolean(patientId);
  const { data: existingPatient, isLoading: loadingPatient } = usePatient(patientId || "");
  const createMutation = useCreatePatient();
  const updateMutation = useUpdatePatient(patientId || "");

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(patientSchema),
    defaultValues: toDefaults(),
  });

  const gender = useWatch({ control, name: "gender" });

  useEffect(() => {
    if (existingPatient) {
      reset(toDefaults(existingPatient));
    }
  }, [existingPatient, reset]);

  const onSubmit = async (values: PatientFormValues) => {
    const cleanPayload = {
      firstName: values.firstName,
      lastName: values.lastName,
      dateOfBirth: values.dateOfBirth,
      gender: values.gender,
      phone: values.phone,
      bloodGroup: values.bloodGroup?.trim() || undefined,
      email: values.email?.trim() || undefined,
      address: values.address?.trim() || undefined,
      city: values.city?.trim() || undefined,
      emergencyContactName: values.emergencyContactName?.trim() || undefined,
      emergencyContactPhone: values.emergencyContactPhone?.trim() || undefined,
      emergencyContactRelation: values.emergencyContactRelation?.trim() || undefined,
    };

    try {
      if (isEditMode && patientId) {
        await updateMutation.mutateAsync(cleanPayload);
        toast.success(`Patient ${values.firstName} ${values.lastName} updated`);
      } else {
        const created = await createMutation.mutateAsync(cleanPayload);
        toast.success(`Patient ${created.firstName} ${created.lastName} registered (${created.mrn})`);
      }
      navigate(backTo);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to save patient record"));
    }
  };

  if (isEditMode && loadingPatient) {
    return (
      <div className="flex items-center justify-center py-12 text-xs text-muted-foreground gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-primary" />
        Loading patient profile...
      </div>
    );
  }

  return (
    <div className="w-full space-y-4 max-w-4xl mx-auto">
      <div>
        <Button asChild variant="ghost" size="sm" className="rounded-sm h-8 px-2 text-xs font-semibold text-slate-500">
          <Link to={backTo}>
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Patients
          </Link>
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-xs p-5 sm:p-6">
        <div className="flex items-center gap-2 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
          <UserPlus className="w-5 h-5 text-primary" />
          <div>
            <h5 className="font-semibold text-slate-900 dark:text-slate-100 text-base m-0">
              {title || (isEditMode ? "Update Patient Demographics" : "Patient Registration Form")}
            </h5>
            {subtitle && <p className="text-xs text-muted-foreground m-0 mt-0.5">{subtitle}</p>}
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="block text-xs font-medium mb-1">First Name *</Label>
              <Input {...register("firstName")} placeholder="First name" className="h-9 text-xs rounded-sm" />
              {errors.firstName && <p className="text-[11px] text-rose-500 mt-1">{errors.firstName.message}</p>}
            </div>
            <div>
              <Label className="block text-xs font-medium mb-1">Last Name *</Label>
              <Input {...register("lastName")} placeholder="Last name" className="h-9 text-xs rounded-sm" />
              {errors.lastName && <p className="text-[11px] text-rose-500 mt-1">{errors.lastName.message}</p>}
            </div>
            <div>
              <Label className="block text-xs font-medium mb-1">Date of Birth *</Label>
              <Input type="date" {...register("dateOfBirth")} className="h-9 text-xs rounded-sm" />
              {errors.dateOfBirth && <p className="text-[11px] text-rose-500 mt-1">{errors.dateOfBirth.message}</p>}
            </div>
            <div>
              <Label className="block text-xs font-medium mb-1">Gender *</Label>
              <Select
                value={gender || "UNKNOWN"}
                onValueChange={(value) =>
                  setValue("gender", value as PatientFormValues["gender"], {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="w-full h-9 text-xs rounded-sm">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MALE">Male</SelectItem>
                  <SelectItem value="FEMALE">Female</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                  <SelectItem value="UNKNOWN">Prefer not to disclose</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="block text-xs font-medium mb-1">Phone Number *</Label>
              <Input {...register("phone")} placeholder="+1 555 234 5678" className="h-9 text-xs rounded-sm" />
              {errors.phone && <p className="text-[11px] text-rose-500 mt-1">{errors.phone.message}</p>}
            </div>
            <div>
              <Label className="block text-xs font-medium mb-1">Email Address</Label>
              <Input type="email" {...register("email")} placeholder="patient@example.com" className="h-9 text-xs rounded-sm" />
              {errors.email && <p className="text-[11px] text-rose-500 mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <Label className="block text-xs font-medium mb-1">Blood Group</Label>
              <Input {...register("bloodGroup")} placeholder="O+, A-, B+..." className="h-9 text-xs rounded-sm" />
            </div>
            <div>
              <Label className="block text-xs font-medium mb-1">City</Label>
              <Input {...register("city")} placeholder="City" className="h-9 text-xs rounded-sm" />
            </div>
          </div>

          <div>
            <Label className="block text-xs font-medium mb-1">Street Address</Label>
            <Textarea {...register("address")} placeholder="Street address, apartment/suite" rows={2} className="text-xs rounded-sm" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <Label className="block text-xs font-medium mb-1">Emergency Contact Name</Label>
              <Input {...register("emergencyContactName")} placeholder="Contact full name" className="h-9 text-xs rounded-sm" />
            </div>
            <div>
              <Label className="block text-xs font-medium mb-1">Emergency Phone</Label>
              <Input {...register("emergencyContactPhone")} placeholder="+1 555 000 0000" className="h-9 text-xs rounded-sm" />
            </div>
            <div>
              <Label className="block text-xs font-medium mb-1">Relationship</Label>
              <Input {...register("emergencyContactRelation")} placeholder="Spouse / Parent" className="h-9 text-xs rounded-sm" />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button asChild type="button" variant="outline" size="sm" className="rounded-sm">
              <Link to={backTo}>Cancel</Link>
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting} className="rounded-sm bg-primary text-white">
              <Save className="w-4 h-4 mr-1.5" />
              {isSubmitting ? "Saving..." : isEditMode ? "Update Patient" : "Save Patient"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
