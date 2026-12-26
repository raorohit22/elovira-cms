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
  FormField,
  FormGrid,
  FormSection,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  StickyFormFooter,
  Textarea,
  toast,
  Button,
} from "@elovira/ui";
import { DependentMasterSelect } from "@/features/masters/components/DependentMasterSelect";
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
  const bloodGroup = useWatch({ control, name: "bloodGroup" });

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
    <div className="w-full space-y-[var(--density-section-gap,0.75rem)] max-w-5xl mx-auto elovira-flow-container">
      <div className="flex items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm" className="px-2 text-xs font-semibold text-muted-foreground">
          <Link to={backTo}>
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Patients
          </Link>
        </Button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-[var(--density-section-gap,0.75rem)]">
        <FormSection
          title={
            <span className="flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-primary" />
              {title || (isEditMode ? "Update Patient Demographics" : "Patient Demographics & Identity")}
            </span>
          }
          description={subtitle || "Core patient identity and primary clinical contact details."}
        >
          <FormGrid columns={3}>
            <FormField label="First Name" required error={errors.firstName?.message}>
              <Input {...register("firstName")} placeholder="First name" />
            </FormField>
            <FormField label="Last Name" required error={errors.lastName?.message}>
              <Input {...register("lastName")} placeholder="Last name" />
            </FormField>
            <FormField label="Date of Birth" required error={errors.dateOfBirth?.message}>
              <Input type="date" {...register("dateOfBirth")} />
            </FormField>
            <FormField label="Gender" required>
              <Select
                value={gender || "UNKNOWN"}
                onValueChange={(value) =>
                  setValue("gender", value as PatientFormValues["gender"], {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MALE">Male</SelectItem>
                  <SelectItem value="FEMALE">Female</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                  <SelectItem value="UNKNOWN">Prefer not to disclose</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Phone Number" required error={errors.phone?.message}>
              <Input {...register("phone")} placeholder="+1 555 234 5678" />
            </FormField>
            <FormField label="Email Address" error={errors.email?.message}>
              <Input type="email" {...register("email")} placeholder="patient@example.com" />
            </FormField>
            <FormField label="Blood Group">
              <DependentMasterSelect
                tableKey="BLOOD_GROUPS"
                value={bloodGroup || ""}
                onValueChange={(value) => setValue("bloodGroup", value)}
                placeholder="Select blood group"
              />
            </FormField>
            <FormField label="City">
              <Input {...register("city")} placeholder="City" />
            </FormField>
            <FormField label="Street Address" className="sm:col-span-2 lg:col-span-3">
              <Textarea {...register("address")} placeholder="Street address, apartment/suite" rows={2} />
            </FormField>
          </FormGrid>
        </FormSection>

        <FormSection
          title="Emergency Contact & Next of Kin"
          description="Optional secondary contact details for urgent escalation."
          collapsible
          defaultOpen={isEditMode}
        >
          <FormGrid columns={3}>
            <FormField label="Emergency Contact Name">
              <Input {...register("emergencyContactName")} placeholder="Contact full name" />
            </FormField>
            <FormField label="Emergency Phone">
              <Input {...register("emergencyContactPhone")} placeholder="+1 555 000 0000" />
            </FormField>
            <FormField label="Relationship">
              <Input {...register("emergencyContactRelation")} placeholder="Spouse / Parent" />
            </FormField>
          </FormGrid>
        </FormSection>

        <StickyFormFooter statusText="All required clinical fields marked with *">
          <Button asChild type="button" variant="outline" size="sm">
            <Link to={backTo}>Cancel</Link>
          </Button>
          <Button type="submit" size="sm" disabled={isSubmitting}>
            <Save className="w-4 h-4 mr-1.5" />
            {isSubmitting ? "Saving..." : isEditMode ? "Update Patient" : "Save Patient"}
          </Button>
        </StickyFormFooter>
      </form>
    </div>
  );
};
