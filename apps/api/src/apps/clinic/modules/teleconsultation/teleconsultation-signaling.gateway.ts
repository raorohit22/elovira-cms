/**
 * @fileoverview WebSocket WebRTC Signaling Gateway for Live Telehealth Consultations
 * @module apps/clinic/modules/teleconsultation/teleconsultation-signaling.gateway
 */

import { Injectable, Logger, OnModuleDestroy, Optional } from '@nestjs/common';
import type { IncomingMessage, Server as HttpServer } from 'http';
import type { Duplex } from 'stream';
import { WebSocket, WebSocketServer } from 'ws';
import { hasAnyPermission } from '../../../../common/utils/permission-matcher';
import { resolveClientNetwork } from '../../../../common/utils/trusted-proxy-ip.helper';
import { IamService } from '../../../../modules/iam/iam.service';
import { NetworkAccessService } from '../../../../modules/security-ops/services/network-access.service';
import { TeleconsultationRepository } from './teleconsultation.repository';

interface RoomPeer {
  socket: WebSocket;
  userId: string;
  tenantId: string;
  roomId: string;
}

@Injectable()
export class TeleconsultationSignalingGateway implements OnModuleDestroy {
  private readonly logger = new Logger(TeleconsultationSignalingGateway.name);
  private wss: WebSocketServer | null = null;
  private readonly rooms = new Map<string, Set<RoomPeer>>();

  constructor(
    @Optional() private readonly iamService?: IamService,
    @Optional() private readonly teleRepo?: TeleconsultationRepository,
    @Optional() private readonly networkAccess?: NetworkAccessService,
  ) {}

  /** Attaches native WebSocket signaling to Nest HTTP server on `/ws/telehealth`. */
  attachToHttpServer(httpServer: HttpServer): void {
    if (this.wss) return;
    this.wss = new WebSocketServer({ noServer: true });

    httpServer.on('upgrade', (req: IncomingMessage, socket: Duplex, head: Buffer) => {
      void this.handleUpgrade(req, socket, head);
    });

    this.logger.log('[TelehealthWS] WebRTC WebSocket signaling ready on /ws/telehealth');
  }

  private async handleUpgrade(req: IncomingMessage, socket: Duplex, head: Buffer): Promise<void> {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    if (!reqUrl.pathname.endsWith('/ws/telehealth')) {
      return;
    }

    const roomId = (reqUrl.searchParams.get('roomId') || '').trim();
    const authHeader = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
    const token =
      reqUrl.searchParams.get('token') ||
      (authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '');

    if (!roomId || !token || !this.iamService) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }

    const user = await this.iamService.validateToken(token);
    if (!user) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }

    if (this.networkAccess) {
      const resolvedNet = resolveClientNetwork(req.socket?.remoteAddress, req.headers, process.env.TRUST_PROXY);
      const netCheck = await this.networkAccess.evaluateAccess({
        tenantId: user.tenantId,
        clientIp: resolvedNet.clientIp,
        userId: user.id,
        roles: user.roles,
        branchId: user.branchId,
      });
      if (!netCheck.allowed) {
        socket.write(`HTTP/1.1 ${netCheck.code === 'PASSWORD_RESET_REQUIRED' ? '423 Locked' : '403 Forbidden'}\r\n\r\n`);
        socket.destroy();
        return;
      }
    }

    if (user.sid && (await this.iamService.isSessionLocked(user.sid))) {
      socket.write('HTTP/1.1 423 Locked\r\n\r\n');
      socket.destroy();
      return;
    }

    const canAccessTelehealth = Boolean(
      user.isSuperAdmin
      || hasAnyPermission(user.permissions || [], [
        '*',
        'clinic:*',
        'clinic:telehealth:read',
        'clinic:doctor-portal:read',
      ]),
    );
    if (!canAccessTelehealth) {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
      socket.destroy();
      return;
    }

    const isStaffReader = Boolean(
      user.isSuperAdmin
      || hasAnyPermission(user.permissions || [], [
        'clinic:*',
        'clinic:encounters:read',
        'clinic:doctor-portal:read',
        'clinic:appointments:read',
      ]),
    );
    if (!isStaffReader && this.teleRepo) {
      const sessions = await this.teleRepo.listSessions(user.tenantId || 'system');
      const room = sessions.find((s) => s.meetingRoomId === roomId || s.id === roomId);
      if (!room || !user.patientId || room.patientId !== user.patientId) {
        socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
        socket.destroy();
        return;
      }
    }

    this.wss?.handleUpgrade(req, socket, head, (ws) => {
      this.registerPeer(ws, user.tenantId || 'system', roomId, user.id);
    });
  }

  private registerPeer(socket: WebSocket, tenantId: string, roomId: string, userId: string): void {
    const key = `${tenantId}:${roomId}`;
    const peer: RoomPeer = { socket, userId, tenantId, roomId };
    if (!this.rooms.has(key)) this.rooms.set(key, new Set());
    this.rooms.get(key)!.add(peer);

    if (this.teleRepo) {
      void this.teleRepo.markRoomConnected(tenantId, roomId).catch(() => undefined);
    }

    this.broadcastToOthers(key, peer, {
      type: 'peer-joined',
      senderUserId: userId,
      roomId,
      payload: { connectedPeers: this.rooms.get(key)!.size },
    });

    socket.on('message', async (raw) => {
      try {
        const parsed = JSON.parse(raw.toString('utf8')) as {
          type?: 'offer' | 'answer' | 'ice-candidate';
          payload?: Record<string, unknown>;
        };
        if (!parsed.type) return;
        if (this.teleRepo) {
          await this.teleRepo.recordSignal(tenantId, roomId, userId, parsed.type, parsed.payload || {}).catch(() => undefined);
        }
        this.broadcastToOthers(key, peer, {
          type: parsed.type,
          senderUserId: userId,
          roomId,
          payload: parsed.payload || {},
        });
      } catch {
        // Ignore malformed signaling frames
      }
    });

    socket.on('close', () => {
      this.rooms.get(key)?.delete(peer);
      if (this.rooms.get(key)?.size === 0) {
        this.rooms.delete(key);
      } else {
        this.broadcastToOthers(key, peer, {
          type: 'peer-left',
          senderUserId: userId,
          roomId,
          payload: {},
        });
      }
    });
  }

  private broadcastToOthers(key: string, sender: RoomPeer, msg: Record<string, unknown>): void {
    const peers = this.rooms.get(key);
    if (!peers) return;
    const encoded = JSON.stringify(msg);
    for (const p of peers) {
      if (p.socket !== sender.socket && p.socket.readyState === WebSocket.OPEN) {
        p.socket.send(encoded);
      }
    }
  }

  async onModuleDestroy(): Promise<void> {
    for (const peers of this.rooms.values()) {
      for (const p of peers) {
        p.socket.terminate();
      }
    }
    this.rooms.clear();
    if (this.wss) {
      await new Promise<void>((resolve) => this.wss!.close(() => resolve()));
      this.wss = null;
    }
  }
}
