/**
 * @file mock-testimonials.ts
 * @description Mock data records for Testimonials matching testimonials.html.
 *
 * Implements:
 * - 10 authentic testimonial records with user avatars, country codes, emails, comments, and creation dates
 *
 * @module features/content/testimonials/data/mock-testimonials
 */

import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user06 from "@/assets/img/users/user-06.jpg";
import user16 from "@/assets/img/users/user-16.jpg";
import user08 from "@/assets/img/users/user-08.jpg";
import user09 from "@/assets/img/users/user-09.jpg";
import user14 from "@/assets/img/users/user-14.jpg";
import user15 from "@/assets/img/users/user-15.jpg";
import user23 from "@/assets/img/users/user-23.jpg";
import user26 from "@/assets/img/users/user-26.jpg";
import type { TestimonialItem } from "../types/testimonial";

export const INITIAL_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "test-1",
    customerName: "Ruth Castleberry",
    customerAvatar: user02,
    countryCode: "US",
    countryName: "USA",
    email: "ruth@gmail.com",
    comment:
      "I received outstanding care from start to finish. The staff was friendly, the doctor was incredibly thorough, and I finally felt like someone truly listened to me.",
    createdOn: "30 Apr 2025",
  },
  {
    id: "test-2",
    customerName: "John Carter",
    customerAvatar: user03,
    countryCode: "CA",
    countryName: "Canada",
    email: "john@gmail.com",
    comment:
      "The appointment was quick, professional, and stress-free. I was nervous at first, but the team made me feel completely at ease.",
    createdOn: "15 Apr 2025",
  },
  {
    id: "test-3",
    customerName: "Mary Moore",
    customerAvatar: user06,
    countryCode: "UK",
    countryName: "UK",
    email: "mary@gmail.com",
    comment:
      "Exceptional service! My concerns were taken seriously, and I left with a clear plan for my treatment. I highly recommend this clinic.",
    createdOn: "02 Apr 2025",
  },
  {
    id: "test-4",
    customerName: "Emma Barton",
    customerAvatar: user16,
    countryCode: "DE",
    countryName: "Germany",
    email: "emma@gmail.com",
    comment:
      "From the clean facility to the kind staff, everything was top-notch. This is healthcare done right.",
    createdOn: "27 Mar 2025",
  },
  {
    id: "test-5",
    customerName: "Kelly Perkins",
    customerAvatar: user08,
    countryCode: "FR",
    countryName: "France",
    email: "kelly@gmail.com",
    comment:
      "Booking online was simple, and I didn’t have to wait long. The doctor was kind, knowledgeable, and explained things in a way I could understand.",
    createdOn: "30 Apr 2025",
  },
  {
    id: "test-6",
    customerName: "Oscar King",
    customerAvatar: user09,
    countryCode: "AR",
    countryName: "Argentina",
    email: "oscar@gmail.com",
    comment:
      "My entire family trusts this medical center. Every visit is smooth, and the care we receive is always compassionate and professional.",
    createdOn: "12 Mar 2025",
  },
  {
    id: "test-7",
    customerName: "Daniel Shea",
    customerAvatar: user14,
    countryCode: "IN",
    countryName: "India",
    email: "daniel@gmail.com",
    comment:
      "I was impressed by how modern and efficient everything was. You can tell the staff genuinely care about their patients’ well-being.",
    createdOn: "05 Mar 2025",
  },
  {
    id: "test-8",
    customerName: "Christopher Smith",
    customerAvatar: user15,
    countryCode: "IT",
    countryName: "Italy",
    email: "chris@gmail.com",
    comment:
      "They diagnosed an issue other doctors had missed for years. I'm finally getting better thanks to their care.",
    createdOn: "24 Feb 2025",
  },
  {
    id: "test-9",
    customerName: "Steve Mason",
    customerAvatar: user23,
    countryCode: "NZ",
    countryName: "New Zealand",
    email: "steve@gmail.com",
    comment:
      "The efficiency and modernity of everything amazed me. The staff's sincere concern for their patients' welfare is evident.",
    createdOn: "16 Feb 2025",
  },
  {
    id: "test-10",
    customerName: "Charles Jarrell",
    customerAvatar: user26,
    countryCode: "AU",
    countryName: "Australia",
    email: "charles@gmail.com",
    comment:
      "I got excellent treatment from beginning to end. I finally felt like someone actually listened to me, the doctor was very thorough, and the staff was kind.",
    createdOn: "01 Feb 2025",
  },
];
