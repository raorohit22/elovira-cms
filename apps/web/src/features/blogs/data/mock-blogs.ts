/**
 * @file mock-blogs.ts
 * @description Mock datasets for blogs, categories, and reader comments matching preclinic-original templates.
 *
 * @module features/blogs/data/mock-blogs
 */

import type { BlogPost, BlogCategory, BlogComment } from "../types/blog";

import blog01 from "@/assets/img/blogs/blog-img-01.jpg";
import blog02 from "@/assets/img/blogs/blog-img-02.jpg";
import blog03 from "@/assets/img/blogs/blog-img-03.jpg";
import blog04 from "@/assets/img/blogs/blog-img-04.jpg";
import blog05 from "@/assets/img/blogs/blog-img-05.jpg";
import blog06 from "@/assets/img/blogs/blog-img-06.jpg";
import blog07 from "@/assets/img/blogs/blog-img-07.jpg";
import blog08 from "@/assets/img/blogs/blog-img-08.jpg";
import blog09 from "@/assets/img/blogs/blog-img-09.jpg";

import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user06 from "@/assets/img/users/user-06.jpg";
import user16 from "@/assets/img/users/user-16.jpg";

export const INITIAL_BLOG_POSTS: BlogPost[] = [
  {
    id: "blog-1",
    title: "Health First: Your Guide to Better Living",
    slug: "health-first-your-guide-to-better-living",
    category: "Preventive Care",
    excerpt:
      "Preventive care refers to medical services that help you avoid illness, detect health issues early, and maintain overall wellness",
    content:
      "Preventive care refers to medical services that help you avoid illness, detect health issues early, and maintain overall wellness. Exercise isn't just about weight loss—it's about boosting your mood, energy, and heart health. Even 30 minutes a day of walking, stretching, or dancing can make a difference. Sleep is when your body and brain recharge. Poor sleep can affect everything from your immune system to your mental health. Your mental health is just as important as your physical health. Practice mindfulness, gratitude, and self-compassion. Therapy and journaling can also help you stay emotionally grounded. Water is life—literally. Staying hydrated improves your skin, digestion, and energy levels. Don’t wait for a crisis. Regular checkups, screenings, and vaccinations keep you one step ahead of potential problems.",
    featureImage: blog01,
    tags: ["Preventive Care", "Wellness", "Health Tips"],
    createdOn: "30 Apr 2025",
    author: {
      name: "Dr. Mick Thompson",
      avatar: user02,
      role: "Chief Medical Officer",
    },
  },
  {
    id: "blog-2",
    title: "Balance Your Plate, Boost Your Life",
    slug: "balance-your-plate-boost-your-life",
    category: "Nutrition",
    excerpt:
      "Fuel your body, move with purpose—wellness starts with what you eat and how you live",
    content:
      "Fuel your body, move with purpose—wellness starts with what you eat and how you live. A balanced diet doesn't mean strict limitations or depriving yourself of the foods you love. Rather, it's about feeling great, having more energy, and stabilizing your mood. Focus on vibrant whole grains, lean proteins, and plenty of greens.",
    featureImage: blog02,
    tags: ["Nutrition", "Diet", "Lifestyle"],
    createdOn: "28 Apr 2025",
    author: {
      name: "Dr. Sarah Adams",
      avatar: user03,
      role: "Lead Clinical Nutritionist",
    },
  },
  {
    id: "blog-3",
    title: "Small Daily Habits, Big Health Benefits",
    slug: "small-daily-habits-big-health-benefits",
    category: "Health Tips",
    excerpt:
      "Add a fruit or veggie to every meal. Don’t skip breakfast—it fuels your day. Go to bed and wake up at the same time daily",
    content:
      "Small daily habits create long-term compound health benefits. Add a fruit or veggie to every meal. Don’t skip breakfast—it fuels your day. Go to bed and wake up at the same time daily. Drink a large glass of water first thing in the morning to awaken your digestive metabolism.",
    featureImage: blog04,
    tags: ["Health Tips", "Habits", "Routine"],
    createdOn: "25 Apr 2025",
    author: {
      name: "Dr. David Brooks",
      avatar: user06,
      role: "Senior Physician",
    },
  },
  {
    id: "blog-4",
    title: "Rest Your Body, Calm Your Mind",
    slug: "rest-your-body-calm-your-mind",
    category: "Sleep",
    excerpt:
      "Avoid screens at least 1 hour before bedtime. Take 5-minute deep breathing breaks throughout your day.",
    content:
      "Avoid screens at least 1 hour before bedtime. Take 5-minute deep breathing breaks throughout your day. Quality sleep restores cognitive performance and regulates hormone release. Keep your bedroom quiet, dark, and cool for optimal circadian alignment.",
    featureImage: blog03,
    tags: ["Sleep", "Mindfulness", "Recovery"],
    createdOn: "20 Apr 2025",
    author: {
      name: "Dr. Emily Watson",
      avatar: user16,
      role: "Neurologist",
    },
  },
  {
    id: "blog-5",
    title: "When the Mind Feels Heavy",
    slug: "when-the-mind-feels-heavy",
    category: "Anxiety",
    excerpt:
      "Move your body for at least 30 minutes a day. Practice deep breathing or mindfulness to manage stress.",
    content:
      "When the mind feels heavy, acknowledge the emotion rather than fighting it. Move your body for at least 30 minutes a day. Practice deep breathing or mindfulness to manage stress. Reaching out to a trusted professional or companion is a courageous step forward.",
    featureImage: blog05,
    tags: ["Anxiety", "Mental Health", "Therapy"],
    createdOn: "15 Apr 2025",
    author: {
      name: "Dr. Mick Thompson",
      avatar: user02,
      role: "Chief Medical Officer",
    },
  },
  {
    id: "blog-6",
    title: "Therapy Isn’t Just for Crisis",
    slug: "therapy-isnt-just-for-crisis",
    category: "Therapy",
    excerpt:
      "Healing isn't linear—progress takes time and patience. Therapy gives you tools; growth comes from using them.",
    content:
      "Healing isn't linear—progress takes time and patience. Therapy gives you tools; growth comes from using them. Mental health maintenance is proactive care, providing cognitive frameworks to navigate relationship dynamics and workplace pressures.",
    featureImage: blog06,
    tags: ["Therapy", "Personal Growth", "Counseling"],
    createdOn: "12 Apr 2025",
    author: {
      name: "Dr. Sarah Adams",
      avatar: user03,
      role: "Psychiatrist",
    },
  },
  {
    id: "blog-7",
    title: "Pediatrics & Family Health",
    slug: "pediatrics-and-family-health",
    category: "Stay Well",
    excerpt:
      "Vaccines for Kids: What Parents Should Know. Screen Time and Children’s Health: Striking the Balance",
    content:
      "Vaccines for Kids: What Parents Should Know. Screen Time and Children’s Health: Striking the Balance. Preventive pediatric wellness checkups guarantee healthy developmental milestones and offer parent support throughout growth stages.",
    featureImage: blog07,
    tags: ["Pediatrics", "Family Health", "Vaccines"],
    createdOn: "08 Apr 2025",
    author: {
      name: "Dr. David Brooks",
      avatar: user06,
      role: "Pediatric Specialist",
    },
  },
  {
    id: "blog-8",
    title: "Health First: Your Guide to Better Living",
    slug: "health-first-guide-part-two",
    category: "Health First",
    excerpt:
      "Move More, Live More: Exercise as a Prescription. Sleep, Stress, and Sugar: The Silent Health Killers",
    content:
      "Move More, Live More: Exercise as a Prescription. Sleep, Stress, and Sugar: The Silent Health Killers. Routine metabolic biomarkers and proactive biometric screenings help pinpoint cardiovascular vulnerabilities decades ahead of time.",
    featureImage: blog08,
    tags: ["Health First", "Preventive Care", "Longevity"],
    createdOn: "05 Apr 2025",
    author: {
      name: "Dr. Emily Watson",
      avatar: user16,
      role: "Cardiologist",
    },
  },
  {
    id: "blog-9",
    title: "Mindful Moments, Meaningful Life",
    slug: "mindful-moments-meaningful-life",
    category: "Self-Care",
    excerpt:
      "Start your day with 2 minutes of silence. Taking a walk without your phone. Getting enough sleep",
    content:
      "Mindful moments are the pauses — the seconds in between tasks, the deep breaths before speaking, the awareness of a bird outside your window or the warmth of a cup of tea in your hands. They're not grand or dramatic. They’re simple, subtle, and yet profound. Mindfulness invites us to live with our experiences, not just through them. It’s about being awake to what’s happening — within us and around us — without judgment. Whether it’s joy or discomfort, stillness or chaos, mindfulness teaches us to stay, observe, and respond with compassion.\n\n'Mindful Moments, Meaningful Life' is a gentle reminder that the path to a fulfilling life begins with presence. Through simple practices, reflections, and daily awareness, this concept encourages you to slow down, savor the now, and reconnect with what truly matters. It’s about finding depth in the small things, peace in the chaos, and purpose in every breath.",
    featureImage: blog09,
    tags: [
      "Wellness",
      "Patient Guide",
      "Health Tips",
      "Diagnostics",
      "Immunization",
      "Travel Health",
      "Recovery",
      "Preventive Care",
    ],
    createdOn: "01 Apr 2025",
    author: {
      name: "Dr. Mick Thompson",
      avatar: user02,
      role: "Integrative Health Director",
    },
  },
];

export const INITIAL_BLOG_CATEGORIES: BlogCategory[] = [
  { id: "cat-1", name: "General Medicine", createdOn: "30 Apr 2025", status: "Active" },
  { id: "cat-2", name: "Disease & Conditions", createdOn: "15 Apr 2025", status: "Active" },
  { id: "cat-3", name: "Mental Health", createdOn: "02 Apr 2025", status: "Active" },
  { id: "cat-4", name: "Patient Education", createdOn: "27 Mar 2025", status: "Active" },
  { id: "cat-5", name: "Nutrition & Lifestyle Medicine", createdOn: "12 Mar 2025", status: "Active" },
  { id: "cat-6", name: "Women’s & Men’s Health", createdOn: "05 Mar 2025", status: "Active" },
  { id: "cat-7", name: "Preventive Care", createdOn: "24 Feb 2025", status: "Active" },
];

export const INITIAL_BLOG_COMMENTS: BlogComment[] = [
  {
    id: "com-1",
    customerName: "Ruth Castleberry",
    customerAvatar: user02,
    email: "ruth@gmail.com",
    comment:
      "Great article! Always remember—prevention is better than cure. Regular checkups and healthy habits go a long way",
    createdOn: "30 Apr 2025",
    status: "Publish",
  },
  {
    id: "com-2",
    customerName: "John Carter",
    customerAvatar: user03,
    email: "john@gmail.com",
    comment:
      "Glad to see people investing in their health! Just a reminder to always consult your doctor before starting new supplements",
    createdOn: "15 Apr 2025",
    status: "Publish",
  },
  {
    id: "com-3",
    customerName: "Mary Moore",
    customerAvatar: user06,
    email: "mary@gmail.com",
    comment:
      "Small daily changes lead to big results. Stay consistent and put your health first—your future self will thank you!",
    createdOn: "02 Apr 2025",
    status: "Publish",
  },
  {
    id: "com-4",
    customerName: "Emma Barton",
    customerAvatar: user16,
    email: "emma@gmail.com",
    comment:
      "Appreciate this focus on mental well-being. Taking care of your mind is just as important as your body.",
    createdOn: "27 Mar 2025",
    status: "Publish",
  },
];
