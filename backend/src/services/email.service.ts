import nodemailer from 'nodemailer';
import { env } from '../config/env';

export interface EmailAttachment {
  filename: string;
  content: Buffer;
  contentType?: string;
}

export interface SendPortalEmailInput {
  to: string;
  subject: string;
  recipientName: string;
  badge?: string;
  heading: string;
  paragraphs: string[];
  details?: { label: string; value: string }[];
  ctaLabel?: string;
  ctaUrl?: string;
  attachments?: EmailAttachment[];
}

export interface SendEmailResult {
  emailSent: boolean;
  smtpConfigured: boolean;
  messageId?: string;
  error?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isEmailConfigured(): boolean {
  return Boolean(env.smtpHost.trim() && env.smtpUser.trim() && env.smtpPass.trim());
}

export function getPortalBaseUrl(): string {
  const raw = env.frontendUrl || 'https://www.elitecareerhub.in';
  return raw.split(',')[0].trim().replace(/\/+$/, '');
}

function buildBrandedEmailHtml(input: SendPortalEmailInput): string {
  const detailsRows = (input.details || [])
    .map(
      (d) => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #E5E7EB;color:#4B5563;font-size:13px;font-weight:600;width:38%;">${escapeHtml(d.label)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #E5E7EB;color:#111827;font-size:13px;">${escapeHtml(d.value)}</td>
        </tr>`
    )
    .join('');

  const paragraphsHtml = input.paragraphs
    .map(
      (p) =>
        `<p style="margin:0 0 14px 0;color:#374151;font-size:14px;line-height:1.65;">${escapeHtml(p).replace(/\n/g, '<br />')}</p>`
    )
    .join('');

  const ctaHtml =
    input.ctaLabel && input.ctaUrl
      ? `<div style="margin:24px 0 8px 0;">
          <a href="${escapeHtml(input.ctaUrl)}" style="display:inline-block;background-color:#2563EB;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:12px 22px;border-radius:8px;">
            ${escapeHtml(input.ctaLabel)}
          </a>
        </div>`
      : '';

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(input.subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F3F4F6;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:28px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background-color:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #E5E7EB;">
            <tr>
              <td style="background-color:#020617;padding:22px 28px;border-bottom:3px solid #D4A017;">
                <p style="margin:0;color:#8BB5FF;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">
                  By Elite Digital Solutions
                </p>
                <h1 style="margin:6px 0 0 0;color:#FFFFFF;font-size:19px;font-weight:700;">
                  Elite CareerHub
                </h1>
                <p style="margin:4px 0 0 0;color:#D4A017;font-size:10px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;">
                  Learn. Build. Grow.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                ${
                  input.badge
                    ? `<span style="display:inline-block;background-color:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;margin-bottom:14px;text-transform:uppercase;letter-spacing:0.6px;">${escapeHtml(input.badge)}</span>`
                    : ''
                }
                <h2 style="margin:0 0 16px 0;color:#111827;font-size:18px;font-weight:700;">
                  ${escapeHtml(input.heading)}
                </h2>
                <p style="margin:0 0 14px 0;color:#111827;font-size:14px;">
                  Dear <strong>${escapeHtml(input.recipientName)}</strong>,
                </p>
                ${paragraphsHtml}
                ${
                  detailsRows
                    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0;border:1px solid #E5E7EB;border-radius:8px;border-collapse:collapse;">
                        ${detailsRows}
                      </table>`
                    : ''
                }
                ${ctaHtml}
                <p style="margin:24px 0 0 0;color:#4B5563;font-size:13px;line-height:1.6;">
                  Regards,<br />
                  <strong>Internship Coordination Team</strong><br />
                  Elite CareerHub · By Elite Digital Solutions
                </p>
              </td>
            </tr>
            <tr>
              <td style="background-color:#0F172A;padding:16px 28px;color:#9CA3AF;font-size:11px;line-height:1.6;">
                <strong style="color:#E5E7EB;">Elite CareerHub</strong> &bull; By Elite Digital Solutions<br />
                Hafeezpet, Hyderabad, Telangana, India - 500049<br />
                Email: elitetechsolutions04@gmail.com &bull; Phone: +91 78938 04498<br />
                Portal: https://www.elitecareerhub.in/ &bull; Parent: https://elitedigitalsolutions.co.in/
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendPortalEmail(input: SendPortalEmailInput): Promise<SendEmailResult> {
  const smtpConfigured = isEmailConfigured();
  if (!smtpConfigured) {
    return {
      emailSent: false,
      smtpConfigured: false,
      error: 'SMTP credentials are not configured',
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: env.smtpHost.trim(),
      port: env.smtpPort || 465,
      secure: (env.smtpPort || 465) === 465,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: {
        user: env.smtpUser.trim(),
        pass: env.smtpPass.trim(),
      },
    });

    const fromHeader = env.smtpFrom.trim() || `Elite CareerHub <${env.smtpUser.trim()}>`;
    const textBody = [
      `Dear ${input.recipientName},`,
      '',
      ...input.paragraphs,
      ...(input.details || []).map((d) => `${d.label}: ${d.value}`),
      ...(input.ctaUrl ? ['', `${input.ctaLabel || 'Portal Link'}: ${input.ctaUrl}`] : []),
      '',
      'Regards,',
      'Elite CareerHub — By Elite Digital Solutions',
      'Learn. Build. Grow.',
      'https://www.elitecareerhub.in/',
    ].join('\n');

    const info = await transporter.sendMail({
      from: fromHeader,
      replyTo: env.smtpUser.trim(),
      to: input.to,
      subject: input.subject,
      text: textBody,
      html: buildBrandedEmailHtml(input),
      attachments: (input.attachments || []).map((att) => ({
        filename: att.filename,
        content: att.content,
        contentType: att.contentType || 'application/pdf',
      })),
    });

    return {
      emailSent: true,
      smtpConfigured: true,
      messageId: info.messageId,
    };
  } catch (err) {
    return {
      emailSent: false,
      smtpConfigured: true,
      error: err instanceof Error ? err.message : 'SMTP delivery failed',
    };
  }
}
