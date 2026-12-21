import crypto from 'node:crypto';
import {
  escapeHtml,
  getRequestTypeLabel,
  type CustomerRequestRecord,
} from '../src/utils/requests.ts';
import { SITE_BRAND_LABEL, SITE_CONFIG } from '../src/config/site.ts';
import { addOutboxEmail, type OutboxEmail } from './store.ts';

function buildSummaryLines(record: CustomerRequestRecord): string[] {
  const lines = [
    `Reference: ${record.reference}`,
    `Type: ${getRequestTypeLabel(record.type)}`,
  ];
  if (record.field) lines.push(`Field / target job: ${record.field}`);
  if (record.whatsapp) lines.push(`WhatsApp: ${record.whatsapp}`);

  const extra = record.extra as {
    interestedProducts?: string[];
    studentCount?: string;
    budgetRange?: string;
    deadline?: string;
  };
  if (extra.interestedProducts?.length) {
    lines.push(`Interested in: ${extra.interestedProducts.join(', ')}`);
  }
  if (extra.studentCount) lines.push(`Group size: ${extra.studentCount}`);
  if (extra.budgetRange) lines.push(`Budget range: ${extra.budgetRange}`);
  if (extra.deadline) lines.push(`Deadline: ${extra.deadline}`);
  lines.push(`Message: ${record.message}`);
  return lines;
}

async function dispatchEmail(payload: {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
  kind: OutboxEmail['kind'];
  reference: string;
}): Promise<OutboxEmail['mode']> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();

  if (!apiKey || !from || !payload.to || payload.to.includes('[')) {
    addOutboxEmail({
      id: `mail-${crypto.randomBytes(6).toString('hex')}`,
      to: payload.to || '(owner email not configured)',
      replyTo: payload.replyTo,
      subject: payload.subject,
      text: payload.text,
      kind: payload.kind,
      reference: payload.reference,
      mode: 'queued_outbox',
      created_at: new Date().toISOString(),
    });
    return 'queued_outbox';
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [payload.to],
        reply_to: payload.replyTo || undefined,
        subject: payload.subject,
        text: payload.text,
        html: payload.html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      addOutboxEmail({
        id: `mail-${crypto.randomBytes(6).toString('hex')}`,
        to: payload.to,
        replyTo: payload.replyTo,
        subject: payload.subject,
        text: payload.text,
        kind: payload.kind,
        reference: payload.reference,
        mode: 'failed',
        error: `HTTP ${res.status}: ${errText.slice(0, 180)}`,
        created_at: new Date().toISOString(),
      });
      return 'failed';
    }

    addOutboxEmail({
      id: `mail-${crypto.randomBytes(6).toString('hex')}`,
      to: payload.to,
      replyTo: payload.replyTo,
      subject: payload.subject,
      text: payload.text,
      kind: payload.kind,
      reference: payload.reference,
      mode: 'sent',
      created_at: new Date().toISOString(),
    });
    return 'sent';
  } catch (err) {
    addOutboxEmail({
      id: `mail-${crypto.randomBytes(6).toString('hex')}`,
      to: payload.to,
      replyTo: payload.replyTo,
      subject: payload.subject,
      text: payload.text,
      kind: payload.kind,
      reference: payload.reference,
      mode: 'failed',
      error: err instanceof Error ? err.message : 'Network error',
      created_at: new Date().toISOString(),
    });
    return 'failed';
  }
}

export async function sendRequestEmails(
  record: CustomerRequestRecord,
  appUrl: string
): Promise<'sent' | 'queued_outbox' | 'failed'> {
  const supportEmail = process.env.OWNER_EMAIL?.trim() || SITE_CONFIG.business.email;
  const replyTime = SITE_CONFIG.requestReplyTime;
  const brand = SITE_BRAND_LABEL;
  const signOff = `The ${brand} Team`;

  const summaryLines = buildSummaryLines(record);
  const summaryText = summaryLines.join('\n');
  const summaryHtml = summaryLines
    .map((line) => `<li style="margin:4px 0;">${escapeHtml(line)}</li>`)
    .join('');

  // 1. Requester confirmation email (exact warm copy requested)
  const requesterSubject = `We got your request, ${record.name}`;
  const requesterText = [
    `Hi ${record.name},`,
    '',
    `Thank you for telling us what you need. Your request (reference ${record.reference}) is with us, and a real person will read it and reply within ${replyTime}.`,
    '',
    "Here's what you sent us:",
    summaryText,
    '',
    'If you want to add anything, just reply to this email.',
    '',
    'Warmly,',
    signOff,
  ].join('\n');

  const requesterHtml = `
    <div style="font-family:system-ui,-apple-system,sans-serif;color:#0F1F1A;line-height:1.6;max-width:560px;">
      <p>Hi ${escapeHtml(record.name)},</p>
      <p>Thank you for telling us what you need. Your request (reference <strong>${escapeHtml(record.reference)}</strong>) is with us, and a real person will read it and reply within ${escapeHtml(replyTime)}.</p>
      <p style="margin-bottom:6px;"><strong>Here's what you sent us:</strong></p>
      <ul style="padding-left:18px;margin-top:0;color:#384942;">${summaryHtml}</ul>
      <p>If you want to add anything, just reply to this email.</p>
      <p style="margin-top:24px;">Warmly,<br/>${escapeHtml(signOff)}</p>
    </div>
  `;

  // 2. Owner notification email
  const adminLink = `${appUrl.replace(/\/+$/, '')}/admin/requests`;
  const ownerSubject = `[New Request ${record.reference}] ${getRequestTypeLabel(record.type)} — ${record.name}`;
  const ownerText = [
    `New customer request received (${record.reference})`,
    '',
    `From: ${record.name} <${record.email}>`,
    summaryText,
    '',
    `View & update status: ${adminLink}`,
  ].join('\n');

  const ownerHtml = `
    <div style="font-family:system-ui,-apple-system,sans-serif;color:#0F1F1A;line-height:1.6;max-width:580px;">
      <h2 style="margin:0 0 12px;color:#0B3D2E;">New request: ${escapeHtml(record.reference)}</h2>
      <p><strong>From:</strong> ${escapeHtml(record.name)} (${escapeHtml(record.email)})</p>
      <ul style="padding-left:18px;color:#384942;">${summaryHtml}</ul>
      <p style="margin-top:20px;">
        <a href="${escapeHtml(adminLink)}" style="display:inline-block;background:#0B3D2E;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:600;">Open /admin/requests</a>
      </p>
    </div>
  `;

  const [r1, r2] = await Promise.all([
    dispatchEmail({
      to: record.email,
      replyTo: supportEmail.includes('[') ? undefined : supportEmail,
      subject: requesterSubject,
      text: requesterText,
      html: requesterHtml,
      kind: 'requester_confirmation',
      reference: record.reference,
    }),
    dispatchEmail({
      to: supportEmail,
      replyTo: record.email,
      subject: ownerSubject,
      text: ownerText,
      html: ownerHtml,
      kind: 'owner_notification',
      reference: record.reference,
    }),
  ]);

  if (r1 === 'sent' && r2 === 'sent') return 'sent';
  if (r1 === 'failed' || r2 === 'failed') return 'failed';
  return 'queued_outbox';
}
