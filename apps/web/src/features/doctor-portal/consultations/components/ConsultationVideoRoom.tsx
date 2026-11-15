/**
 * @file ConsultationVideoRoom.tsx
 * @description Virtual consultation WebRTC media stream room with device controls.
 *
 * @module features/doctor-portal/consultations/components/ConsultationVideoRoom
 */

import React, { useState } from "react";
import {
  Video,
  Mic,
  MicOff,
  VideoOff,
  PhoneOff,
  MessageSquare,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import user04 from "@/assets/img/users/user-04.jpg";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";

interface ConsultationVideoRoomProps {
  callActive: boolean;
  patientName: string;
  doctorName: string;
  onEndCall: () => void;
  onReconnect: () => void;
}

export const ConsultationVideoRoom: React.FC<ConsultationVideoRoomProps> = ({
  callActive,
  patientName,
  doctorName,
  onEndCall,
  onReconnect,
}) => {
  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(true);

  return (
    <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-900 shadow-xs overflow-hidden">
      {/* Main Video Stream Container */}
      <div className="relative flex-1 min-h-[340px] flex items-center justify-center bg-slate-950">
        {callActive ? (
          <>
            <img
              src={user04}
              alt="Patient Video Feed"
              className="w-full h-full object-cover opacity-90"
            />

            {/* Patient Floating Tag */}
            <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-xs text-white text-xs px-2.5 py-1 rounded-sm flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {patientName} (Patient)
            </div>

            {/* Doctor PiP (Picture in Picture) */}
            <div className="absolute top-3 right-3 w-28 h-20 rounded-xs overflow-hidden border-2 border-white/80 shadow-md">
              <img
                src={doctor01}
                alt={doctorName}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-1 left-1 bg-black/70 text-[10px] text-white px-1.5 rounded-2xs">
                You
              </div>
            </div>
          </>
        ) : (
          <div className="text-center text-slate-400 p-8">
            <VideoOff className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm font-semibold mb-3">Call Ended</p>
            <Button
              size="sm"
              onClick={onReconnect}
              className="rounded-xs bg-primary text-white text-xs"
            >
              Reconnect Consultation
            </Button>
          </div>
        )}
      </div>

      {/* Video Control Bar */}
      <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-3">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setMicOn(!micOn)}
          className={`rounded-full h-9 w-9 border-slate-700 ${
            micOn ? "bg-slate-800 text-white" : "bg-rose-600 text-white border-rose-600"
          }`}
          title={micOn ? "Mute Microphone" : "Unmute Microphone"}
        >
          {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
        </Button>

        <Button
          variant="outline"
          size="icon"
          onClick={() => setVideoOn(!videoOn)}
          className={`rounded-full h-9 w-9 border-slate-700 ${
            videoOn ? "bg-slate-800 text-white" : "bg-rose-600 text-white border-rose-600"
          }`}
          title={videoOn ? "Turn Camera Off" : "Turn Camera On"}
        >
          {videoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
        </Button>

        <Button
          variant="outline"
          size="icon"
          onClick={() => toast.info("Screen sharing initiated")}
          className="rounded-full h-9 w-9 bg-slate-800 border-slate-700 text-white hover:bg-slate-700"
          title="Share Screen"
        >
          <Share2 className="w-4 h-4" />
        </Button>

        <Button
          variant="outline"
          size="icon"
          onClick={() => toast.info("Opening chat panel...")}
          className="rounded-full h-9 w-9 bg-slate-800 border-slate-700 text-white hover:bg-slate-700"
          title="Open Chat"
        >
          <MessageSquare className="w-4 h-4" />
        </Button>

        <Button
          size="icon"
          onClick={onEndCall}
          className="rounded-full h-9 w-9 bg-rose-600 hover:bg-rose-700 text-white"
          title="End Consultation"
        >
          <PhoneOff className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};
