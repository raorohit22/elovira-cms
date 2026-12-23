/**
 * @fileoverview Real-Time WebSocket Notification Gateway (/ws/notifications)
 * @module modules/notifications/gateways/notification-realtime.gateway
 */

import { Injectable, Logger, OnModuleDestroy, OnModuleInit, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import type { IncomingMessage, Server as HttpServer } from 'http';
import type { Duplex } from 'stream';
import { WebSocket, WebSocketServer } from 'ws';
import type { NotificationRealtimeEvent, NotificationRealtimeTicketResponse } from '@elovira/contracts';
import type { AuthenticatedUser } from '../../../common/types/auth.types';
import { resolveClientNetwork } from '../../../common/utils/trusted-proxy-ip.helper';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { IamService } from '../../iam/iam.service';
import { NetworkAccessService } from '../../security-ops/services/network-access.service';
import { NotificationsService } from '../notifications.service';

interface TicketPayload {
  userId: string;
  tenantId: string;
  branchId?: string;
  sid?: string;
  createdAt: number;
}

@Injectable()
export class NotificationRealtimeGateway implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(NotificationRealtimeGateway.name);
  private wss: WebSocketServer | null = null;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private unregisterBus?: () => void;
  private readonly userSockets = new Map<string, Set<WebSocket>>();
  private readonly channelUnsubs = new Map<string, () => Promise<void>>();
  private readonly localTickets = new Map<string, TicketPayload & { expiresAt: number }>();

  constructor(
    private readonly notificationsService: NotificationsService,
    @Optional() private readonly redisService?: RedisService,
    @Optional() private readonly iamService?: IamService,
    @Optional() private readonly networkAccess?: NetworkAccessService,
  ) {}

  onModuleInit(): void {
    this.unregisterBus = this.notificationsService.registerRealtimeListener((event) =>
      this.broadcastEvent(event),
    );
  }

  onModuleDestroy(): void {
    this.unregisterBus?.();
    this.unregisterBus = undefined;
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    for (const sockets of this.userSockets.values()) {
      for (const ws of sockets) {
        try {
          ws.close(1001, 'Server shutting down');
        } catch {
          // ignore
        }
      }
    }
    this.userSockets.clear();
    for (const unsub of this.channelUnsubs.values()) {
      void unsub().catch(() => undefined);
    }
    this.channelUnsubs.clear();
    this.wss?.close();
    this.wss = null;
  }

  /** Mints a single-use short-lived connection ticket (avoids long-lived JWT in WS URLs). */
  async issueConnectionTicket(
    user: AuthenticatedUser,
    tenantId: string,
    branchId?: string,
  ): Promise<NotificationRealtimeTicketResponse> {
    const ticket = `nws_${crypto.randomBytes(24).toString('hex')}`;
    const payload: TicketPayload = {
      userId: user.id,
      tenantId,
      branchId: branchId || user.branchId,
      sid: user.sid,
      createdAt: Date.now(),
    };
    const key = `notif_ws_ticket:${ticket}`;
    if (this.redisService) {
      await this.redisService.set(key, JSON.stringify(payload), 30);
    } else {
      this.localTickets.set(ticket, { ...payload, expiresAt: Date.now() + 30_000 });
    }
    return {
      ticket,
      expiresInSeconds: 30,
      wsPath: '/ws/notifications',
    };
  }

  attachToHttpServer(httpServer: HttpServer): void {
    if (this.wss) return;
    this.wss = new WebSocketServer({ noServer: true });

    httpServer.on('upgrade', (req: IncomingMessage, socket: Duplex, head: Buffer) => {
      void this.handleUpgrade(req, socket, head);
    });

    this.heartbeatTimer = setInterval(() => {
      for (const sockets of this.userSockets.values()) {
        for (const ws of sockets) {
          if (ws.readyState === WebSocket.OPEN) {
            ws.ping();
          }
        }
      }
    }, 30_000);

    this.logger.log('[NotificationWS] Real-time notification gateway ready on /ws/notifications');
  }

  async consumeTicket(ticket: string): Promise<TicketPayload | null> {
    if (!ticket) return null;
    const key = `notif_ws_ticket:${ticket}`;
    if (this.redisService) {
      const raw = await this.redisService.get(key);
      if (raw) {
        await this.redisService.del(key);
        try {
          return JSON.parse(raw) as TicketPayload;
        } catch {
          return null;
        }
      }
    }
    const local = this.localTickets.get(ticket);
    if (local) {
      this.localTickets.delete(ticket);
      if (Date.now() <= local.expiresAt) {
        return local;
      }
    }
    return null;
  }

  private async handleUpgrade(req: IncomingMessage, socket: Duplex, head: Buffer): Promise<void> {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    if (!reqUrl.pathname.endsWith('/ws/notifications')) {
      return;
    }

    const ticket = (reqUrl.searchParams.get('ticket') || '').trim();
    const ticketData = await this.consumeTicket(ticket);
    if (!ticketData) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }

    if (this.iamService) {
      const liveUser = await this.iamService.getUserById(ticketData.userId);
      if (!liveUser) {
        socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
        socket.destroy();
        return;
      }
      if (ticketData.sid && (await this.iamService.isSessionLocked(ticketData.sid))) {
        socket.write('HTTP/1.1 423 Locked\r\n\r\n');
        socket.destroy();
        return;
      }
      if (this.networkAccess) {
        const resolvedNet = resolveClientNetwork(req.socket?.remoteAddress, req.headers, process.env.TRUST_PROXY);
        const netCheck = await this.networkAccess.evaluateAccess({
          tenantId: ticketData.tenantId,
          clientIp: resolvedNet.clientIp,
          userId: liveUser.id,
          roles: liveUser.roles,
          branchId: ticketData.branchId,
        });
        if (!netCheck.allowed) {
          socket.write(`HTTP/1.1 ${netCheck.code === 'PASSWORD_RESET_REQUIRED' ? '423 Locked' : '403 Forbidden'}\r\n\r\n`);
          socket.destroy();
          return;
        }
      }
    }

    this.wss?.handleUpgrade(req, socket, head, (ws) => {
      void this.registerClient(ws, ticketData.tenantId, ticketData.userId);
    });
  }

  private async registerClient(ws: WebSocket, tenantId: string, userId: string): Promise<void> {
    const key = `${tenantId}:${userId}`;
    if (!this.userSockets.has(key)) {
      this.userSockets.set(key, new Set());
    }
    this.userSockets.get(key)!.add(ws);

    if (this.redisService && !this.channelUnsubs.has(key)) {
      const redisChannel = `elovira:notif:user:${tenantId}:${userId}`;
      const unsub = await this.redisService.subscribe(redisChannel, (_ch, message) => {
        this.deliverLocal(key, message);
      });
      this.channelUnsubs.set(key, unsub);
    }

    const summary = await this.notificationsService.getUnreadSummary(userId, tenantId);
    const snapshot: NotificationRealtimeEvent = {
      type: 'notification.connected',
      tenantId,
      userId,
      summary,
      timestamp: new Date().toISOString(),
    };
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(snapshot));
    }

    ws.on('close', () => {
      const current = this.userSockets.get(key);
      if (!current) return;
      current.delete(ws);
      if (current.size === 0) {
        this.userSockets.delete(key);
        const unsub = this.channelUnsubs.get(key);
        if (unsub) {
          this.channelUnsubs.delete(key);
          void unsub().catch(() => undefined);
        }
      }
    });
  }

  private async broadcastEvent(event: NotificationRealtimeEvent): Promise<void> {
    const key = `${event.tenantId}:${event.userId}`;
    const serialized = JSON.stringify(event);
    if (this.redisService) {
      await this.redisService.publish(`elovira:notif:user:${event.tenantId}:${event.userId}`, serialized);
      return;
    }
    this.deliverLocal(key, serialized);
  }

  private deliverLocal(key: string, serialized: string): void {
    const sockets = this.userSockets.get(key);
    if (!sockets || sockets.size === 0) return;
    for (const ws of sockets) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(serialized);
      }
    }
  }
}
