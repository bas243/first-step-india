import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  generateRequestReference,
  isValidRequestStatus,
  MemoryRateLimiter,
  validateRequestPayload,
  type CustomerRequestRecord,
} from './src/utils/requests.ts';
import { isValidEmail } from './src/utils/validation.ts';
import {
  addOrderRecord,
  addRequestRecord,
  addReviewRecord,
  deleteReviewRecord,
  getAdminCredential,
  getOrderById,
  incrementOrderDownloadCount,
  listAllReviews,
  listOrderRecords,
  listOutboxEmails,
  listPublicApprovedReviews,
  listRequestRecords,
  markOrderPaid,
  saveAdminCredentialOnce,
  updateOrderEmailStatus,
  updateRequestEmailStatus,
  updateRequestStatus,
  updateReviewStatus,
  verifyPasscodeHash,
} from './server/store.ts';
import { sendOrderDeliveryEmails, sendRequestEmails } from './server/email.ts';
import {
  createRazorpayRemoteOrder,
  createSignedDownloadToken,
  getDetectedDownloadEnvKeys,
  getDownloadEnvStatus,
  getPublicRazorpayKeyId,
  getSafeDownloadTargetUrl,
  getServerCatalogItem,
  isRazorpayConfigured,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
  verifySignedDownloadToken,
} from './server/payments.ts';
import { extractMetaCookies, sendMetaCapiEvent } from './server/metaCapi.ts';
import { SITE_CONFIG } from './src/config/site.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Rate limiters
const requestLimiter = new MemoryRateLimiter(5, 60 * 60 * 1000); // 5 per hour per IP
const reviewLimiter = new MemoryRateLimiter(10, 60 * 60 * 1000); // 10 per hour per IP
const loginLimiter = new MemoryRateLimiter(15, 15 * 60 * 1000); // 15 per 15 min per IP
const orderLimiter = new MemoryRateLimiter(20, 60 * 60 * 1000); // 20 per hour per IP

// In-memory admin sessions (Bearer token, never cookies/localStorage)
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const adminSessions = new Map<string, number>();

function issueSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  adminSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function getValidBearerToken(req: express.Request): string | null {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;
  const expiresAt = adminSessions.get(token);
  if (!expiresAt) return null;
  if (Date.now() > expiresAt) {
    adminSessions.delete(token);
    return null;
  }
  return token;
}

function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const token = getValidBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Please sign in as admin to view this.' });
    return;
  }
  next();
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function getAppUrl(req: express.Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured.startsWith('http')) return configured;
  const rawProto = req.headers['x-forwarded-proto'];
  const proto =
    typeof rawProto === 'string' && rawProto.length > 0
      ? rawProto.split(',')[0].trim()
      : req.protocol || 'http';
  const rawHost = req.headers['x-forwarded-host'];
  const host =
    typeof rawHost === 'string' && rawHost.length > 0
      ? rawHost.split(',')[0].trim()
      : req.headers.host || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  // Razorpay webhook MUST receive raw bytes BEFORE express.json() parses the body
  app.post(
    '/api/payments/webhook',
    express.raw({ type: 'application/json', limit: '256kb' }),
    async (req, res) => {
      const signature = String(req.headers['x-razorpay-signature'] || '');
      if (!Buffer.isBuffer(req.body) || !verifyRazorpayWebhookSignature(req.body, signature)) {
        res.status(400).json({ error: 'Invalid webhook signature.' });
        return;
      }
      try {
        const event = JSON.parse(req.body.toString('utf8')) as {
          event?: string;
          payload?: {
            payment?: { entity?: { id?: string; order_id?: string } };
            order?: { entity?: { id?: string } };
          };
        };
        if (event.event === 'payment.captured' || event.event === 'order.paid') {
          const rzpOrderId =
            event.payload?.payment?.entity?.order_id || event.payload?.order?.entity?.id;
          const rzpPaymentId = event.payload?.payment?.entity?.id;
          if (rzpOrderId && rzpPaymentId) {
            const marked = markOrderPaid(rzpOrderId, rzpPaymentId);
            if (marked && marked.newlyPaid) {
              const token = createSignedDownloadToken(marked.order.id, marked.order.productId);
              const downloadUrl = `${getAppUrl(req).replace(/\/+$/, '')}/api/downloads/${token}`;
              const [emailStatus] = await Promise.all([
                sendOrderDeliveryEmails(marked.order, downloadUrl),
                sendMetaCapiEvent({
                  eventName: 'Purchase',
                  eventId: `purchase_${marked.order.reference}`,
                  eventSourceUrl: `${getAppUrl(req).replace(/\/+$/, '')}/checkout/success`,
                  email: marked.order.customerEmail,
                  phone: marked.order.customerPhone,
                  firstName: marked.order.customerName,
                  valueInr: marked.order.amountInr,
                  productId: marked.order.productId,
                  productTitle: marked.order.productTitle,
                  orderReference: marked.order.reference,
                }),
              ]);
              updateOrderEmailStatus(marked.order.id, emailStatus);
            }
          }
        }
        res.json({ ok: true });
      } catch (err) {
        console.error('Webhook handling failed:', err);
        res.status(500).json({ error: 'Webhook processing error.' });
      }
    }
  );

  app.use(express.json({ limit: '100kb' }));

  // Minimal safe response headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // GET /api/payments/config — exposes ONLY public Razorpay Key ID (never secret)
  app.get('/api/payments/config', (_req, res) => {
    const keyId = getPublicRazorpayKeyId();
    res.json({
      configured: Boolean(keyId),
      keyId,
    });
  });

  // POST /api/payments/create-order — authoritative server-side order creation
  app.post('/api/payments/create-order', async (req, res) => {
    if (!isRazorpayConfigured()) {
      res.status(503).json({
        error: 'Online payments are not configured yet on this server.',
      });
      return;
    }

    const ip = getClientIp(req);
    if (!orderLimiter.allow(ip)) {
      res.status(429).json({
        error: 'Too many checkout attempts from this connection. Please try again shortly.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const productId = typeof body.productId === 'string' ? body.productId.trim() : '';
    const customerName = typeof body.customerName === 'string' ? body.customerName.trim().slice(0, 80) : '';
    const customerEmail = typeof body.customerEmail === 'string' ? body.customerEmail.trim().toLowerCase() : '';
    const rawPhone = typeof body.customerPhone === 'string' ? body.customerPhone.replace(/[^\d+]/g, '').slice(0, 16) : '';

    const item = getServerCatalogItem(productId);
    if (!item) {
      res.status(400).json({ error: 'Selected product is not available for purchase.' });
      return;
    }
    if (!customerName || customerName.length < 2) {
      res.status(400).json({ error: 'Please enter your name for the receipt.' });
      return;
    }
    if (!isValidEmail(customerEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address so we can send your download link.' });
      return;
    }

    const internalId = `ord_${crypto.randomBytes(6).toString('hex')}`;
    const reference = `FSI-ORD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    try {
      const rzpOrder = await createRazorpayRemoteOrder({
        amountInr: item.amountInr,
        receipt: reference,
        productId: item.id,
        productTitle: item.title,
        customerEmail,
        customerName,
      });

      addOrderRecord({
        id: internalId,
        reference,
        productId: item.id,
        productSlug: item.slug,
        productTitle: item.title,
        amountInr: item.amountInr,
        currency: 'INR',
        customerName,
        customerEmail,
        customerPhone: rawPhone || undefined,
        razorpayOrderId: rzpOrder.id,
        status: 'created',
        downloadCount: 0,
        deliveryEmailStatus: 'pending',
        created_at: new Date().toISOString(),
      });

      res.status(201).json({
        ok: true,
        keyId: getPublicRazorpayKeyId(),
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        reference,
        productTitle: item.title,
        productDescription: item.formatLabel,
        amountInr: item.amountInr,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: rawPhone || undefined,
        },
        metaEventId: `init_${reference}`,
      });
      const metaCookies = extractMetaCookies(req.headers.cookie);
      void sendMetaCapiEvent({
        eventName: 'InitiateCheckout',
        eventId: `init_${reference}`,
        eventSourceUrl: `${getAppUrl(req).replace(/\/+$/, '')}/products/${item.slug}`,
        email: customerEmail,
        phone: rawPhone || undefined,
        firstName: customerName,
        clientIp: ip,
        clientUserAgent: req.headers['user-agent'],
        fbp: metaCookies.fbp,
        fbc: metaCookies.fbc,
        valueInr: item.amountInr,
        productId: item.id,
        productTitle: item.title,
        orderReference: reference,
      });
    } catch (err) {
      console.error('Failed to create Razorpay order:', err);
      res.status(502).json({
        error: 'Could not start checkout right now. Please try again in a moment.',
      });
    }
  });

  // POST /api/payments/verify — verifies Razorpay HMAC signature & issues signed download link
  app.post('/api/payments/verify', async (req, res) => {
    if (!isRazorpayConfigured()) {
      res.status(503).json({ error: 'Online payments are not configured on this server.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const orderId = typeof body.razorpay_order_id === 'string' ? body.razorpay_order_id.trim() : '';
    const paymentId = typeof body.razorpay_payment_id === 'string' ? body.razorpay_payment_id.trim() : '';
    const signature = typeof body.razorpay_signature === 'string' ? body.razorpay_signature.trim() : '';

    if (!orderId || !paymentId || !signature) {
      res.status(400).json({ error: 'Missing payment verification details.' });
      return;
    }

    if (!verifyRazorpayPaymentSignature(orderId, paymentId, signature)) {
      res.status(400).json({ error: 'Payment signature could not be verified.' });
      return;
    }

    const marked = markOrderPaid(orderId, paymentId);
    if (!marked) {
      res.status(404).json({ error: 'Matching order not found.' });
      return;
    }

    const { order, newlyPaid } = marked;
    const token = createSignedDownloadToken(order.id, order.productId);
    const downloadPath = `/api/downloads/${token}`;

    let emailStatus = order.deliveryEmailStatus;
    const metaEventId = `purchase_${order.reference}`;
    if (newlyPaid || emailStatus === 'pending') {
      const fullDownloadUrl = `${getAppUrl(req).replace(/\/+$/, '')}${downloadPath}`;
      const metaCookies = extractMetaCookies(req.headers.cookie);
      const tasks: Promise<unknown>[] = [
        sendOrderDeliveryEmails(order, fullDownloadUrl).then((s) => {
          emailStatus = s;
        }),
      ];
      if (newlyPaid) {
        tasks.push(
          sendMetaCapiEvent({
            eventName: 'Purchase',
            eventId: metaEventId,
            eventSourceUrl: `${getAppUrl(req).replace(/\/+$/, '')}/checkout/success`,
            email: order.customerEmail,
            phone: order.customerPhone,
            firstName: order.customerName,
            clientIp: getClientIp(req),
            clientUserAgent: req.headers['user-agent'],
            fbp: metaCookies.fbp,
            fbc: metaCookies.fbc,
            valueInr: order.amountInr,
            productId: order.productId,
            productTitle: order.productTitle,
            orderReference: order.reference,
          })
        );
      }
      await Promise.all(tasks);
      updateOrderEmailStatus(order.id, emailStatus);
    }

    res.json({
      ok: true,
      orderRef: order.reference,
      paymentId: order.razorpayPaymentId || paymentId,
      productId: order.productId,
      productSlug: order.productSlug,
      productTitle: order.productTitle,
      amountInr: order.amountInr,
      customerEmail: order.customerEmail,
      downloadPath,
      downloadReady: Boolean(getSafeDownloadTargetUrl(order.productId)),
      emailStatus,
      metaEventId,
    });
  });

  // GET /api/downloads/:token — serves verified digital purchase without exposing raw Drive URL
  app.get('/api/downloads/:token', (req, res) => {
    const payload = verifySignedDownloadToken(req.params.token);
    if (!payload) {
      res.status(403).send(
        'This download link has expired or is invalid. Please reply to your order email or message us on WhatsApp at +91 6006584894 with your payment ID for a fresh link.'
      );
      return;
    }

    const order = getOrderById(payload.oid);
    if (!order || order.status !== 'paid' || order.productId !== payload.pid) {
      res.status(404).send(
        'We could not find a confirmed order for this link. Please contact support@firststepindia.site.'
      );
      return;
    }

    const targetUrl = getSafeDownloadTargetUrl(order.productId);
    if (!targetUrl) {
      const diag = getDownloadEnvStatus(order.productId);
      console.warn(
        `[download] Unavailable for ${order.reference} (${order.productId}): ${diag.envKey} is ${diag.reason}. Matching env keys: ${getDetectedDownloadEnvKeys().join(', ') || '(none)'}`
      );
      res.status(503).send(
        `Your payment (${order.reference}) is confirmed! Our automated file link is being connected. Please WhatsApp +91 6006584894 or email support@firststepindia.site with your order reference for instant delivery.`
      );
      return;
    }

    const maxDownloads = Number(SITE_CONFIG.refundTimeline.maxDownloads) || 5;
    const check = incrementOrderDownloadCount(order.id, maxDownloads);
    if (!check.allowed) {
      res.status(403).send(
        `This link has reached its ${maxDownloads}-download limit. Please email support@firststepindia.site or WhatsApp +91 6006584894 with order reference ${order.reference} to have it reset.`
      );
      return;
    }

    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, targetUrl);
  });

  // POST /api/request — custom bundle / idea / website / group request
  app.post('/api/request', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    // Honeypot check: silently succeed without saving/sending for bots
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(200).json({ ok: true, id: 'ignored', reference: generateRequestReference() });
      return;
    }

    const ip = getClientIp(req);
    if (!requestLimiter.allow(ip)) {
      res.status(429).json({
        error: 'We have received quite a few requests from this connection. Please wait a little before sending another, or message us on WhatsApp.',
      });
      return;
    }

    const validation = validateRequestPayload(body);
    if (!validation.valid || !validation.sanitized) {
      res.status(400).json({
        error: Object.values(validation.errors)[0] || 'Please check the highlighted fields.',
        errors: validation.errors,
      });
      return;
    }

    const id = `req_${crypto.randomBytes(6).toString('hex')}`;
    const reference = generateRequestReference(
      new Date(),
      crypto.randomBytes(2).toString('hex').toUpperCase()
    );

    const record: CustomerRequestRecord = {
      id,
      reference,
      ...validation.sanitized,
      status: 'new',
      emailStatus: 'queued_outbox',
      created_at: new Date().toISOString(),
    };

    try {
      addRequestRecord(record);

      const emailStatus = await sendRequestEmails(record, getAppUrl(req));
      updateRequestEmailStatus(id, emailStatus);

      res.status(201).json({
        ok: true,
        id,
        reference,
        emailStatus,
      });
    } catch (err) {
      console.error('Failed to process /api/request:', err);
      res.status(500).json({
        error: "That didn't send, but your message is still here. Please try again, or message us on WhatsApp.",
      });
    }
  });

  // GET /api/reviews — public approved + consented reviews ONLY (email stripped)
  app.get('/api/reviews', (_req, res) => {
    res.json({ reviews: listPublicApprovedReviews() });
  });

  // POST /api/reviews — submit new review (ALWAYS saved as status: 'pending')
  app.post('/api/reviews', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(200).json({ ok: true, status: 'pending' });
      return;
    }

    const ip = getClientIp(req);
    if (!reviewLimiter.allow(ip)) {
      res.status(429).json({
        error: 'Too many submissions from this connection. Please try again later.',
      });
      return;
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const whatHelped = typeof body.whatHelped === 'string' ? body.whatHelped.trim() : '';
    const whatCouldBeBetter =
      typeof body.whatCouldBeBetter === 'string' ? body.whatCouldBeBetter.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim().slice(0, 80) : undefined;
    const roleOrCollege =
      typeof body.roleOrCollege === 'string' ? body.roleOrCollege.trim().slice(0, 120) : undefined;
    const consent = body.consent === true;
    const photoPermission = body.photoPermission === true;
    const orderRef =
      typeof body.orderRef === 'string' ? body.orderRef.trim().slice(0, 80) : undefined;
    const rawRating = Number(body.rating);
    const rating =
      Number.isFinite(rawRating) && rawRating >= 1 && rawRating <= 5
        ? Math.round(rawRating)
        : undefined;

    if (!name || name.length > 80) {
      res.status(400).json({ error: 'Please share your first name (for example, "Priya").' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'We need a valid email so we can check with you before publishing. It is never shown publicly.' });
      return;
    }
    if (whatHelped.length < 10 || whatHelped.length > 1500) {
      res.status(400).json({ error: 'Please tell us a short sentence about what helped most.' });
      return;
    }
    if (!consent) {
      res.status(400).json({ error: 'Please tick the permission box so we may show your first name and words if approved.' });
      return;
    }

    const quoteParts = [whatHelped];
    if (whatCouldBeBetter) {
      quoteParts.push(`Could be better: ${whatCouldBeBetter.slice(0, 800)}`);
    }

    const saved = addReviewRecord({
      id: `rev_${crypto.randomBytes(6).toString('hex')}`,
      status: 'pending',
      name,
      email,
      city: city || undefined,
      roleOrCollege: roleOrCollege || undefined,
      rating,
      quote: quoteParts.join(' '),
      whatHelped,
      whatCouldBeBetter: whatCouldBeBetter ? whatCouldBeBetter.slice(0, 800) : undefined,
      type: orderRef ? 'verified_buyer' : 'early_reader',
      date: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      consent: true,
      photoPermission,
      orderRef: orderRef || undefined,
      created_at: new Date().toISOString(),
    });

    res.status(201).json({
      ok: true,
      id: saved.id,
      status: 'pending',
    });
  });

  // Admin status: lets UI decide between login vs first-run claim setup
  app.get('/api/admin/status', (_req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.json({ configured: true, source: 'env' });
      return;
    }
    const claimed = Boolean(getAdminCredential());
    res.json({ configured: claimed, source: claimed ? 'claimed' : 'none' });
  });

  // One-time first-run setup when ADMIN_PASSCODE env var is unset
  app.post('/api/admin/bootstrap', (req, res) => {
    if (process.env.ADMIN_PASSCODE?.trim()) {
      res.status(403).json({ error: 'Admin passcode is already set in server configuration.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({ error: 'Please choose a passcode of at least 8 characters.' });
      return;
    }
    const saved = saveAdminCredentialOnce(passcode);
    if (!saved) {
      res.status(409).json({ error: 'Admin passcode has already been claimed. Please sign in.' });
      return;
    }
    const token = issueSessionToken();
    res.status(201).json({ ok: true, token });
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = getClientIp(req);
    if (!loginLimiter.allow(ip)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (!passcode) {
      res.status(400).json({ error: 'Please enter your admin passcode.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    let valid = false;
    if (envPasscode) {
      valid = timingSafeStringMatch(passcode, envPasscode);
    } else {
      const cred = getAdminCredential();
      if (cred) {
        valid = verifyPasscodeHash(passcode, cred);
      }
    }

    if (!valid) {
      res.status(401).json({ error: 'That passcode did not match.' });
      return;
    }

    const token = issueSessionToken();
    res.json({ ok: true, token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = getValidBearerToken(req);
    if (token) adminSessions.delete(token);
    res.json({ ok: true });
  });

  // Protected admin endpoints
  app.get('/api/admin/requests', requireAdmin, (_req, res) => {
    res.json({
      requests: listRequestRecords(),
      outbox: listOutboxEmails(),
      orders: listOrderRecords(),
      emailConfigured: Boolean(
        process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim()
      ),
      paymentsConfigured: isRazorpayConfigured(),
      downloads: {
        interviewBook: getDownloadEnvStatus('fresher-interview-question-bank'),
        atsResume: getDownloadEnvStatus('ats-resume-template-guide'),
        detectedKeys: getDetectedDownloadEnvKeys(),
      },
    });
  });

  app.patch('/api/admin/requests/:id', requireAdmin, (req, res) => {
    const { status } = req.body || {};
    if (!isValidRequestStatus(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    const updated = updateRequestStatus(req.params.id, status);
    if (!updated) {
      res.status(404).json({ error: 'Request not found.' });
      return;
    }
    res.json({ ok: true, request: updated });
  });

  app.get('/api/admin/reviews', requireAdmin, (_req, res) => {
    res.json({ reviews: listAllReviews() });
  });

  app.patch('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    const status = req.body?.status;
    if (status !== 'approved' && status !== 'pending') {
      res.status(400).json({ error: 'Status must be approved or pending.' });
      return;
    }
    const updated = updateReviewStatus(req.params.id, status);
    if (!updated) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    res.json({ ok: true, review: updated });
  });

  app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    const ok = deleteReviewRecord(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Unknown API route returns JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
