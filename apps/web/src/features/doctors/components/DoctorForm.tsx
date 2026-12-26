/**
 * Clinical Doctor Onboarding & Editing Form Component
 *
 * Implements full doctor profile editor matching preclinic `add-doctor.html` and `edit-doctor.html`:
 * - Fully built using shadcn/ui Card, CardHeader, CardTitle, CardContent, CardFooter,
 *   Avatar, Input, Label, Select, Switch, Textarea, and Button components.
 * - Integrates DatePicker for Date of Birth (DOB) and TimePicker for daily working hours.
 * - Avatar photo preview and upload simulator with shadcn Avatar.
 * - Essential contact & credential fields: Name, Phone, Email, DOB, Experience, License Number.
 * - Department and clinical designation select fields using shadcn Select.
 * - Spoken blood group and gender selection with shadcn Select.
 * - Clinical biography text area using shadcn Textarea.
 * - Working hours & schedule time using TimePicker components.
 * - Clinic feature status toggle using shadcn Switch.
 * - Practice address information: Address 1, Address 2, Country, City.
 * - Cohesive enterprise styling adhering to `rounded-sm` and `shadow-xs`.
 *
 * @module features/doctors/components/DoctorForm
 */

import React, { useState } from "react";
import { Camera, ArrowLeft, Save, X, Clock } from "lucide-react";
import { Link } from "react-router";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  Avatar,
  AvatarImage,
  AvatarFallback,
  Button,
  Input,
  Label,
  Textarea,
  Switch,
  DatePicker,
  TimePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import type { Doctor, DoctorSpecialization } from "../types/doctor";
import {
  mergeCurrentOption,
  useBloodGroupOptions,
  useDepartmentOptions,
  useQualificationOptions,
  useSpecializationOptions,
} from "@/lib/hooks/use-master-options";
import { useGeographicCities, useGeographicCountries } from "@/lib/hooks/use-geographic";

export interface DoctorFormProps {
  initialDoctor?: Partial<Doctor>;
  mode: "create" | "edit";
  onSubmit: (values: Partial<Doctor>) => void;
  onCancel?: () => void;
}

/**
 * DoctorForm Component
 *
 * Robust, accessible form supporting creation and modification of clinical doctor records.
 */
export const DoctorForm: React.FC<DoctorFormProps> = ({
  initialDoctor,
  mode,
  onSubmit,
  onCancel,
}) => {
  const [name, setName] = useState(initialDoctor?.name || "");
  const [email, setEmail] = useState(initialDoctor?.email || "");
  const [phone, setPhone] = useState(initialDoctor?.phone || "");
  const [department, setDepartment] = useState(initialDoctor?.department || "");
  const [specialization, setSpecialization] = useState<DoctorSpecialization | "">(
    initialDoctor?.specialization || ""
  );
  const [qualification, setQualification] = useState(initialDoctor?.qualification || "");
  const [clinic, setClinic] = useState(initialDoctor?.clinic || "");
  const [consultationFee, setConsultationFee] = useState(
    initialDoctor?.consultationFee ?? 0
  );
  const [experience, setExperience] = useState(initialDoctor?.experience || "");
  const [dob, setDob] = useState(initialDoctor?.dob || "");
  const [dobDate, setDobDate] = useState<Date | undefined>(() => {
    if (!initialDoctor?.dob) return undefined;
    const d = new Date(initialDoctor.dob);
    return isNaN(d.getTime()) ? undefined : d;
  });
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [sessionType, setSessionType] = useState("Full Day");

  const [licenseNumber, setLicenseNumber] = useState(initialDoctor?.licenseNumber || "");
  const [bloodGroup, setBloodGroup] = useState(initialDoctor?.bloodGroup || "");
  const [gender, setGender] = useState(initialDoctor?.gender || "");
  const [bio, setBio] = useState(initialDoctor?.bio || "");
  const [featured, setFeatured] = useState(true);
  const [address1, setAddress1] = useState(initialDoctor?.location || "");
  const [address2, setAddress2] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [avatar, setAvatar] = useState(initialDoctor?.avatar || "");

  const { options: departmentMasterOpts } = useDepartmentOptions();
  const { options: specializationMasterOpts } = useSpecializationOptions();
  const { options: qualificationMasterOpts } = useQualificationOptions();
  const { options: bloodGroupMasterOpts } = useBloodGroupOptions();
  const { data: countriesMaster = [] } = useGeographicCountries();
  const { data: citiesMaster = [] } = useGeographicCities();

  const departmentOptions = mergeCurrentOption(departmentMasterOpts, department);
  const specializationOptions = mergeCurrentOption(specializationMasterOpts, specialization);
  const qualificationOptions = mergeCurrentOption(qualificationMasterOpts, qualification);
  const bloodGroupOptions = mergeCurrentOption(bloodGroupMasterOpts, bloodGroup);
  const countryOptions = mergeCurrentOption(
    countriesMaster.filter((c) => c.status === "Active").map((c) => ({ value: c.name, label: c.name })),
    country,
  );
  const cityOptions = mergeCurrentOption(
    citiesMaster
      .filter((ct) => ct.status === "Active" && (!country || ct.countryName === country || ct.countryCode === country))
      .map((ct) => ({ value: ct.name, label: ct.name })),
    city,
  );

  const handleDobChange = (date?: Date) => {
    setDobDate(date);
    if (date) {
      setDob(date.toISOString().split("T")[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      email,
      phone,
      department,
      specialization: specialization || undefined,
      qualification,
      clinic,
      consultationFee: Number(consultationFee),
      price: Number(consultationFee),
      experience,
      dob,
      licenseNumber,
      bloodGroup,
      gender,
      bio,
      location: address1,
      avatar,
      status: initialDoctor?.status || "Available",
      availableDate:
        initialDoctor?.availableDate ||
        new Intl.DateTimeFormat("en-GB", {
          weekday: "short",
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date()),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <Card className="rounded-sm shadow-xs border-slate-200 dark:border-slate-800 p-0 gap-0 overflow-hidden bg-white dark:bg-slate-900">
        {/* Section: Basic Information Header */}
        <CardHeader className="p-5 sm:p-6 pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100 m-0">
            {mode === "create" ? "Add New Doctor" : "Edit Doctor Profile"}
          </CardTitle>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            * Indicates required fields
          </span>
        </CardHeader>

        <CardContent className="p-5 sm:p-6 space-y-6">
          {/* Avatar Upload */}
          <div className="flex items-center gap-4">
            <div className="relative group shrink-0">
              <Avatar className="w-20 h-20 rounded-full border-2 border-slate-200 dark:border-slate-700 shadow-xs">
                <AvatarImage
                  src={avatar}
                  alt="Doctor Avatar"
                  className="object-cover"
                />
                <AvatarFallback className="font-semibold text-sm">
                  {name ? name.slice(0, 2).toUpperCase() : "DR"}
                </AvatarFallback>
              </Avatar>
              <label
                htmlFor="avatar-upload"
                className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white"
                title="Change Photo"
              >
                <Camera className="w-5 h-5" />
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = URL.createObjectURL(file);
                      setAvatar(url);
                    }
                  }}
                />
              </label>
            </div>
            <div>
              <h6 className="text-sm font-semibold text-slate-900 dark:text-slate-100 m-0">
                Profile Photo
              </h6>
              <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-0.5">
                Allowed JPG, PNG or WEBP. Max size 2MB.
              </p>
            </div>
          </div>

          {/* Contact Information Fields */}
          <div>
            <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-sm border border-slate-200 dark:border-slate-800 mb-4 font-semibold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Contact & Identification
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Full Name <span className="text-rose-500">*</span>
                </Label>
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Mick Thompson"
                  className="mt-1.5 rounded-sm"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Email Address <span className="text-rose-500">*</span>
                </Label>
                <Input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. mick@example.com"
                  className="mt-1.5 rounded-sm"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Phone Number <span className="text-rose-500">*</span>
                </Label>
                <Input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +1 555-0192"
                  className="mt-1.5 rounded-sm"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Date of Birth <span className="text-rose-500">*</span>
                </Label>
                <div className="mt-1.5">
                  <DatePicker
                    date={dobDate}
                    setDate={handleDobChange}
                    className="h-9 rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm shadow-xs"
                    placeholder="Select Date of Birth"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Years of Experience <span className="text-rose-500">*</span>
                </Label>
                <Input
                  required
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="e.g. 12+ Years"
                  className="mt-1.5 rounded-sm"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Medical License Number <span className="text-rose-500">*</span>
                </Label>
                <Input
                  required
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="e.g. ML-94827104"
                  className="mt-1.5 rounded-sm"
                />
              </div>
            </div>
          </div>

          {/* Clinical Information */}
          <div>
            <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-sm border border-slate-200 dark:border-slate-800 mb-4 font-semibold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Clinical Assignment & Credentials
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Department <span className="text-rose-500">*</span>
                </Label>
                <Select value={department} onValueChange={setDepartment}>
                  <SelectTrigger className="mt-1.5 w-full h-9 rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm shadow-xs">
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm shadow-sm">
                    {departmentOptions.map((dept) => (
                      <SelectItem key={dept.value} value={dept.value}>
                        {dept.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Specialization / Designation <span className="text-rose-500">*</span>
                </Label>
                <Select
                  value={specialization}
                  onValueChange={(val) => setSpecialization(val as DoctorSpecialization)}
                >
                  <SelectTrigger className="mt-1.5 w-full h-9 rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm shadow-xs">
                    <SelectValue placeholder="Select Specialization" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm shadow-sm">
                    {specializationOptions.map((spec) => (
                      <SelectItem key={spec.value} value={spec.value}>
                        {spec.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Qualifications
                </Label>
                {qualificationOptions.length > 0 ? (
                  <Select value={qualification} onValueChange={setQualification}>
                    <SelectTrigger className="mt-1.5 w-full h-9 rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm shadow-xs">
                      <SelectValue placeholder="Select Qualification" />
                    </SelectTrigger>
                    <SelectContent className="rounded-sm shadow-sm">
                      {qualificationOptions.map((qual) => (
                        <SelectItem key={qual.value} value={qual.value}>
                          {qual.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    placeholder="e.g. MBBS, M.D, Fellowship"
                    className="mt-1.5 rounded-sm"
                  />
                )}
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Practice Clinic
                </Label>
                <Input
                  value={clinic}
                  onChange={(e) => setClinic(e.target.value)}
                  placeholder="e.g. Downtown Medical Clinic"
                  className="mt-1.5 rounded-sm"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Consultation Fee ($) <span className="text-rose-500">*</span>
                </Label>
                <Input
                  type="number"
                  min="0"
                  value={consultationFee}
                  onChange={(e) => setConsultationFee(Number(e.target.value))}
                  className="mt-1.5 rounded-sm"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Blood Group <span className="text-rose-500">*</span>
                </Label>
                <Select value={bloodGroup} onValueChange={setBloodGroup}>
                  <SelectTrigger className="mt-1.5 w-full h-9 rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm shadow-xs">
                    <SelectValue placeholder="Select Blood Group" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm shadow-sm">
                    {bloodGroupOptions.map((bg) => (
                      <SelectItem key={bg.value} value={bg.value}>
                        {bg.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Gender <span className="text-rose-500">*</span>
                </Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger className="mt-1.5 w-full h-9 rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm shadow-xs">
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm shadow-sm">
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Working Hours & Daily Schedule */}
          <div>
            <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-sm border border-slate-200 dark:border-slate-800 mb-4 font-semibold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-primary" />
              Working Hours & Availability Schedule
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Available From Time
                </Label>
                <div className="mt-1.5">
                  <TimePicker
                    value={startTime}
                    onChange={setStartTime}
                    className="h-9 rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm shadow-xs"
                    placeholder="09:00 AM"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Available To Time
                </Label>
                <div className="mt-1.5">
                  <TimePicker
                    value={endTime}
                    onChange={setEndTime}
                    className="h-9 rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm shadow-xs"
                    placeholder="05:00 PM"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Session Type
                </Label>
                <Select value={sessionType} onValueChange={setSessionType}>
                  <SelectTrigger className="mt-1.5 w-full h-9 rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm shadow-xs">
                    <SelectValue placeholder="Select Session" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm shadow-sm">
                    <SelectItem value="Full Day">Full Day (Morning - Evening)</SelectItem>
                    <SelectItem value="Morning">Morning Shift Only</SelectItem>
                    <SelectItem value="Afternoon">Afternoon / Evening Shift</SelectItem>
                    <SelectItem value="Night">Night On-Call</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Bio & Visibility */}
          <div className="space-y-4">
            <div>
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Doctor Biography
              </Label>
              <Textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Clinical bio, specialties, patient care philosophy..."
                className="mt-1.5 w-full rounded-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-sm shadow-xs resize-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <Switch
                id="feature-website"
                checked={featured}
                onCheckedChange={setFeatured}
              />
              <Label
                htmlFor="feature-website"
                className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Feature this doctor on the clinic public portal & popular widgets
              </Label>
            </div>
          </div>

          {/* Address Information */}
          <div>
            <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-sm border border-slate-200 dark:border-slate-800 mb-4 font-semibold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Practice & Location Details
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Address Line 1
                </Label>
                <Input
                  value={address1}
                  onChange={(e) => setAddress1(e.target.value)}
                  placeholder="e.g. 4150 Hiney Road"
                  className="mt-1.5 rounded-sm"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Address Line 2 (Optional)
                </Label>
                <Input
                  value={address2}
                  onChange={(e) => setAddress2(e.target.value)}
                  placeholder="Suite, Building, Floor"
                  className="mt-1.5 rounded-sm"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Country
                </Label>
                {countryOptions.length > 0 ? (
                  <Select value={country} onValueChange={(v) => { setCountry(v); setCity(""); }}>
                    <SelectTrigger className="mt-1.5 w-full h-9 rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm shadow-xs">
                      <SelectValue placeholder="Select Country" />
                    </SelectTrigger>
                    <SelectContent className="rounded-sm shadow-sm">
                      {countryOptions.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="mt-1.5 rounded-sm"
                  />
                )}
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  City
                </Label>
                {cityOptions.length > 0 ? (
                  <Select value={city} onValueChange={setCity}>
                    <SelectTrigger className="mt-1.5 w-full h-9 rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm shadow-xs">
                      <SelectValue placeholder="Select City" />
                    </SelectTrigger>
                    <SelectContent className="rounded-sm shadow-sm">
                      {cityOptions.map((ct) => (
                        <SelectItem key={ct.value} value={ct.value}>
                          {ct.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1.5 rounded-sm"
                  />
                )}
              </div>
            </div>
          </div>
        </CardContent>

        {/* Action Buttons Footer */}
        <CardFooter className="p-5 sm:p-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
          {onCancel ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCancel}
              className="rounded-sm"
            >
              <X className="w-4 h-4 mr-1.5" />
              Cancel
            </Button>
          ) : (
            <Link to="/clinic/doctors">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-sm"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Back to Doctors
              </Button>
            </Link>
          )}

          <Button
            type="submit"
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs"
          >
            <Save className="w-4 h-4 mr-1.5" />
            {mode === "create" ? "Save Doctor" : "Update Doctor"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
};
