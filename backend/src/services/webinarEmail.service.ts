import crypto from 'crypto';
import nodemailer, { Transporter } from 'nodemailer';
import { DEFAULT_PORTAL_URL, env } from '../config/env';
import { getPortalBaseUrl, isEmailConfigured } from './email.service';

export function getPublicEmailLinkBase(): string {
  const raw = getPortalBaseUrl();
  if (!raw || /localhost|127\.0\.0\.1/i.test(raw)) {
    return DEFAULT_PORTAL_URL;
  }
  return raw;
}

export interface WebinarTemplateVariables {
  studentName: string;
  collegeName: string;
  eventTitle: string;
  eventSubtitle: string;
  eventDescription: string;
  speakerName: string;
  speakerDesignation: string;
  coSpeakerName?: string;
  coSpeakerDesignation?: string;
  eventDate: string;
  eventTime: string;
  meetingPlatform: string;
  meetingLink: string;
  whatsappGroupUrl?: string;
  organizerName: string;
  contactEmail: string;
  additionalInstructions: string;
  unsubscribeUrl: string;
  bannerUrl?: string;
}

export const DEFAULT_WEBINAR_SUBJECT =
  'Invitation: {{eventTitle}} – {{organizerName}}';

export const DEFAULT_WEBINAR_BODY_TEMPLATE = `Dear {{studentName}},

Greetings from {{organizerName}}!

We are delighted to invite you to our upcoming session:

{{eventTitle}}
{{eventSubtitle}}

{{eventDescription}}

Please make sure to join 5 minutes before the scheduled start time using the meeting access link below. {{additionalInstructions}}

We look forward to your active participation!

Warm Regards,
Team {{organizerName}}
Contact: {{contactEmail}}`;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeTemplateInput(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<(object|embed|style|link|meta)[^>]*>([\s\S]*?<\/\1>)?/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(javascript|vbscript|data:text\/html)\s*:/gi, 'blocked:')
    .trim();
}

export function isValidHttpUrl(url?: string): boolean {
  if (!url || !url.trim()) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatEventDate(date: Date, timezone = 'Asia/Kolkata'): string {
  const dt = new Date(date);
  if (Number.isNaN(dt.getTime())) return '';
  try {
    return dt.toLocaleDateString('en-IN', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      timeZone: timezone || 'Asia/Kolkata',
    });
  } catch {
    return dt.toDateString();
  }
}

export function interpolateWebinarPlaceholders(
  template: string,
  vars: WebinarTemplateVariables,
  escapeValues: boolean
): string {
  const map: Record<string, string> = {
    studentName: vars.studentName || 'Student',
    collegeName: vars.collegeName || '',
    eventTitle: vars.eventTitle || '',
    eventSubtitle: vars.eventSubtitle || '',
    eventDescription: vars.eventDescription || '',
    speakerName: vars.speakerName || '',
    speakerDesignation: vars.speakerDesignation || '',
    speaker2Name: vars.coSpeakerName || '',
    speaker2Designation: vars.coSpeakerDesignation || '',
    eventDate: vars.eventDate || '',
    eventTime: vars.eventTime || '',
    meetingPlatform: vars.meetingPlatform || 'Google Meet',
    meetingLink: vars.meetingLink || '',
    whatsappGroupUrl: vars.whatsappGroupUrl || '',
    organizerName: vars.organizerName || 'Elite Digital Solutions',
    contactEmail: vars.contactEmail || 'elitetechsolutions04@gmail.com',
    additionalInstructions: vars.additionalInstructions || '',
    unsubscribeUrl: vars.unsubscribeUrl || `${getPublicEmailLinkBase()}/webinar-preferences`,
  };

  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_match, key: string) => {
    const val = map[key] ?? '';
    return escapeValues ? escapeHtml(val) : val;
  });
}

export function renderWebinarInvitationEmail(input: {
  subjectTemplate: string;
  bodyTemplate: string;
  ctaLabel?: string;
  vars: WebinarTemplateVariables;
}): { subject: string; html: string; text: string } {
  const cleanSubjectTpl = sanitizeTemplateInput(input.subjectTemplate || DEFAULT_WEBINAR_SUBJECT);
  const cleanBodyTpl = sanitizeTemplateInput(input.bodyTemplate || DEFAULT_WEBINAR_BODY_TEMPLATE);

  const subject = interpolateWebinarPlaceholders(cleanSubjectTpl, input.vars, false)
    .replace(/[\r\n]+/g, ' ')
    .slice(0, 300);

  const interpolatedBody = interpolateWebinarPlaceholders(cleanBodyTpl, input.vars, true);
  // Convert plain newlines outside simple HTML tags to <br /> cleanly
  const hasBlockTags = /<(p|div|table|ul|ol|h[1-4]|br)\b/i.test(interpolatedBody);
  const bodyHtml = hasBlockTags
    ? interpolatedBody
    : interpolatedBody
        .split(/\n{2,}/)
        .map((para) => `<p style="margin:0 0 14px 0;color:#374151;font-size:14px;line-height:1.65;">${para.replace(/\n/g, '<br />')}</p>`)
        .join('');

  const ctaLabel = escapeHtml((input.ctaLabel || 'Join Webinar').trim() || 'Join Webinar');
  const safeMeetLink = isValidHttpUrl(input.vars.meetingLink) ? input.vars.meetingLink.trim() : '';
  const safeWhatsappUrl = isValidHttpUrl(input.vars.whatsappGroupUrl)
    ? (input.vars.whatsappGroupUrl || '').trim()
    : '';
  const safeBannerUrl = isValidHttpUrl(input.vars.bannerUrl) ? (input.vars.bannerUrl || '').trim() : '';
  const safeUnsubUrl = input.vars.unsubscribeUrl || `${getPublicEmailLinkBase()}/webinar-preferences`;

  const speaker1Display = input.vars.speakerDesignation
    ? `${input.vars.speakerName} (${input.vars.speakerDesignation})`
    : input.vars.speakerName;
  const speaker2Name = (input.vars.coSpeakerName || '').trim();
  const speaker2Desig = (input.vars.coSpeakerDesignation || '').trim();
  const speaker2Display = speaker2Name
    ? speaker2Desig
      ? `${speaker2Name} (${speaker2Desig})`
      : speaker2Name
    : '';
  const hasTwoSpeakers = Boolean(speaker2Display);

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F3F4F6;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;background-color:#F3F4F6;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background-color:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #E5E7EB;">
            <tr>
              <td style="background-color:#020617;padding:24px 28px;border-bottom:3px solid #D4A017;">
                <p style="margin:0;color:#8BB5FF;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">
                  ${escapeHtml(input.vars.organizerName || 'Elite Digital Solutions')} &bull; Elite CareerHub
                </p>
                <h1 style="margin:6px 0 0 0;color:#FFFFFF;font-size:21px;font-weight:700;line-height:1.3;">
                  ${escapeHtml(input.vars.eventTitle)}
                </h1>
                ${
                  input.vars.eventSubtitle
                    ? `<p style="margin:6px 0 0 0;color:#D4A017;font-size:13px;font-weight:600;">${escapeHtml(input.vars.eventSubtitle)}</p>`
                    : ''
                }
              </td>
            </tr>
            ${
              safeBannerUrl
                ? `<tr>
                    <td style="padding:0;background-color:#0F172A;">
                      <img src="${escapeHtml(safeBannerUrl)}" alt="${escapeHtml(input.vars.eventTitle)}" style="display:block;width:100%;max-height:240px;object-fit:cover;" />
                    </td>
                  </tr>`
                : ''
            }
            <tr>
              <td style="padding:28px;">
                <span style="display:inline-block;background-color:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE;font-size:11px;font-weight:600;padding:4px 10px;border-radius:999px;margin-bottom:16px;letter-spacing:0.3px;">
                  Webinar Session Invitation
                </span>
                ${bodyHtml}
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0;border:1px solid #E5E7EB;border-radius:8px;border-collapse:collapse;background-color:#F9FAFB;">
                  <tr>
                    <td colspan="2" style="padding:10px 14px;background-color:#0F172A;color:#FFFFFF;font-size:12px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;">
                      Event Details
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:9px 14px;border-bottom:1px solid #E5E7EB;color:#4B5563;font-size:13px;font-weight:600;width:36%;">Date</td>
                    <td style="padding:9px 14px;border-bottom:1px solid #E5E7EB;color:#111827;font-size:13px;">${escapeHtml(input.vars.eventDate)}</td>
                  </tr>
                  <tr>
                    <td style="padding:9px 14px;border-bottom:1px solid #E5E7EB;color:#4B5563;font-size:13px;font-weight:600;">Time</td>
                    <td style="padding:9px 14px;border-bottom:1px solid #E5E7EB;color:#111827;font-size:13px;">${escapeHtml(input.vars.eventTime)}</td>
                  </tr>
                  <tr>
                    <td style="padding:9px 14px;border-bottom:1px solid #E5E7EB;color:#4B5563;font-size:13px;font-weight:600;">Platform</td>
                    <td style="padding:9px 14px;border-bottom:1px solid #E5E7EB;color:#111827;font-size:13px;">${escapeHtml(input.vars.meetingPlatform)}</td>
                  </tr>
                  <tr>
                    <td style="padding:9px 14px;color:#4B5563;font-size:13px;font-weight:600;">${hasTwoSpeakers ? 'Speakers' : 'Speaker'}</td>
                    <td style="padding:9px 14px;color:#111827;font-size:13px;">${escapeHtml(speaker1Display)}${hasTwoSpeakers ? `<br />${escapeHtml(speaker2Display)}` : ''}</td>
                  </tr>
                </table>
                ${
                  safeMeetLink
                    ? `<div style="margin:22px 0;padding:18px;border-radius:10px;background-color:#F8FAFC;border:1px solid #E2E8F0;text-align:center;">
                        <a href="${escapeHtml(safeMeetLink)}" style="display:inline-block;background-color:#2563EB;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:12px 26px;border-radius:8px;">
                          ${ctaLabel}
                        </a>
                        <p style="margin:12px 0 0 0;color:#475569;font-size:12px;word-break:break-all;">
                          Meeting Link: <a href="${escapeHtml(safeMeetLink)}" style="color:#1D4ED8;">${escapeHtml(safeMeetLink)}</a>
                        </p>
                      </div>`
                    : ''
                }
                ${
                  safeWhatsappUrl
                    ? `<div style="margin:18px 0 6px 0;padding:18px;border-radius:10px;background-color:#F0FDF4;border:1px solid #BBF7D0;text-align:center;">
                        <p style="margin:0 0 8px 0;color:#166534;font-size:13px;font-weight:700;">
                          Stay Connected — Official WhatsApp Community
                        </p>
                        <p style="margin:0 0 14px 0;color:#374151;font-size:12px;line-height:1.5;">
                          Join our WhatsApp group for session updates, Q&amp;A announcements, and shared resources.
                        </p>
                        <a href="${escapeHtml(safeWhatsappUrl)}" style="display:inline-block;background-color:#16A34A;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:13px;padding:10px 22px;border-radius:8px;">
                          Join WhatsApp Group
                        </a>
                        <p style="margin:10px 0 0 0;color:#475569;font-size:11px;word-break:break-all;">
                          WhatsApp Group: <a href="${escapeHtml(safeWhatsappUrl)}" style="color:#15803D;">${escapeHtml(safeWhatsappUrl)}</a>
                        </p>
                      </div>`
                    : ''
                }
              </td>
            </tr>
            <tr>
              <td style="background-color:#0F172A;padding:18px 28px;color:#9CA3AF;font-size:11px;line-height:1.6;">
                <strong style="color:#E5E7EB;">${escapeHtml(input.vars.organizerName || 'Elite Digital Solutions')}</strong> &bull; Elite CareerHub<br />
                Contact: <a href="mailto:${escapeHtml(input.vars.contactEmail)}" style="color:#8BB5FF;text-decoration:none;">${escapeHtml(input.vars.contactEmail)}</a><br />
                <a href="${escapeHtml(safeUnsubUrl)}" style="color:#94A3B8;text-decoration:underline;">Unsubscribe or manage webinar invitation preferences</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const plainBody = interpolateWebinarPlaceholders(cleanBodyTpl, input.vars, false)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '');

  const text = [
    plainBody,
    '',
    'EVENT DETAILS',
    `Date: ${input.vars.eventDate}`,
    `Time: ${input.vars.eventTime}`,
    `Platform: ${input.vars.meetingPlatform}`,
    hasTwoSpeakers ? `Speakers: ${speaker1Display} & ${speaker2Display}` : `Speaker: ${speaker1Display}`,
    ...(safeMeetLink ? [`Meeting Link: ${safeMeetLink}`] : []),
    ...(safeWhatsappUrl ? [`Join WhatsApp Group: ${safeWhatsappUrl}`] : []),
    '',
    `Contact: ${input.vars.contactEmail}`,
    `Unsubscribe: ${safeUnsubUrl}`,
  ].join('\n');

  return { subject, html, text };
}

export function createPooledSmtpTransport(): Transporter | null {
  if (!isEmailConfigured()) return null;
  const isFreeWebmailHost = /gmail\.com|yahoo\.com|outlook\.com|hotmail\.com/i.test(env.smtpHost);
  return nodemailer.createTransport({
    host: env.smtpHost.trim(),
    port: env.smtpPort || 465,
    secure: (env.smtpPort || 465) === 465,
    pool: true,
    maxConnections: isFreeWebmailHost ? 1 : 3,
    maxMessages: 50,
    rateDelta: isFreeWebmailHost ? 1200 : 1000,
    rateLimit: isFreeWebmailHost ? 1 : 5,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: env.smtpUser.trim(),
      pass: env.smtpPass.trim(),
    },
  });
}

export async function dispatchWebinarEmail(
  transporter: Transporter | null,
  params: {
    to: string;
    subject: string;
    html: string;
    text: string;
    unsubscribeUrl: string;
    replyTo?: string;
  }
): Promise<{
  sent: boolean;
  smtpConfigured: boolean;
  messageId?: string;
  error?: string;
}> {
  if (!transporter || !isEmailConfigured()) {
    return {
      sent: false,
      smtpConfigured: false,
      error: 'SMTP credentials are not configured',
    };
  }

  const smtpUserEmail = env.smtpUser.trim();
  const fromName = env.smtpFromName?.trim() || 'Elite Digital Solutions';
  const fromHeader = env.smtpFrom.trim() || `${fromName} <${smtpUserEmail}>`;
  const senderDomain = (smtpUserEmail.split('@')[1] || 'elitecareerhub.in').toLowerCase();
  const isFreeWebmailSender = /^(gmail\.com|googlemail\.com|yahoo\.com|outlook\.com|hotmail\.com|live\.com)$/i.test(
    senderDomain
  );
  const replyToAddress = (params.replyTo || '').trim();
  const headers: Record<string, string> = {};
  if (!isFreeWebmailSender) {
    headers['List-Unsubscribe'] = `<${params.unsubscribeUrl}>`;
    headers['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';
  }

  try {
    const info = await transporter.sendMail({
      from: fromHeader,
      ...(replyToAddress && replyToAddress.toLowerCase() !== smtpUserEmail.toLowerCase()
        ? { replyTo: replyToAddress }
        : {}),
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
      messageId: `<${crypto.randomUUID()}@${senderDomain}>`,
      ...(Object.keys(headers).length > 0 ? { headers } : {}),
    });
    return {
      sent: true,
      smtpConfigured: true,
      messageId: info.messageId,
    };
  } catch (err) {
    return {
      sent: false,
      smtpConfigured: true,
      error: err instanceof Error ? err.message : 'SMTP delivery failed',
    };
  }
}

export function isDailyQuotaSmtpError(err?: string): boolean {
  return /550[- ]5\.4\.5|daily.*sending.*limit|daily user sending limit exceeded|sending quota exceeded|454[- ]4\.7\.0/i.test(
    err || ''
  );
}

export function isNonRetryableSmtpError(err?: string): boolean {
  if (isDailyQuotaSmtpError(err)) return true;
  return /535[- ]5\.7|invalid login|username and password not accepted|550[- ]5\.1\.1|user unknown|553[- ]5\.1|554[- ]5\.7/i.test(
    err || ''
  );
}
