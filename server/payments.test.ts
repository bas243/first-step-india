import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  createSignedDownloadToken,
  getSafeDownloadTargetUrl,
  getServerCatalogItem,
  isRazorpayConfigured,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
  verifySignedDownloadToken,
} from './payments.ts';
import { SITE_CONFIG } from '../src/config/site.ts';

test('getServerCatalogItem returns server-side prices and rejects unknown products', () => {
  const book = getServerCatalogItem('fresher-interview-question-bank');
  assert.ok(book);
  assert.equal(book.amountInr, SITE_CONFIG.flagshipPriceInr);
  assert.equal(book.downloadEnvKey, 'INTERVIEW_BOOK_DOWNLOAD_URL');

  const ats = getServerCatalogItem('ats-resume-template-guide');
  assert.ok(ats);
  assert.equal(ats.amountInr, SITE_CONFIG.atsResumePriceInr);
  assert.equal(ats.downloadEnvKey, 'ATS_RESUME_DOWNLOAD_URL');

  assert.equal(getServerCatalogItem('fake-product'), null);
  assert.equal(getServerCatalogItem(''), null);
});

test('verifyRazorpayPaymentSignature validates HMAC-SHA256 strictly', () => {
  const prevKey = process.env.RAZORPAY_KEY_ID;
  const prevSecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_ID = 'rzp_test_dummy';
  process.env.RAZORPAY_KEY_SECRET = 'test_secret_12345';

  try {
    assert.equal(isRazorpayConfigured(), true);
    const orderId = 'order_ABC123';
    const paymentId = 'pay_XYZ789';
    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    assert.equal(verifyRazorpayPaymentSignature(orderId, paymentId, validSig), true);
    assert.equal(verifyRazorpayPaymentSignature(orderId, paymentId, '0'.repeat(64)), false);
    assert.equal(verifyRazorpayPaymentSignature('order_TAMPERED', paymentId, validSig), false);
    assert.equal(verifyRazorpayPaymentSignature(orderId, paymentId, 'short'), false);
  } finally {
    if (prevKey === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = prevKey;
    if (prevSecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = prevSecret;
  }
});

test('verifyRazorpayWebhookSignature validates raw body bytes', () => {
  const prev = process.env.RAZORPAY_WEBHOOK_SECRET;
  process.env.RAZORPAY_WEBHOOK_SECRET = 'whsec_test_999';
  try {
    const raw = Buffer.from(JSON.stringify({ event: 'payment.captured' }), 'utf8');
    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(raw)
      .digest('hex');
    assert.equal(verifyRazorpayWebhookSignature(raw, validSig), true);
    const tampered = Buffer.from(JSON.stringify({ event: 'order.paid' }), 'utf8');
    assert.equal(verifyRazorpayWebhookSignature(tampered, validSig), false);
    assert.equal(verifyRazorpayWebhookSignature(raw, ''), false);
  } finally {
    if (prev === undefined) delete process.env.RAZORPAY_WEBHOOK_SECRET;
    else process.env.RAZORPAY_WEBHOOK_SECRET = prev;
  }
});

test('signed download tokens verify valid payloads and reject tampering or expiry', () => {
  const token = createSignedDownloadToken('ord_123', 'fresher-interview-question-bank', 7);
  const decoded = verifySignedDownloadToken(token);
  assert.ok(decoded);
  assert.equal(decoded.oid, 'ord_123');
  assert.equal(decoded.pid, 'fresher-interview-question-bank');

  // Tamper signature
  const [payload] = token.split('.');
  assert.equal(verifySignedDownloadToken(`${payload}.tampered`), null);
  assert.equal(verifySignedDownloadToken('not-a-token'), null);

  // Expired token
  const expired = createSignedDownloadToken('ord_old', 'fresher-interview-question-bank', -1);
  assert.equal(verifySignedDownloadToken(expired), null);
});

test('getSafeDownloadTargetUrl permits only https URLs', () => {
  const prev = process.env.INTERVIEW_BOOK_DOWNLOAD_URL;
  try {
    process.env.INTERVIEW_BOOK_DOWNLOAD_URL = 'https://drive.google.com/uc?export=download&id=test';
    assert.equal(
      getSafeDownloadTargetUrl('fresher-interview-question-bank'),
      'https://drive.google.com/uc?export=download&id=test'
    );

    process.env.INTERVIEW_BOOK_DOWNLOAD_URL = 'http://insecure.example.com/file.pdf';
    assert.equal(getSafeDownloadTargetUrl('fresher-interview-question-bank'), null);

    process.env.INTERVIEW_BOOK_DOWNLOAD_URL = 'javascript:alert(1)';
    assert.equal(getSafeDownloadTargetUrl('fresher-interview-question-bank'), null);
  } finally {
    if (prev === undefined) delete process.env.INTERVIEW_BOOK_DOWNLOAD_URL;
    else process.env.INTERVIEW_BOOK_DOWNLOAD_URL = prev;
  }
});
