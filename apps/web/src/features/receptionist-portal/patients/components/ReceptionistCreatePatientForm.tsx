/**
 * @file ReceptionistCreatePatientForm.tsx
 * @description Patient onboarding & registration form matching receptionist-create-patient.html.
 *
 * @module features/receptionist-portal/patients/components/ReceptionistCreatePatientForm
 */

import React, { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, UserPlus, Camera } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export const ReceptionistCreatePatientForm: React.FC = () => {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [doctor, setDoctor] = useState("Dr. Mick Thompson");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("Male");
  const [address, setAddress] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !phone.trim()) {
      toast.error("Please fill in required patient fields.");
      return;
    }
    toast.success(`Patient ${firstName} ${lastName} registered successfully!`);
    navigate({ to: "/receptionist-patients" });
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="ghost"
            size="icon-xs"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <Link to="/receptionist-patients">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-lg font-bold text-foreground">Register Patient</h1>
            <p className="text-xs text-muted-foreground">
              Intake and register a new patient into the clinic health record system
            </p>
          </div>
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Avatar upload placeholder */}
            <div className="flex items-center gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="h-16 w-16 rounded-full bg-slate-100 dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-muted-foreground cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                <Camera className="h-5 w-5 mb-0.5" />
                <span className="text-[9px]">Photo</span>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-foreground">Patient Photo</h4>
                <p className="text-[11px] text-muted-foreground m-0">Upload JPG or PNG (max. 2MB)</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  First Name <span className="text-destructive">*</span>
                </label>
                <Input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Alberto"
                  className="h-8 text-xs rounded-xs"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Last Name <span className="text-destructive">*</span>
                </label>
                <Input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="e.g. Ripley"
                  className="h-8 text-xs rounded-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Phone Number <span className="text-destructive">*</span>
                </label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 123 4567"
                  className="h-8 text-xs rounded-xs"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="patient@example.com"
                  className="h-8 text-xs rounded-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Primary Doctor
                </label>
                <Select value={doctor} onValueChange={setDoctor}>
                  <SelectTrigger className="h-8 text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Dr. Mick Thompson">Dr. Mick Thompson</SelectItem>
                    <SelectItem value="Dr. Sarah Johnson">Dr. Sarah Johnson</SelectItem>
                    <SelectItem value="Dr. Emily Carter">Dr. Emily Carter</SelectItem>
                    <SelectItem value="Dr. David Lee">Dr. David Lee</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Date of Birth
                </label>
                <Input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="h-8 text-xs rounded-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Gender
                </label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger className="h-8 text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Residential Address
                </label>
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, City, State"
                  className="h-8 text-xs rounded-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Emergency Contact (Name & Phone)
                </label>
                <Input
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="Contact person and number"
                  className="h-8 text-xs rounded-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-8 text-xs rounded-xs"
              >
                <Link to="/receptionist-patients">Cancel</Link>
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 text-xs rounded-xs bg-primary text-white hover:bg-primary/95"
              >
                <UserPlus className="h-3.5 w-3.5 mr-1" />
                Complete Registration
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
