/**
 * Clinic Create Patient Route Orchestrator
 *
 * Route endpoint (`/clinic/patients/create-patient`):
 * - Onboards new clinical patients matching `create-patient.html`.
 * - Provides demographic, contact, and primary physician assignment.
 * - Bridges validation and navigation back to the patient directory.
 *
 * @module routes/clinic/patients/create-patient
 */

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft, UserPlus, Check, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { INITIAL_DOCTORS } from "@/features/doctors/services/doctorData";

export const Route = createFileRoute("/clinic/patients/create-patient")({
  component: CreatePatientPage,
});

/**
 * CreatePatientPage Component
 *
 * Page wrapper for registering or updating patient records.
 */
function CreatePatientPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    doctorId: INITIAL_DOCTORS[0]?.id || "doc-001",
    dob: "",
    gender: "Male",
    address: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName) {
      alert("Please provide the patient's first and last name.");
      return;
    }
    alert(`Patient "${formData.firstName} ${formData.lastName}" registered successfully!`);
    navigate({ to: "/clinic/patients" });
  };

  const handleCancel = () => {
    navigate({ to: "/clinic/patients" });
  };

  return (
    <div className="w-full space-y-4 max-w-4xl mx-auto">
      {/* Back Navigation */}
      <div>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="rounded-sm h-8 px-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-primary transition-colors"
        >
          <Link to="/clinic/patients">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Patients
          </Link>
        </Button>
      </div>

      {/* Main Registration Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-xs p-5 sm:p-6">
        <div className="flex items-center gap-2 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
          <UserPlus className="w-5 h-5 text-primary" />
          <h5 className="font-semibold text-slate-900 dark:text-slate-100 text-base m-0">
            Patient Registration Form
          </h5>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* First Name */}
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                First Name <span className="text-rose-500">*</span>
              </label>
              <Input
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                placeholder="e.g. Alberto"
                className="rounded-sm h-9 text-xs"
              />
            </div>

            {/* Last Name */}
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Last Name <span className="text-rose-500">*</span>
              </label>
              <Input
                required
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="e.g. Ripley"
                className="rounded-sm h-9 text-xs"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <Input
                required
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="e.g. +1 41245 54132"
                className="rounded-sm h-9 text-xs"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g. patient@example.com"
                className="rounded-sm h-9 text-xs"
              />
            </div>

            {/* Attending Physician */}
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Primary Doctor <span className="text-rose-500">*</span>
              </label>
              <Select
                value={formData.doctorId}
                onValueChange={(val) => setFormData({ ...formData, doctorId: val })}
              >
                <SelectTrigger className="rounded-sm h-9 text-xs">
                  <SelectValue placeholder="Select primary doctor" />
                </SelectTrigger>
                <SelectContent className="rounded-sm">
                  {INITIAL_DOCTORS.map((doc) => (
                    <SelectItem key={doc.id} value={doc.id} className="text-xs">
                      {doc.name} ({doc.specialization})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Gender */}
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Gender
              </label>
              <Select
                value={formData.gender}
                onValueChange={(val) => setFormData({ ...formData, gender: val })}
              >
                <SelectTrigger className="rounded-sm h-9 text-xs">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent className="rounded-sm">
                  <SelectItem value="Male" className="text-xs">Male</SelectItem>
                  <SelectItem value="Female" className="text-xs">Female</SelectItem>
                  <SelectItem value="Other" className="text-xs">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Residential Address
            </label>
            <Textarea
              rows={3}
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="e.g. 4150 Hiney Road, Las Vegas, NV 89109"
              className="rounded-sm text-xs resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCancel}
              className="rounded-sm h-8 text-xs font-normal"
            >
              <X className="w-3.5 h-3.5 mr-1" />
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="rounded-sm bg-primary hover:bg-primary-hover text-white h-8 text-xs font-medium"
            >
              <Check className="w-3.5 h-3.5 mr-1" />
              Save Patient
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreatePatientPage;
