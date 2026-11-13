/**
 * @file DoctorReviewsView.tsx
 * @description Patient reviews and rating management view matching doctors-reviews.html.
 *
 * Implements:
 * - Star rating aggregate KPI card with percentage breakdown bars.
 * - Interactive patient review cards with doctor reply mechanism.
 *
 * @module features/doctor-portal/reviews/components/DoctorReviewsView
 */

import React, { useState } from "react";
import { Star, MessageCircle, Reply } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user06 from "@/assets/img/users/user-06.jpg";

interface ReviewItem {
  id: string;
  patientName: string;
  patientAvatar: string;
  date: string;
  rating: number;
  comment: string;
  reply?: string;
}

const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    patientName: "Alberto Ripley",
    patientAvatar: user01,
    date: "25 Apr 2025",
    rating: 5,
    comment:
      "Dr. Michael Smith was incredibly thorough and attentive. He took the time to explain my ECG results in plain English, and the recommended treatment worked within days.",
    reply: "Thank you Alberto! Glad to hear you're feeling better. Remember your follow-up in June.",
  },
  {
    id: "rev-2",
    patientName: "Susan Babin",
    patientAvatar: user02,
    date: "22 Apr 2025",
    rating: 5,
    comment:
      "The telehealth consultation was seamless. High video quality and the doctor was well prepared with my medical records beforehand. Very professional.",
  },
  {
    id: "rev-3",
    patientName: "Carol Lam",
    patientAvatar: user03,
    date: "18 Apr 2025",
    rating: 4,
    comment:
      "Great cardiologist, wait time was about 15 minutes past appointment time but the care and attention received made up for it.",
    reply: "Apologies for the slight delay Carol, we had an urgent case. Thank you for your patience!",
  },
  {
    id: "rev-4",
    patientName: "Emily Clark",
    patientAvatar: user06,
    date: "10 Apr 2025",
    rating: 5,
    comment:
      "Outstanding clinic experience. Highly recommended Dr. Smith to any patient needing expert heart care.",
  },
];

export const DoctorReviewsView: React.FC = () => {
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const handleSendReply = (id: string) => {
    if (!replyText.trim()) return;
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, reply: replyText } : r))
    );
    setActiveReplyId(null);
    setReplyText("");
    toast.success("Reply published successfully");
  };

  return (
    <div className="space-y-4">
      {/* Rating Breakdown Header Card */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Overall Rating Tile */}
          <div className="md:col-span-4 text-center border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-800 pb-4 md:pb-0 md:pr-6">
            <h2 className="text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-1">
              4.8
            </h2>
            <div className="flex items-center justify-center gap-1 text-amber-400 mb-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-0">
              Based on 184 patient reviews
            </p>
          </div>

          {/* Star Distribution Progress Bars */}
          <div className="md:col-span-8 space-y-2 text-xs">
            <div className="flex items-center gap-3">
              <span className="w-12 text-slate-600 dark:text-slate-400 font-medium">
                5 Stars
              </span>
              <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-amber-400 rounded-full w-[78%]" />
              </div>
              <span className="w-10 text-right font-semibold text-slate-700 dark:text-slate-300">
                78%
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="w-12 text-slate-600 dark:text-slate-400 font-medium">
                4 Stars
              </span>
              <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-amber-400 rounded-full w-[15%]" />
              </div>
              <span className="w-10 text-right font-semibold text-slate-700 dark:text-slate-300">
                15%
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="w-12 text-slate-600 dark:text-slate-400 font-medium">
                3 Stars
              </span>
              <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-amber-400 rounded-full w-[4%]" />
              </div>
              <span className="w-10 text-right font-semibold text-slate-700 dark:text-slate-300">
                4%
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="w-12 text-slate-600 dark:text-slate-400 font-medium">
                2 Stars
              </span>
              <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-amber-400 rounded-full w-[2%]" />
              </div>
              <span className="w-10 text-right font-semibold text-slate-700 dark:text-slate-300">
                2%
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="w-12 text-slate-600 dark:text-slate-400 font-medium">
                1 Star
              </span>
              <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-amber-400 rounded-full w-[1%]" />
              </div>
              <span className="w-10 text-right font-semibold text-slate-700 dark:text-slate-300">
                1%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-3">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4"
          >
            {/* Top row */}
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-3">
                <img
                  src={r.patientAvatar}
                  alt={r.patientName}
                  className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                />
                <div>
                  <h6 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-0.5">
                    {r.patientName}
                  </h6>
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          i < r.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {r.date}
              </span>
            </div>

            {/* Comment */}
            <p className="text-xs text-slate-600 dark:text-slate-300 mb-3 leading-relaxed">
              {r.comment}
            </p>

            {/* Existing Doctor Reply */}
            {r.reply && (
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xs border border-slate-100 dark:border-slate-800 text-xs mb-2">
                <p className="font-semibold text-primary mb-0.5 flex items-center gap-1">
                  <Reply className="w-3 h-3" /> Dr. Michael Smith's Response:
                </p>
                <p className="text-slate-600 dark:text-slate-300 mb-0">
                  {r.reply}
                </p>
              </div>
            )}

            {/* Reply Action */}
            {!r.reply && (
              <div>
                {activeReplyId === r.id ? (
                  <div className="flex gap-2 mt-2">
                    <Input
                      placeholder="Write your professional response..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="h-8 text-xs rounded-xs flex-1"
                    />
                    <Button
                      size="sm"
                      onClick={() => handleSendReply(r.id)}
                      className="h-8 text-xs rounded-xs bg-primary text-white"
                    >
                      Post Reply
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveReplyId(null)}
                      className="h-8 text-xs rounded-xs"
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setActiveReplyId(r.id)}
                    className="h-7 text-xs text-slate-500 hover:text-primary px-2"
                  >
                    <MessageCircle className="w-3.5 h-3.5 mr-1" />
                    Reply to Patient
                  </Button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
