import crypto from 'node:crypto';
import {
  escapeHtml,
  getRequestTypeLabel,
  type CustomerRequestRecord,
} from '../src/utils/requests.ts';
import { SITE_BRAND_LABEL, SITE_CONFIG } from '../src/config/site.ts';
import { addOutboxEmail, type OrderRecord, type OutboxEmail } from './store.ts';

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
    const missing = [
      !apiKey ? 'RESEND_API_KEY' : null,
      !from ? 'EMAIL_FROM' : null,
      !payload.to || payload.to.includes('[') ? 'recipient email' : null,
    ].filter(Boolean);
    console.warn(
      `[email] Queued ${payload.kind} (${payload.reference}) in outbox — missing: ${missing.join(', ')}`
    );
    addOutboxEmail({
      id: `mail-${crypto.randomBytes(6).toString('hex')}`,
      to: payload.to || '(owner email not configured)',
      replyTo: payload.replyTo,
      subject: payload.subject,
      text: payload.text,
      kind: payload.kind,
      reference: payload.reference,
      mode: 'queued_outbox',
      error: `Not sent — missing: ${missing.join(', ')}`,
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
      const errMsg = `HTTP ${res.status}: ${errText.slice(0, 220)}`;
      console.error(
        `[email] Failed to send ${payload.kind} (${payload.reference}) to ${payload.to} from "${from}": ${errMsg}`
      );
      addOutboxEmail({
        id: `mail-${crypto.randomBytes(6).toString('hex')}`,
        to: payload.to,
        replyTo: payload.replyTo,
        subject: payload.subject,
        text: payload.text,
        kind: payload.kind,
        reference: payload.reference,
        mode: 'failed',
        error: errMsg,
        created_at: new Date().toISOString(),
      });
      return 'failed';
    }

    console.info(`[email] Sent ${payload.kind} (${payload.reference}) to ${payload.to}`);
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
    const errMsg = err instanceof Error ? err.message : 'Network error';
    console.error(
      `[email] Network error sending ${payload.kind} (${payload.reference}) to ${payload.to}: ${errMsg}`
    );
    addOutboxEmail({
      id: `mail-${crypto.randomBytes(6).toString('hex')}`,
      to: payload.to,
      replyTo: payload.replyTo,
      subject: payload.subject,
      text: payload.text,
      kind: payload.kind,
      reference: payload.reference,
      mode: 'failed',
      error: errMsg,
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

export async function sendOrderDeliveryEmails(
  order: OrderRecord,
  downloadUrl: string
): Promise<'sent' | 'queued_outbox' | 'failed'> {
  const supportEmail = process.env.OWNER_EMAIL?.trim() || SITE_CONFIG.business.email;
  const brand = SITE_BRAND_LABEL;
  const signOff = `The ${brand} Team`;
  const validityDays = SITE_CONFIG.refundTimeline.linkValidityDays;
  const maxDownloads = SITE_CONFIG.refundTimeline.maxDownloads;

  const buyerSubject = `Your ${order.productTitle} download link (${order.reference})`;
  const buyerText = [
    `Hi ${order.customerName},`,
    '',
    `Thank you for your purchase! Your payment of INR ${order.amountInr} for "${order.productTitle}" is confirmed.`,
    '',
    `Download your guide here:`,
    downloadUrl,
    '',
    `Order reference: ${order.reference}`,
    `Payment ID: ${order.razorpayPaymentId || 'Confirmed'}`,
    `Link note: Valid for ${validityDays} days (up to ${maxDownloads} downloads). Save a copy to your phone Files or Google Drive.`,
    '',
    `Need help? Reply to this email or message us on WhatsApp at ${SITE_CONFIG.whatsappDisplay}.`,
    '',
    'Warmly,',
    signOff,
  ].join('\n');

  const buyerHtml = `
    <div style="font-family:system-ui,-apple-system,sans-serif;color:#0F1F1A;line-height:1.6;max-width:560px;">
      <p>Hi ${escapeHtml(order.customerName)},</p>
      <p>Thank you for your purchase! Your payment of <strong>INR ${escapeHtml(String(order.amountInr))}</strong> for <strong>${escapeHtml(order.productTitle)}</strong> is confirmed.</p>
      <p style="margin:24px 0;">
        <a href="${escapeHtml(downloadUrl)}" style="display:inline-block;background:#0B3D2E;color:#ffffff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:600;">Download your guide</a>
      </p>
      <p style="font-size:13px;color:#384942;">
        <strong>Order reference:</strong> ${escapeHtml(order.reference)}<br/>
        <strong>Payment ID:</strong> ${escapeHtml(order.razorpayPaymentId || 'Confirmed')}<br/>
        <strong>Link note:</strong> Valid for ${escapeHtml(validityDays)} days (up to ${escapeHtml(maxDownloads)} downloads). Please save a copy inside your phone Files or Google Drive.
      </p>
      <p style="font-size:13px;color:#384942;">Need help? Reply to this email or message us on WhatsApp at ${escapeHtml(SITE_CONFIG.whatsappDisplay)}.</p>
      <p style="margin-top:24px;">Warmly,<br/>${escapeHtml(signOff)}</p>
    </div>
  `;

  const ownerSubject = `[Paid Order ${order.reference}] ${order.productTitle} — INR ${order.amountInr}`;
  const ownerText = [
    `New paid order received!`,
    '',
    `Order reference: ${order.reference}`,
    `Product: ${order.productTitle}`,
    `Amount: INR ${order.amountInr}`,
    `Buyer: ${order.customerName} <${order.customerEmail}>`,
    order.customerPhone ? `Phone: ${order.customerPhone}` : '',
    `Razorpay Order ID: ${order.razorpayOrderId}`,
    `Razorpay Payment ID: ${order.razorpayPaymentId || 'Confirmed'}`,
  ]
    .filter(Boolean)
    .join('\n');

  const ownerHtml = `
    <div style="font-family:system-ui,-apple-system,sans-serif;color:#0F1F1A;line-height:1.6;max-width:560px;">
      <h2 style="margin:0 0 12px;color:#0B3D2E;">Paid order: ${escapeHtml(order.reference)}</h2>
      <p><strong>Product:</strong> ${escapeHtml(order.productTitle)} (INR ${escapeHtml(String(order.amountInr))})</p>
      <p><strong>Buyer:</strong> ${escapeHtml(order.customerName)} (${escapeHtml(order.customerEmail)})${order.customerPhone ? ` · ${escapeHtml(order.customerPhone)}` : ''}</p>
      <p style="font-size:13px;color:#384942;">
        Razorpay Order ID: ${escapeHtml(order.razorpayOrderId)}<br/>
        Razorpay Payment ID: ${escapeHtml(order.razorpayPaymentId || 'Confirmed')}
      </p>
    </div>
  `;

  const [buyerStatus, ownerStatus] = await Promise.all([
    dispatchEmail({
      to: order.customerEmail,
      replyTo: supportEmail.includes('[') ? undefined : supportEmail,
      subject: buyerSubject,
      text: buyerText,
      html: buyerHtml,
      kind: 'order_delivery',
      reference: order.reference,
    }),
    dispatchEmail({
      to: supportEmail,
      replyTo: order.customerEmail,
      subject: ownerSubject,
      text: ownerText,
      html: ownerHtml,
      kind: 'order_owner_notification',
      reference: order.reference,
    }),
  ]);

  if (ownerStatus !== 'sent' && buyerStatus === 'sent') {
    console.warn(`[email] Buyer delivery sent for ${order.reference}, owner copy status: ${ownerStatus}`);
  }
  return buyerStatus;
}
