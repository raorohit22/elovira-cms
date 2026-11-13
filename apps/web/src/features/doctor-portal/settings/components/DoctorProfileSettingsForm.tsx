/**
 * @file DoctorProfileSettingsForm.tsx
 * @description Doctor personal and clinical profile settings form matching doctors-profile-settings.html.
 *
 * @module features/doctor-portal/settings/components/DoctorProfileSettingsForm
 */

import React, { useState } from "react";
import { Upload, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";

export const DoctorProfileSettingsForm: React.FC = () => {
  const [firstName, setFirstName] = useState("Michael");
  const [lastName, setLastName] = useState("Smith");
  const [email, setEmail] = useState("michael.smith@preclinic.com");
  const [phone, setPhone] = useState("+1 555-019-2834");
  const [designation, setDesignation] = useState("Senior Cardiologist");
  const [department, setDepartment] = useState("Cardiology");
  const [experience, setExperience] = useState("14");
  const [bio, setBio] = useState(
    "Senior Consultant Interventional Cardiologist with extensive clinical expertise in coronary interventions, echocardiography, and preventive cardiology."
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Doctor profile settings saved successfully");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-xs">
      <div>
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
          Basic Information
        </h5>

        {/* Profile Avatar Upload */}
        <div className="flex items-center gap-4 mb-4">
          <img
            src={doctor01}
            alt="Dr. Michael Smith"
            className="w-16 h-16 rounded-full object-cover border-2 border-primary/20 shrink-0"
          />
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => toast.info("Opening photo file picker...")}
                className="h-7 text-xs rounded-xs"
              >
                <Upload className="w-3.5 h-3.5 mr-1" /> Change Photo
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-rose-500 hover:text-rose-600"
              >
                Remove
              </Button>
            </div>
            <p className="text-[11px] text-slate-400 mb-0">
              Allowed JPG, PNG or WEBP. Max size of 2MB.
            </p>
          </div>
        </div>

        {/* Form Inputs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              First Name <span className="text-danger">*</span>
            </label>
            <Input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="h-8 text-xs rounded-xs"
              required
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Last Name <span className="text-danger">*</span>
            </label>
            <Input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="h-8 text-xs rounded-xs"
              required
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Email Address <span className="text-danger">*</span>
            </label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-8 text-xs rounded-xs"
              required
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Phone Number <span className="text-danger">*</span>
            </label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-8 text-xs rounded-xs"
              required
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Designation
            </label>
            <Input
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="h-8 text-xs rounded-xs"
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full h-8 rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 text-xs"
            >
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="Orthopedics">Orthopedics</option>
              <option value="Pediatrics">Pediatrics</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Years of Experience
            </label>
            <Input
              type="number"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="h-8 text-xs rounded-xs"
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Medical License ID
            </label>
            <Input
              value="MED-NY-849302"
              readOnly
              className="h-8 text-xs rounded-xs bg-slate-50 dark:bg-slate-800"
            />
          </div>
        </div>

        <div className="mt-3.5">
          <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
            Biography & Summary
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            className="w-full p-2.5 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 text-xs leading-relaxed"
          />
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
        <Button
          type="submit"
          size="sm"
          className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white shadow-xs"
        >
          <Save className="w-3.5 h-3.5 mr-1" /> Save Changes
        </Button>
      </div>
    </form>
  );
};
