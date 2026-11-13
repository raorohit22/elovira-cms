import React from "react";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface AttachmentGalleryProps {
  count?: number;
}

/**
 * AttachmentGallery Component
 *
 * Renders thumbnail attachments with hover preview action and bulk download CTA.
 */
export const AttachmentGallery: React.FC<AttachmentGalleryProps> = ({ count = 3 }) => {
  const items = Array.from({ length: count }, (_, i) => i + 1);

  return (
    <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
      <div className="flex items-center justify-between mb-3">
        <h6 className="font-semibold text-xs sm:text-sm text-slate-800 dark:text-slate-200">
          Attachments ({count})
        </h6>
        <Button
          variant="link"
          size="sm"
          className="text-primary hover:text-primary/90 text-xs h-auto p-0 font-medium"
        >
          Download All
        </Button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {items.map((item) => (
          <div key={item} className="relative group w-28 sm:w-32 flex-shrink-0">
            <div className="aspect-square bg-slate-100 dark:bg-slate-800 rounded-md overflow-hidden border border-slate-200 dark:border-slate-700">
              <img
                src={`https://picsum.photos/seed/${item}/200/200`}
                alt={`Attachment ${item}`}
                className="w-full h-full object-cover"
              />
            </div>
            {/* Hover overlay with preview action */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-md flex items-center justify-center">
              <Button
                size="icon-sm"
                variant="secondary"
                className="rounded-full bg-white/90 text-slate-900 hover:bg-white shadow-xs"
                data-title="Preview Attachment"
              >
                <Eye className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-slate-500 mt-1.5 truncate">
              attachment_0{item}.jpg
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
