import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  extractMetaCookies,
  hashMetaValue,
  isMetaCapiConfigured,
  normalizePhoneForMeta,
} from './metaCapi.ts';

test('hashMetaValue trims, lowercases, and SHA-256 hashes PII cleanly', () => {
  const expected = crypto.createHash('sha256').update('user@example.com').digest('hex');
  assert.equal(hashMetaValue('  User@Example.COM '), expected);
});

test('normalizePhoneForMeta normalizes 10-digit Indian mobile numbers to E.164 digits', () => {
  assert.equal(normalizePhoneForMeta('9876543210'), '919876543210');
  assert.equal(normalizePhoneForMeta('+91 98765-43210'), '919876543210');
  assert.equal(normalizePhoneForMeta('12345'), null);
  assert.equal(normalizePhoneForMeta(undefined), null);
});

test('extractMetaCookies safely parses _fbp and _fbc cookies only', () => {
  const parsed = extractMetaCookies(
    'other=1; _fbp=fb.1.1700000000.12345; _fbc=fb.1.1700000001.IwARabc; session=xyz'
  );
  assert.equal(parsed.fbp, 'fb.1.1700000000.12345');
  assert.equal(parsed.fbc, 'fb.1.1700000001.IwARabc');
  assert.deepEqual(extractMetaCookies(undefined), {});
});

test('isMetaCapiConfigured requires a valid access token env var', () => {
  const prev = process.env.META_CAPI_ACCESS_TOKEN;
  try {
    delete process.env.META_CAPI_ACCESS_TOKEN;
    assert.equal(isMetaCapiConfigured(), false);
    process.env.META_CAPI_ACCESS_TOKEN = 'short';
    assert.equal(isMetaCapiConfigured(), false);
    process.env.META_CAPI_ACCESS_TOKEN = 'dummy_token_placeholder_long_enough_for_test';
    assert.equal(isMetaCapiConfigured(), true);
  } finally {
    if (prev === undefined) delete process.env.META_CAPI_ACCESS_TOKEN;
    else process.env.META_CAPI_ACCESS_TOKEN = prev;
  }
});
