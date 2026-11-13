/**
 * @file mock-profile.ts
 * @description Default initial mock profile data matching profile.html.
 *
 * Implements:
 * - Default user profile information (Kelly Perkins)
 * - Country, State, and City option lists matching the template
 *
 * @module features/profile/data/mock-profile
 */

import user08 from "@/assets/img/users/user-08.jpg";
import type { UserProfile } from "../types/profile";

export const INITIAL_USER_PROFILE: UserProfile = {
  avatar: user08,
  firstName: "Kelly",
  lastName: "Perkins",
  email: "kelly@example.com",
  phone: "+1 54114 57526",
  addressLine1: "123 Medical Center Blvd",
  addressLine2: "Suite 400",
  country: "USA",
  state: "California",
  city: "Los Angeles",
  pincode: "90001",
};

export const PROFILE_COUNTRIES = ["USA", "Canada", "UK", "Germany"] as const;

export const PROFILE_STATES = ["California", "Ontario", "England", "Bavaria"] as const;

export const PROFILE_CITIES = ["Los Angeles", "Toronto", "London", "Munich"] as const;
