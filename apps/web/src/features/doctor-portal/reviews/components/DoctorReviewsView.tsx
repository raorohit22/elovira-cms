/**
 * @file DoctorReviewsView.tsx
 * @description Patient reviews and rating management view wired to PostgreSQL cln_doctor_reviews.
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
import {
  useDoctorReviews,
  useReplyDoctorReview,
  type DoctorReviewRecord,
} from "@/lib/hooks/use-doctor-portal";
import user01 from "@/assets/img/users/user-01.jpg";

export const DoctorReviewsView: React.FC = () => {
  const { data, isLoading } = useDoctorReviews();
  const replyMutation = useReplyDoctorReview();

  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const reviews: DoctorReviewRecord[] = data?.reviews ?? [];
  const averageRating = data?.averageRating ?? 4.8;
  const totalReviews = data?.totalReviews ?? reviews.length;
  const distribution = data?.distribution ?? { 5: 78, 4: 15, 3: 4, 2: 2, 1: 1 };

  const handleSendReply = (id: string) => {
    if (!replyText.trim()) return;

    replyMutation.mutate(
      { reviewId: id, reply: replyText.trim() },
      {
        onSuccess: () => {
          setActiveReplyId(null);
          setReplyText("");
          toast.success("Reply published successfully");
        },
        onError: () => {
          toast.error("Failed to publish reply");
        },
      }
    );
  };

  return (
    <div className="space-y-4">
      {/* Rating Breakdown Header Card */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Overall Rating Tile */}
          <div className="md:col-span-4 text-center border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-800 pb-4 md:pb-0 md:pr-6">
            <h2 className="text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-1">
              {averageRating.toFixed(1)}
            </h2>
            <div className="flex items-center justify-center gap-1 text-amber-400 mb-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.round(averageRating)
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-300 dark:text-slate-700"
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-0">
              Based on {totalReviews} patient reviews
            </p>
          </div>

          {/* Star Distribution Progress Bars */}
          <div className="md:col-span-8 space-y-2 text-xs">
            {([5, 4, 3, 2, 1] as const).map((stars) => {
              const pct = distribution[stars] ?? 0;
              return (
                <div key={stars} className="flex items-center gap-3">
                  <span className="w-12 text-slate-600 dark:text-slate-400 font-medium">
                    {stars} Stars
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-semibold text-slate-700 dark:text-slate-300">
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-8 text-center text-slate-500">
            Loading patient reviews from database...
          </div>
        ) : reviews.length === 0 ? (
          <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-8 text-center text-slate-500">
            No patient reviews recorded yet.
          </div>
        ) : (
          reviews.map((r) => (
            <div
              key={r.id}
              className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4"
            >
              {/* Top row */}
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-3">
                  <img
                    src={r.patientAvatar || user01}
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
                              : "text-slate-300 dark:text-slate-700"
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
                    <Reply className="w-3 h-3" /> Dr. Marcus Smith's Response:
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
                        disabled={replyMutation.isPending}
                        onClick={() => handleSendReply(r.id)}
                        className="h-8 text-xs rounded-xs bg-primary text-white"
                      >
                        {replyMutation.isPending ? "Posting..." : "Post Reply"}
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
          ))
        )}
      </div>
    </div>
  );
};
