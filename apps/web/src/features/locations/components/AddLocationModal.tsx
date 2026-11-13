/**
 * @file AddLocationModal.tsx
 * @description Modal dialog for authoring new clinic locations.
 *
 * Implements the modal design matching #add_modal in locations.html:
 * - Avatar/logo upload and preview
 * - Location name, type, contact information, and address details
 * - Uses shared enterprise Modal primitive for consistent smooth centering and animations.
 */

import React, { useState } from "react";
import { UserPlus, Image as ImageIcon } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { LocationFormData, LocationType } from "../types";
import { COUNTRIES, LOCATION_TYPES, STATES_BY_COUNTRY, CITIES_BY_STATE } from "../types";
import clinic08 from "@/assets/img/icons/clinic-08.svg";

export interface AddLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (location: LocationFormData) => void;
}

export const AddLocationModal: React.FC<AddLocationModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState("");
  const [image, setImage] = useState(clinic08);
  const [locationType, setLocationType] = useState<LocationType>("In Person");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [country, setCountry] = useState("United States");
  const [state, setState] = useState("California");
  const [city, setCity] = useState("Los Angeles");
  const [pincode, setPincode] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  const availableStates = STATES_BY_COUNTRY[country] || ["Other"];
  const availableCities = CITIES_BY_STATE[state] || ["Other"];

  const handleCountryChange = (val: string) => {
    setCountry(val);
    const newStates = STATES_BY_COUNTRY[val] || ["Other"];
    setState(newStates[0] || "");
    const newCities = CITIES_BY_STATE[newStates[0]] || ["Other"];
    setCity(newCities[0] || "");
  };

  const handleStateChange = (val: string) => {
    setState(val);
    const newCities = CITIES_BY_STATE[val] || ["Other"];
    setCity(newCities[0] || "");
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setName("");
    setImage(clinic08);
    setLocationType("In Person");
    setEmail("");
    setPhone("");
    setAddress1("");
    setAddress2("");
    setCountry("United States");
    setState("California");
    setCity("Los Angeles");
    setPincode("");
    setIsDefault(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({
      name: name.trim(),
      image,
      locationType,
      email: email.trim(),
      phone: phone.trim(),
      address1: address1.trim(),
      address2: address2.trim(),
      country,
      state,
      city,
      pincode: pincode.trim(),
      isDefault,
    });

    resetForm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        resetForm();
        onClose();
      }}
      title="New Location"
      className="sm:max-w-xl max-h-[92vh] flex flex-col overflow-hidden"
    >
      <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
        {/* Scrollable Form Body */}
        <div className="overflow-y-auto px-6 py-4 space-y-4 max-h-[calc(90vh-130px)]">
          {/* Clinic Image Upload Section matching original template */}
          <div className="flex items-center gap-4 pb-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 w-16">
              Image
            </label>
            <div className="relative group">
              <div className="w-16 h-16 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                {image ? (
                  <img src={image} alt="Location" className="w-10 h-10 object-contain" />
                ) : (
                  <UserPlus className="w-6 h-6 text-slate-400" />
                )}
              </div>
              <label
                htmlFor="add-location-image"
                className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity text-white"
                title="Change image"
              >
                <ImageIcon className="w-5 h-5" />
                <input
                  id="add-location-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
            <div className="text-xs text-slate-500">
              Upload logo (SVG, PNG, or JPG)
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Name <span className="text-rose-500">*</span>
            </label>
            <Input
              required
              placeholder="e.g. Harmony Health Clinic"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Location Type */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Location Type <span className="text-rose-500">*</span>
            </label>
            <Select
              value={locationType}
              onValueChange={(val) => setLocationType(val as LocationType)}
            >
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Location Type" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {LOCATION_TYPES.map((lt) => (
                  <SelectItem key={lt} value={lt}>
                    {lt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Contact Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <Input
                type="email"
                required
                placeholder="clinic@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-9 text-sm rounded-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <Input
                type="tel"
                required
                placeholder="+1 555-019-2834"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-9 text-sm rounded-sm"
              />
            </div>
          </div>

          {/* Address Line 1 */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Address 1 <span className="text-rose-500">*</span>
            </label>
            <Input
              required
              placeholder="Street address or P.O. Box"
              value={address1}
              onChange={(e) => setAddress1(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Address Line 2 */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Address 2
            </label>
            <Input
              placeholder="Apartment, suite, unit, building, floor, etc."
              value={address2}
              onChange={(e) => setAddress2(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Country & State */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Country <span className="text-rose-500">*</span>
              </label>
              <Select value={country} onValueChange={handleCountryChange}>
                <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                  <SelectValue placeholder="Select Country" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {COUNTRIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                State <span className="text-rose-500">*</span>
              </label>
              <Select value={state} onValueChange={handleStateChange}>
                <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                  <SelectValue placeholder="Select State" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {availableStates.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* City & Pincode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                City <span className="text-rose-500">*</span>
              </label>
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                  <SelectValue placeholder="Select City" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {availableCities.map((ct) => (
                    <SelectItem key={ct} value={ct}>
                      {ct}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Pincode <span className="text-rose-500">*</span>
              </label>
              <Input
                required
                placeholder="e.g. 90001"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="h-9 text-sm rounded-sm"
              />
            </div>
          </div>

          {/* Default Clinic Location Toggle */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="is-default-location"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="h-4 w-4 rounded-xs border-slate-300 text-primary focus:ring-primary cursor-pointer"
            />
            <label
              htmlFor="is-default-location"
              className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Set as Default Location
            </label>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 px-6 py-3 flex items-center justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/50">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="rounded-sm text-xs font-medium"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium"
          >
            Add New Location
          </Button>
        </div>
      </form>
    </Modal>
  );
};
