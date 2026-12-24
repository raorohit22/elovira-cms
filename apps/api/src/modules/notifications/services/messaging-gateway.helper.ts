/**
 * @fileoverview Physical SMTP Email, Twilio SMS/WhatsApp & Delivery Persistence Helpers
 * @module modules/notifications/services/messaging-gateway.helper
 */

import * as crypto from 'crypto';
import * as nodemailer from 'nodemailer';
import { DatabaseService } from '../../../infrastructure/database/database.service';

export interface GatewaySendResult {
  delivered: boolean;
  provider: string;
  messageId?: string;
  error?: string;
}

export interface SmtpGatewayConfig {
  provider?: string;
  host?: string;
  port?: number;
  secure?: boolean;
  user?: string;
  password?: string;
  fromEmail?: string;
  fromName?: string;
  sendgridApiKey?: string;
}

export interface SmsGatewayConfig {
  provider?: string;
  accountSid?: string;
  authToken?: string;
  fromNumber?: string;
  webhookUrl?: string;
}

export async function sendEmailViaGateway(
  cfg: SmtpGatewayConfig,
  params: { to: string; subject: string; text: string; html?: string },
): Promise<GatewaySendResult> {
  const sendgridKey = cfg.sendgridApiKey || process.env.SENDGRID_API_KEY;
  if ((cfg.provider === 'send-grid' || (!cfg.host && !process.env.SMTP_HOST && sendgridKey)) && sendgridKey) {
    return sendViaSendGrid({ ...cfg, sendgridApiKey: sendgridKey }, params);
  }
  const host = cfg.host || process.env.SMTP_HOST;
  const port = Number(cfg.port || process.env.SMTP_PORT || 587);
  if (!host) {
    return { delivered: false, provider: 'smtp', error: 'SMTP host is not configured' };
  }

  try {
    const smtpUser = cfg.user || process.env.SMTP_USER;
    const smtpPass = cfg.password || process.env.SMTP_PASS;
    const hasAuth = Boolean(smtpUser && smtpPass);
    const transport = nodemailer.createTransport({
      host,
      port,
      secure: Boolean(cfg.secure || port === 465),
      auth: hasAuth ? { user: smtpUser, pass: smtpPass } : undefined,
      tls: host === 'localhost' || host === 'mailpit' ? { rejectUnauthorized: false } : undefined,
    });

    const fromAddr = cfg.fromEmail || process.env.SMTP_FROM || process.env.MAIL_FROM || 'no-reply@elovira.dev';
    const info = await transport.sendMail({
      from: cfg.fromName ? `"${cfg.fromName}" <${fromAddr}>` : fromAddr,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html || `<p>${params.text}</p>`,
    });

    return { delivered: true, provider: `smtp:${host}:${port}`, messageId: info.messageId };
  } catch (err) {
    return { delivered: false, provider: `smtp:${host}:${port}`, error: (err as Error).message };
  }
}

async function sendViaSendGrid(
  cfg: SmtpGatewayConfig,
  params: { to: string; subject: string; text: string },
): Promise<GatewaySendResult> {
  try {
    const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.sendgridApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: params.to }] }],
        from: { email: cfg.fromEmail || 'no-reply@elovira.dev', name: cfg.fromName || 'Elovira Clinic' },
        subject: params.subject,
        content: [{ type: 'text/plain', value: params.text }],
      }),
    });
    if (!res.ok) return { delivered: false, provider: 'sendgrid', error: `HTTP ${res.status}` };
    return { delivered: true, provider: 'sendgrid', messageId: res.headers.get('x-message-id') || `sg_${Date.now()}` };
  } catch (err) {
    return { delivered: false, provider: 'sendgrid', error: (err as Error).message };
  }
}

export async function sendSmsOrWhatsappViaGateway(
  channel: 'SMS' | 'WHATSAPP',
  cfg: SmsGatewayConfig,
  params: { to: string; body: string },
): Promise<GatewaySendResult> {
  if (cfg.webhookUrl) {
    return sendViaSmsWebhook(channel, cfg.webhookUrl, params);
  }
  const sid = cfg.accountSid || process.env.TWILIO_ACCOUNT_SID;
  const token = cfg.authToken || process.env.TWILIO_AUTH_TOKEN;
  const fromRaw = cfg.fromNumber || process.env.TWILIO_FROM_NUMBER;
  if (!sid || !token || !fromRaw) {
    return {
      delivered: false,
      provider: channel === 'WHATSAPP' ? 'twilio-whatsapp' : 'twilio-sms',
      error: `${channel} gateway credentials are not configured`,
    };
  }

  const formatAddr = (num: string) =>
    channel === 'WHATSAPP' && !num.startsWith('whatsapp:') ? `whatsapp:${num}` : num;

  try {
    const form = new URLSearchParams({ To: formatAddr(params.to), From: formatAddr(fromRaw), Body: params.body });
    const authHeader = Buffer.from(`${sid}:${token}`).toString('base64');
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: { Authorization: `Basic ${authHeader}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });
    const payload = (await res.json()) as { sid?: string; message?: string };
    if (!res.ok) return { delivered: false, provider: 'twilio', error: payload.message || `HTTP ${res.status}` };
    return { delivered: true, provider: 'twilio', messageId: payload.sid };
  } catch (err) {
    return { delivered: false, provider: 'twilio', error: (err as Error).message };
  }
}

async function sendViaSmsWebhook(
  channel: 'SMS' | 'WHATSAPP',
  webhookUrl: string,
  params: { to: string; body: string },
): Promise<GatewaySendResult> {
  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel, to: params.to, body: params.body }),
    });
    if (!res.ok) return { delivered: false, provider: 'webhook', error: `Webhook returned HTTP ${res.status}` };
    return { delivered: true, provider: 'webhook', messageId: `wh_${Date.now()}` };
  } catch (err) {
    return { delivered: false, provider: 'webhook', error: (err as Error).message };
  }
}

export async function lookupRecipientContact(
  dbService: DatabaseService | undefined,
  tenantId: string,
  userOrPatientId: string,
): Promise<{ email?: string; phone?: string } | null> {
  if (!dbService) return null;
  try {
    const res = await dbService.query<{ email: string | null; phone: string | null }>(
      `SELECT email, phone FROM cln_patients WHERE tenant_id = $1 AND id = $2
       UNION ALL
       SELECT email,
              COALESCE(
                NULLIF(metadata->>'phone', ''),
                NULLIF(metadata->>'phoneNumber', ''),
                NULLIF(metadata->>'mobile', '')
              ) AS phone
       FROM users
       WHERE tenant_id = $1 AND id = $2 AND status = 'active'
       LIMIT 1`,
      [tenantId, userOrPatientId],
      tenantId,
    );
    return res.rows[0] ? { email: res.rows[0].email || undefined, phone: res.rows[0].phone || undefined } : null;
  } catch {
    return null;
  }
}

export async function insertDeliveryLog(
  dbService: DatabaseService | undefined,
  tenantId: string,
  entry: {
    dispatchId: string;
    notificationId?: string;
    recipientUserId?: string;
    branchId?: string;
    channel: string;
    provider: string;
    recipient: string;
    subject?: string;
    body?: string;
    status: string;
    attempts?: number;
    providerMessageId?: string;
    errorMessage?: string;
    metadata?: Record<string, unknown>;
  },
): Promise<void> {
  if (!dbService?.getPool?.()) return;
  try {
    await dbService.query(
      `INSERT INTO notification_delivery_logs
        (id, tenant_id, dispatch_id, notification_id, recipient_user_id, branch_id, channel, provider, recipient, subject, body, status, attempts, provider_message_id, error_message, failed_at, metadata_json)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, CASE WHEN $12 = 'FAILED' THEN NOW() ELSE NULL END, $16)`,
      [
        `dlog_${crypto.randomBytes(8).toString('hex')}`,
        tenantId,
        entry.dispatchId,
        entry.notificationId || null,
        entry.recipientUserId || null,
        entry.branchId || null,
        entry.channel,
        entry.provider,
        entry.recipient,
        entry.subject || null,
        entry.body || null,
        entry.status,
        entry.attempts || 1,
        entry.providerMessageId || null,
        entry.errorMessage || null,
        JSON.stringify(entry.metadata || {}),
      ],
      tenantId,
    );
  } catch {
    // Non-fatal audit insert
  }
}
