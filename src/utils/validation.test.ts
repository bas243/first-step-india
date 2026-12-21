import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidEmail,
  normalizeIndianPhone,
  isValidIndianWhatsApp,
  validateEmailOrWhatsApp,
  formatInr,
  getRealDiscountPercent,
  isCheckoutUrlConfigured,
  getWhatsAppHref,
  getScrollSceneIndex,
  getHighlightedWordCount,
  getChecklistTicksCount,
} from './validation';
import { shouldUseStatic3DFallback } from './device';
import { parsePolicyMarkdown, slugifyHeading } from './markdown';
import { ALL_FAQS, filterFaqs } from '../data/faqs';
import {
  getCostPerInterviewInr,
  getCostPerQuestionInr,
  getDisplayedReviews,
  getRatingSummary,
  getReviewBadgeLabel,
  getReviewDisplayMode,
  shouldShowReviewsLink,
  type ReviewEntry,
} from '../data/reviews';
import { getSeoForPath } from '../data/seo';

test('email validation accepts standard addresses and rejects broken ones', () => {
  assert.equal(isValidEmail('priya.sharma@gmail.com'), true);
  assert.equal(isValidEmail('  student@college.edu.in  '), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('missing@domain'), false);
});

test('Indian WhatsApp validation normalizes +91 and leading 0 prefixes', () => {
  assert.equal(normalizeIndianPhone('+91 98765 43210'), '9876543210');
  assert.equal(normalizeIndianPhone('09876543210'), '9876543210');
  assert.equal(isValidIndianWhatsApp('+91 9876543210'), true);
  assert.equal(isValidIndianWhatsApp('5123456789'), false);
  assert.equal(isValidIndianWhatsApp('98765'), false);
});

test('combined email or WhatsApp validator distinguishes kinds accurately', () => {
  const emailRes = validateEmailOrWhatsApp('arjun@college.ac.in');
  assert.deepEqual(emailRes, { valid: true, kind: 'email', normalized: 'arjun@college.ac.in' });

  const waRes = validateEmailOrWhatsApp('+91 91234 56789');
  assert.deepEqual(waRes, { valid: true, kind: 'whatsapp', normalized: '9123456789' });

  const emptyRes = validateEmailOrWhatsApp('   ');
  assert.equal(emptyRes.valid, false);

  const badEmailRes = validateEmailOrWhatsApp('arjun@');
  assert.equal(badEmailRes.valid, false);
});

test('formatInr formats Indian currency with non-breaking space and no decimals', () => {
  assert.equal(formatInr(199), '₹\u00A0199');
  assert.equal(formatInr(1499), '₹\u00A01,499');
});

test('getRealDiscountPercent returns null unless original price is genuinely higher', () => {
  assert.equal(getRealDiscountPercent(199, null), null);
  assert.equal(getRealDiscountPercent(199, 199), null);
  assert.equal(getRealDiscountPercent(199, 150), null);
  assert.equal(getRealDiscountPercent(199, 399), 50);
});

test('checkout URL guard treats placeholder links as unconfigured', () => {
  assert.equal(isCheckoutUrlConfigured('https://razorpay.me/YOUR_PAYMENT_LINK_HERE'), false);
  assert.equal(isCheckoutUrlConfigured(''), false);
  assert.equal(isCheckoutUrlConfigured('https://rzp.io/l/freshers-guide'), true);
});

test('getWhatsAppHref rejects placeholder phone numbers', () => {
  assert.equal(getWhatsAppHref('91XXXXXXXXXX', 'Hi'), null);
  assert.equal(
    getWhatsAppHref('+91 98765 43210', 'Hi there'),
    'https://wa.me/919876543210?text=Hi%20there'
  );
});

test('scroll storytelling scene helpers clamp and step monotonically', () => {
  assert.equal(getScrollSceneIndex(-0.1), 0);
  assert.equal(getScrollSceneIndex(0.05), 0);
  assert.equal(getScrollSceneIndex(0.25), 1);
  assert.equal(getScrollSceneIndex(0.5), 2);
  assert.equal(getScrollSceneIndex(0.75), 3);
  assert.equal(getScrollSceneIndex(1.0), 4);
  assert.equal(getHighlightedWordCount(0.3, 14), 0);
  assert.equal(getHighlightedWordCount(0.52, 14), 7);
  assert.equal(getHighlightedWordCount(0.7, 14), 14);
  assert.equal(getChecklistTicksCount(0.5, 4), 0);
  assert.equal(getChecklistTicksCount(0.71, 4), 2);
  assert.equal(getChecklistTicksCount(0.9, 4), 4);
});

test('shouldUseStatic3DFallback respects reduced motion, saveData, and low cores', () => {
  assert.equal(
    shouldUseStatic3DFallback({ prefersReducedMotion: true, saveData: false, hardwareConcurrency: 8, force3d: true }),
    true
  );
  assert.equal(
    shouldUseStatic3DFallback({ prefersReducedMotion: false, saveData: true, hardwareConcurrency: 8, force3d: true }),
    true
  );
  assert.equal(
    shouldUseStatic3DFallback({ prefersReducedMotion: false, saveData: false, hardwareConcurrency: 4, force3d: false }),
    true
  );
  assert.equal(
    shouldUseStatic3DFallback({ prefersReducedMotion: false, saveData: false, hardwareConcurrency: 4, force3d: true }),
    false
  );
});

test('parsePolicyMarkdown parses frontmatter, sections, callouts, and lists', () => {
  const sample = `---
title: "Sample Policy"
lastUpdated: "[1 Jan 2026]"
plainWords:
  - "Clear rule one."
  - "Clear rule two."
---

## 1. Scope & Rules
We sell PDFs.

### Details
- Item A
- Item B

> NOTE: Important draft notice.
`;
  const parsed = parsePolicyMarkdown(sample);
  assert.equal(parsed.title, 'Sample Policy');
  assert.equal(parsed.lastUpdated, '[1 Jan 2026]');
  assert.deepEqual(parsed.plainWords, ['Clear rule one.', 'Clear rule two.']);
  assert.equal(parsed.sections.length, 1);
  assert.equal(parsed.sections[0].id, slugifyHeading('1. Scope & Rules'));
  assert.equal(parsed.sections[0].blocks.length, 4);
  assert.equal(parsed.sections[0].blocks[0].type, 'paragraph');
  assert.equal(parsed.sections[0].blocks[1].type, 'subheading');
  assert.equal(parsed.sections[0].blocks[2].type, 'list');
  assert.equal(parsed.sections[0].blocks[3].type, 'callout');
});

test('filterFaqs filters by category and search query accurately', () => {
  assert.equal(ALL_FAQS.length >= 18, true);
  assert.equal(filterFaqs(ALL_FAQS, 'Refunds', '').every((f) => f.category === 'Refunds'), true);
  const upiMatches = filterFaqs(ALL_FAQS, 'All', 'upi');
  assert.equal(upiMatches.length > 0, true);
  assert.equal(filterFaqs(ALL_FAQS, 'All', 'zzzz-no-match').length, 0);
});

test('reviews helpers enforce consent, approved status, and display thresholds', () => {
  const makeReview = (
    i: number,
    overrides: Partial<ReviewEntry> = {}
  ): ReviewEntry => ({
    id: `r-${i}`,
    status: 'approved',
    name: `Reader ${i}.`,
    rating: 4,
    quote: 'Helpful.',
    type: i % 2 === 0 ? 'verified_buyer' : 'early_reader',
    date: 'March 2026',
    consent: true,
    ...overrides,
  });

  // Never show pending or non-consented reviews
  const mixed = [
    makeReview(1, { consent: false }),
    makeReview(2, { status: 'pending' }),
    makeReview(3, { consent: true, status: 'approved' }),
  ];
  assert.equal(getDisplayedReviews(mixed).length, 1);

  // Display mode thresholds
  assert.equal(getReviewDisplayMode(0), 'empty');
  assert.equal(getReviewDisplayMode(1), 'few');
  assert.equal(getReviewDisplayMode(2), 'few');
  assert.equal(getReviewDisplayMode(3), 'featured');
  assert.equal(getReviewDisplayMode(5), 'featured');
  assert.equal(getReviewDisplayMode(6), 'marquee');

  // Badges
  assert.equal(getReviewBadgeLabel('verified_buyer'), 'Verified buyer');
  assert.equal(getReviewBadgeLabel('early_reader'), 'Early reader, received a free copy');

  // Nav link hides when fewer than 5 approved entries exist
  assert.equal(shouldShowReviewsLink([1, 2, 3, 4].map((i) => makeReview(i))), false);
  assert.equal(shouldShowReviewsLink([1, 2, 3, 4, 5].map((i) => makeReview(i))), true);

  // Rating summary requires >= 5 rated reviews
  assert.equal(getRatingSummary([1, 2, 3, 4].map((i) => makeReview(i))), null);
  const summary = getRatingSummary([
    makeReview(1, { rating: 5 }),
    makeReview(2, { rating: 4 }),
    makeReview(3, { rating: 3 }),
    makeReview(4, { rating: 4 }),
    makeReview(5, { rating: 4 }),
  ]);
  assert.deepEqual(summary, { average: 4, count: 5 });
});

test('value calculator computes exact cost per question and per interview from config', () => {
  assert.equal(getCostPerQuestionInr(199, 58), '3.4');
  assert.equal(getCostPerInterviewInr(199, 1), '199');
  assert.equal(getCostPerInterviewInr(199, 5), '40');
  assert.equal(getCostPerInterviewInr(199, 20), '9.9');
});

test('getSeoForPath marks checkout routes as noindex and provides unique titles', () => {
  assert.equal(getSeoForPath('/checkout/success').noindex, true);
  assert.equal(getSeoForPath('/checkout/failed').noindex, true);
  assert.equal(getSeoForPath('/reviews').noindex, true);
  assert.equal(getSeoForPath('/unknown-route-xyz').noindex, true);
  assert.notEqual(getSeoForPath('/').title, getSeoForPath('/products/fresher-interview-question-bank').title);
  assert.notEqual(getSeoForPath('/policies/terms').title, getSeoForPath('/policies/privacy').title);
  assert.equal(getSeoForPath('/policies/refund-and-cancellation').noindex, undefined);
  assert.equal(getSeoForPath('/request').noindex, undefined);
  assert.equal(getSeoForPath('/admin/requests').noindex, true);
});

import {
  escapeHtml,
  generateRequestReference,
  MemoryRateLimiter,
  validateRequestPayload,
} from './requests';

test('validateRequestPayload gives warm specific errors and sanitizes valid payloads', () => {
  const missingEmail = validateRequestPayload({
    type: 'custom_bundle',
    name: 'Ananya',
    email: '',
    message: 'Could you bundle interview Qs and a resume guide?',
    consent: true,
  });
  assert.equal(missingEmail.valid, false);
  assert.equal(missingEmail.errors.email, 'We need an email so we can reply to you.');

  const badWa = validateRequestPayload({
    type: 'college_group',
    name: 'Rahul',
    email: 'rahul@college.in',
    whatsapp: '1234',
    message: 'Preparing a batch of 60 BCom students for interviews.',
    consent: true,
  });
  assert.equal(badWa.valid, false);
  assert.ok(badWa.errors.whatsapp);

  const ok = validateRequestPayload({
    type: 'custom_bundle',
    name: '  Priya  ',
    email: ' PRIYA@GMAIL.COM ',
    whatsapp: '+91 98765 43210',
    field: 'Nursing, Gulf jobs',
    message: 'Could you make a bundle with nursing interview Qs and a resume template?',
    consent: true,
    extra: { interestedProducts: ['Fresher Interview Question Bank', '  '] },
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitized?.name, 'Priya');
  assert.equal(ok.sanitized?.email, 'priya@gmail.com');
  assert.deepEqual(ok.sanitized?.extra.interestedProducts, ['Fresher Interview Question Bank']);
});

test('generateRequestReference, MemoryRateLimiter, and escapeHtml behave safely', () => {
  const ref = generateRequestReference(new Date('2026-12-19T00:00:00Z'), 'ab12');
  assert.equal(ref, 'REQ-261219-AB12');

  const limiter = new MemoryRateLimiter(5, 60_000);
  const t0 = 1_000_000;
  for (let i = 0; i < 5; i++) assert.equal(limiter.allow('1.2.3.4', t0 + i), true);
  assert.equal(limiter.allow('1.2.3.4', t0 + 100), false);
  assert.equal(limiter.allow('1.2.3.4', t0 + 61_000), true);

  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
});

