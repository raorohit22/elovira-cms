/**
 * @file BlogDetailsView.tsx
 * @description Detailed reader view for a single blog article matching blog-details.html.
 *
 * Supports:
 * - High-resolution hero illustration
 * - Rich article typography
 * - Author & publication metadata
 * - Tag exploration badges
 * - Return navigation to /blogs
 *
 * @module features/blogs/components/details/BlogDetailsView
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, Calendar, Clock, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import detailsHero from "@/assets/img/blogs/blog-details-img-01.svg";
import user02 from "@/assets/img/users/user-02.jpg";

export const BlogDetailsView: React.FC = () => {
  const tags = [
    "Wellness",
    "Patient Guide",
    "Health Tips",
    "Diagnostics",
    "Immunization",
    "Travel Health",
    "Recovery",
    "Preventive Care",
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Back to Blogs */}
      <div className="flex items-center justify-between">
        <Link
          to="/blogs"
          className="inline-flex items-center text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-primary transition-colors"
        >
          <ChevronLeft className="w-4 h-4 mr-0.5" /> Back to Blogs
        </Link>
        <Link to="/edit-blog">
          <Button variant="outline" size="sm" className="rounded-sm text-xs shadow-xs">
            Edit Article
          </Button>
        </Link>
      </div>

      {/* Article Header & Title */}
      <div className="space-y-3">
        <Badge
          variant="outline"
          className="text-xs font-medium border-primary/40 text-primary bg-primary/5 rounded-xs px-2.5 py-0.5"
        >
          Self-Care & Mindfulness
        </Badge>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
          Mindful Moments, Meaningful Life
        </h2>

        {/* Metadata Row */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <img
              src={user02}
              alt="Author"
              className="w-6 h-6 rounded-full object-cover"
            />
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Dr. Mick Thompson
            </span>
          </div>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> 01 Apr 2025
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> 5 min read
          </span>
          <button
            type="button"
            className="ml-auto inline-flex items-center gap-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            title="Share article"
          >
            <Share2 className="w-3.5 h-3.5" /> Share
          </button>
        </div>
      </div>

      {/* Hero Illustration */}
      <div className="rounded-xs overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 shadow-xs">
        <img
          src={detailsHero}
          alt="Mindful Moments illustration"
          className="w-full h-auto max-h-[380px] object-cover"
        />
      </div>

      {/* Article Body Card */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-6 md:p-8 space-y-6">
        <div className="prose dark:prose-invert max-w-none space-y-4 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
          <p>
            Mindful moments are the pauses — the seconds in between tasks, the deep
            breaths before speaking, the awareness of a bird outside your window or the
            warmth of a cup of tea in your hands. They&apos;re not grand or dramatic.
            They&apos;re simple, subtle, and yet profound. Mindfulness invites us to live
            with our experiences, not just through them. It&apos;s about being awake to
            what&apos;s happening — within us and around us — without judgment. Whether
            it&apos;s joy or discomfort, stillness or chaos, mindfulness teaches us to stay,
            observe, and respond with compassion.
          </p>
          <p>
            &quot;Mindful Moments, Meaningful Life&quot; is a gentle reminder that the path
            to a fulfilling life begins with presence. Through simple practices,
            reflections, and daily awareness, this concept encourages you to slow down,
            savor the now, and reconnect with what truly matters. It&apos;s about finding
            depth in the small things, peace in the chaos, and purpose in every breath.
          </p>
          <p>
            Clinical studies show that committing as little as 10 minutes a day to
            mindfulness can significantly decrease cortisol levels, stabilize resting heart
            rate, and improve immunological responses against chronic inflammation.
          </p>
        </div>

        {/* Latest Tags Section */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <h6 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
            Latest Tags
          </h6>
          <div className="flex flex-wrap items-center gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium px-2.5 py-1 rounded-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
