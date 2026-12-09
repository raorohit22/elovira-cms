/**
 * @file PatientAiAssistantChat.tsx
 * @description Patient AI Health Assistant conversation interface connected to live backend EHR context.
 *
 * Implements:
 * - Conversational turns between patient and AI Health Assistant.
 * - Medical disclaimer banner (Not a substitute for professional medical advice).
 * - Interactive quick prompt pills for common questions.
 * - Live POST /clinic/patient-portal/ai-chat integration.
 *
 * @module features/patient-portal/ai-assistant/components/PatientAiAssistantChat
 */

import React, { useState } from "react";
import { Sparkles, Send, Bot, User, AlertCircle } from "lucide-react";
import { Button, Input } from "@elovira/ui";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/store/auth";

interface ChatMessage {
  id: string;
  sender: "assistant" | "user";
  text: string;
  time: string;
}

const SUGGESTED_QUESTIONS = [
  "What was my blood pressure at my last visit?",
  "Review my active prescriptions and dosages",
  "When is my next scheduled appointment?",
  "Tips for reducing sodium in my diet",
];

export const PatientAiAssistantChat: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "msg-welcome",
      sender: "assistant",
      text: `Hi ${user?.fullName || "there"}, I am your Elovira AI Health Assistant. Ask me about your recorded vitals, active prescriptions, or upcoming appointments.`,
      time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: "usr-" + Date.now(),
      sender: "user",
      text,
      time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setIsTyping(true);

    try {
      const res = await apiClient.post<{ reply: string; timestamp: string }>(
        "/clinic/patient-portal/ai-chat",
        {
          patientId: user?.patientId,
          message: text,
        },
      );

      setMessages((prev) => [
        ...prev,
        {
          id: "bot-" + Date.now(),
          sender: "assistant",
          text: res.reply,
          time: res.timestamp || "Just now",
        },
      ]);
    } catch {
      toast.error("Unable to reach Clinical AI Assistant right now.");
      setMessages((prev) => [
        ...prev,
        {
          id: "bot-" + Date.now(),
          sender: "assistant",
          text: "I could not retrieve your clinical record at this moment. Please try again in a few seconds.",
          time: "Just now",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col h-[640px]">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mr-3 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0 flex items-center gap-1.5">
              Health Assistant
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            </h5>
            <span className="text-[11px] text-slate-400">
              Personalized EHR-Connected AI Care Companion
            </span>
          </div>
        </div>

        <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
          <AlertCircle className="w-3 h-3 mr-1 text-slate-400" />
          Not a substitute for emergency care
        </span>
      </div>

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 ${
              msg.sender === "user" ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold ${
                msg.sender === "user"
                  ? "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
                  : "bg-primary text-white"
              }`}
            >
              {msg.sender === "user" ? (
                <User className="w-3.5 h-3.5" />
              ) : (
                <Bot className="w-3.5 h-3.5" />
              )}
            </div>

            <div
              className={`max-w-[75%] rounded-xs p-3 text-xs leading-relaxed ${
                msg.sender === "user"
                  ? "bg-primary text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
              }`}
            >
              <p className="whitespace-pre-line mb-1">{msg.text}</p>
              <span
                className={`text-[10px] block text-right ${
                  msg.sender === "user" ? "text-primary-foreground/70" : "text-slate-400"
                }`}
              >
                {msg.time}
              </span>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <Bot className="w-3.5 h-3.5 animate-pulse" />
            </div>
            <span>Assistant is researching your EHR medical records...</span>
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto">
        <span className="text-[10px] uppercase font-bold text-slate-400 shrink-0">
          Try:
        </span>
        {SUGGESTED_QUESTIONS.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            className="shrink-0 text-[11px] px-2.5 py-1 rounded-sm bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          placeholder="Ask a health question, query medications, or verify vitals..."
          className="h-9 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-transparent flex-1"
        />
        <Button
          onClick={() => handleSend()}
          disabled={!input.trim()}
          className="h-9 px-3 rounded-xs bg-primary text-white hover:bg-primary/95 text-xs font-semibold shrink-0"
        >
          <Send className="w-3.5 h-3.5 mr-1" /> Send
        </Button>
      </div>
    </div>
  );
};
