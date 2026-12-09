/**
 * @file ConsultationVideoRoom.tsx
 * @description Real WebRTC Peer-to-Peer Video & Audio Consultation Room with WebSocket + REST signaling fallback.
 * @module features/doctor-portal/consultations/components/ConsultationVideoRoom
 */

import React, { useEffect, useRef, useState } from "react";
import { Mic, MicOff, PhoneOff, Share2, Video, VideoOff, Wifi } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api-client";

interface ConsultationVideoRoomProps {
  roomId: string;
  callActive: boolean;
  patientName: string;
  doctorName: string;
  onEndCall: () => void;
  onReconnect: () => void;
}

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:3000";

export const ConsultationVideoRoom: React.FC<ConsultationVideoRoomProps> = ({
  roomId,
  callActive,
  patientName,
  doctorName,
  onEndCall,
  onReconnect,
}) => {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(true);
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);
  const [peerState, setPeerState] = useState<string>("Connecting");

  useEffect(() => {
    if (!callActive || !roomId) return;
    let cancelled = false;

    const sendSignal = async (signalType: "offer" | "answer" | "ice-candidate", payload: unknown) => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: signalType, payload }));
        return;
      }
      await apiClient.post(`/clinic/teleconsultations/${roomId}/signal`, { signalType, payload }).catch(() => undefined);
    };

    const startMediaAndSignaling = async () => {
      const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
      pcRef.current = pc;

      pc.ontrack = (event) => {
        if (remoteVideoRef.current && event.streams[0]) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
      };

      pc.onconnectionstatechange = () => {
        setPeerState(pc.connectionState || "ready");
      };

      pc.onicecandidate = (e) => {
        if (e.candidate) {
          void sendSignal("ice-candidate", e.candidate.toJSON());
        }
      };

      if (navigator.mediaDevices?.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          localStreamRef.current = stream;
          if (localVideoRef.current) localVideoRef.current.srcObject = stream;
          stream.getTracks().forEach((t) => pc.addTrack(t, stream));
          setMediaNotice(null);
        } catch {
          setMediaNotice("Camera or microphone unavailable — audio/video tracks disabled");
        }
      } else {
        setMediaNotice("Browser MediaDevices API unavailable on insecure origin");
      }

      const token = localStorage.getItem("accessToken") || "";
      if (token) {
        const wsUrl = `${API_BASE.replace(/^http/i, "ws")}/ws/telehealth?roomId=${encodeURIComponent(roomId)}&token=${encodeURIComponent(token)}`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = async () => {
          setPeerState("Signaling Ready");
          const offer = await pc.createOffer().catch(() => null);
          if (offer) {
            await pc.setLocalDescription(offer);
            await sendSignal("offer", offer);
          }
        };

        ws.onmessage = async (ev) => {
          try {
            const msg = JSON.parse(String(ev.data)) as { type?: string; payload?: unknown };
            if (msg.type === "offer" && msg.payload) {
              await pc.setRemoteDescription(new RTCSessionDescription(msg.payload as RTCSessionDescriptionInit));
              const ans = await pc.createAnswer();
              await pc.setLocalDescription(ans);
              await sendSignal("answer", ans);
            } else if (msg.type === "answer" && msg.payload) {
              await pc.setRemoteDescription(new RTCSessionDescription(msg.payload as RTCSessionDescriptionInit));
            } else if (msg.type === "ice-candidate" && msg.payload) {
              await pc.addIceCandidate(new RTCIceCandidate(msg.payload as RTCIceCandidateInit));
            }
          } catch {
            // Ignore malformed peer frames
          }
        };
      }
    };

    void startMediaAndSignaling();

    return () => {
      cancelled = true;
      wsRef.current?.close();
      wsRef.current = null;
      pcRef.current?.close();
      pcRef.current = null;
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    };
  }, [callActive, roomId]);

  const toggleMic = () => {
    const next = !micOn;
    localStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
    setMicOn(next);
  };

  const toggleVideo = () => {
    const next = !videoOn;
    localStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = next;
    });
    setVideoOn(next);
  };

  const handleScreenShare = async () => {
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const screenTrack = displayStream.getVideoTracks()[0];
      const sender = pcRef.current?.getSenders().find((s) => s.track?.kind === "video");
      if (sender && screenTrack) {
        await sender.replaceTrack(screenTrack);
      }
      if (localVideoRef.current) localVideoRef.current.srcObject = displayStream;
      toast.success("Screen sharing active");
    } catch {
      toast.error("Screen sharing canceled or unavailable");
    }
  };

  return (
    <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-900 shadow-xs overflow-hidden">
      <div className="relative flex-1 min-h-[340px] flex items-center justify-center bg-slate-950">
        {callActive ? (
          <>
            <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full max-h-[420px] object-cover" />
            <div className="absolute top-3 left-3 bg-black/70 text-white text-xs px-2.5 py-1 rounded-sm flex items-center gap-2">
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              <span>{patientName} &bull; Room {roomId} ({peerState})</span>
            </div>
            {mediaNotice && (
              <div className="absolute bottom-3 left-3 bg-amber-950/90 border border-amber-600/50 text-amber-200 text-[11px] px-2.5 py-1 rounded-xs">
                {mediaNotice}
              </div>
            )}
            <div className="absolute top-3 right-3 w-32 h-24 rounded-xs overflow-hidden border-2 border-white/80 bg-slate-800 shadow-md">
              <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
              <div className="absolute bottom-1 left-1 bg-black/70 text-[10px] text-white px-1.5 rounded-2xs">
                {doctorName}
              </div>
            </div>
          </>
        ) : (
          <div className="text-center text-slate-400 p-8">
            <VideoOff className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm font-semibold mb-3">Consultation Ended</p>
            <Button size="sm" onClick={onReconnect} className="rounded-xs bg-primary text-white text-xs">
              Reconnect Room
            </Button>
          </div>
        )}
      </div>

      <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-3">
        <Button variant="outline" size="icon" onClick={toggleMic} className={`rounded-full h-9 w-9 border-slate-700 ${micOn ? "bg-slate-800 text-white" : "bg-rose-600 text-white border-rose-600"}`} title={micOn ? "Mute" : "Unmute"}>
          {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
        </Button>
        <Button variant="outline" size="icon" onClick={toggleVideo} className={`rounded-full h-9 w-9 border-slate-700 ${videoOn ? "bg-slate-800 text-white" : "bg-rose-600 text-white border-rose-600"}`} title={videoOn ? "Camera Off" : "Camera On"}>
          {videoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
        </Button>
        <Button variant="outline" size="icon" onClick={handleScreenShare} className="rounded-full h-9 w-9 bg-slate-800 border-slate-700 text-white hover:bg-slate-700" title="Share Screen">
          <Share2 className="w-4 h-4" />
        </Button>
        <Button size="icon" onClick={onEndCall} className="rounded-full h-9 w-9 bg-rose-600 hover:bg-rose-700 text-white" title="End Call">
          <PhoneOff className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};
