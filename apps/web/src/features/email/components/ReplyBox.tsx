import React from "react";
import { Paperclip, Image as ImageIcon, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export interface ReplyBoxProps {
  replyText: string;
  onReplyChange: (text: string) => void;
  onSend: () => void;
}

const ICON_BTN_CLASS =
  "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs transition-colors";

/**
 * ReplyBox Component
 *
 * Fast reply composer utilizing shadcn Textarea and Button primitives.
 * Includes attachments toolbar and CTA action.
 */
export const ReplyBox: React.FC<ReplyBoxProps> = ({
  replyText,
  onReplyChange,
  onSend,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4 sm:p-5 shadow-xs">
      <h6 className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-2.5">
        Click here to{" "}
        <Button
          variant="link"
          className="text-primary font-semibold text-xs sm:text-sm h-auto p-0"
        >
          Reply
        </Button>{" "}
        or{" "}
        <Button
          variant="link"
          className="text-primary font-semibold text-xs sm:text-sm h-auto p-0"
        >
          Forward
        </Button>
      </h6>

      {/* Shadcn Textarea primitive */}
      <Textarea
        className="min-h-[110px] bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-xs sm:text-sm resize-y placeholder:text-slate-400"
        placeholder="Type your message here..."
        value={replyText}
        onChange={(e) => onReplyChange(e.target.value)}
      />

      {/* Action Footer */}
      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="icon-sm"
            className={ICON_BTN_CLASS}
            data-title="Attach File"
          >
            <Paperclip className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            className={ICON_BTN_CLASS}
            data-title="Insert Image"
          >
            <ImageIcon className="w-4 h-4" />
          </Button>
        </div>

        <Button
          size="sm"
          className="bg-primary hover:bg-primary-hover text-white shadow-xs text-xs sm:text-sm font-medium gap-1.5"
          onClick={onSend}
        >
          <Send className="w-3.5 h-3.5" />
          Send
        </Button>
      </div>
    </div>
  );
};
