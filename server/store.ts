import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  CustomerRequestRecord,
  RequestStatus,
} from '../src/utils/requests.ts';

export interface StoredReview {
  id: string;
  status: 'pending' | 'approved';
  name: string;
  email: string;
  city?: string;
  roleOrCollege?: string;
  rating?: number;
  quote: string;
  whatHelped?: string;
  whatCouldBeBetter?: string;
  type: 'verified_buyer' | 'early_reader';
  date: string;
  photo?: string;
  photoPermission?: boolean;
  consent: boolean;
  orderRef?: string;
  created_at: string;
}

export interface OutboxEmail {
  id: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  kind:
    | 'requester_confirmation'
    | 'owner_notification'
    | 'order_delivery'
    | 'order_owner_notification';
  reference: string;
  mode: 'sent' | 'queued_outbox' | 'failed';
  error?: string;
  created_at: string;
}

export interface OrderRecord {
  id: string;
  reference: string;
  productId: string;
  productSlug: string;
  productTitle: string;
  amountInr: number;
  currency: 'INR';
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  status: 'created' | 'paid' | 'failed';
  downloadCount: number;
  deliveryEmailStatus: 'pending' | 'sent' | 'queued_outbox' | 'failed';
  created_at: string;
  paid_at?: string;
}

export interface AdminCredential {
  salt: string;
  hash: string;
  claimed_at: string;
}

interface StoreShape {
  requests: CustomerRequestRecord[];
  reviews: StoredReview[];
  outbox: OutboxEmail[];
  orders: OrderRecord[];
  adminCredential: AdminCredential | null;
}

const DEFAULT_STORE: StoreShape = {
  requests: [],
  reviews: [],
  outbox: [],
  orders: [],
  adminCredential: null,
};

function resolveDataDir(): string {
  const configured = process.env.DATA_DIR?.trim();
  const base = path.resolve(process.cwd(), configured || '.data');
  if (!fs.existsSync(base)) {
    fs.mkdirSync(base, { recursive: true });
  }
  return base;
}

function getStorePath(): string {
  const dir = resolveDataDir();
  const target = path.resolve(dir, 'store.json');
  if (!target.startsWith(dir + path.sep)) {
    throw new Error('Invalid DATA_DIR path resolution');
  }
  return target;
}

export function readStore(): StoreShape {
  const storePath = getStorePath();
  if (!fs.existsSync(storePath)) {
    return { requests: [], reviews: [], outbox: [], orders: [], adminCredential: null };
  }
  try {
    const raw = fs.readFileSync(storePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    return {
      requests: Array.isArray(parsed.requests) ? parsed.requests : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      outbox: Array.isArray(parsed.outbox) ? parsed.outbox : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      adminCredential: parsed.adminCredential ?? null,
    };
  } catch {
    return { ...DEFAULT_STORE };
  }
}

export function writeStore(data: StoreShape): void {
  const storePath = getStorePath();
  const dir = path.dirname(storePath);
  const tmpPath = path.join(dir, `.store-${crypto.randomBytes(6).toString('hex')}.tmp`);
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, storePath);
}

export function addRequestRecord(record: CustomerRequestRecord): CustomerRequestRecord {
  const store = readStore();
  store.requests.unshift(record);
  writeStore(store);
  return record;
}

export function listRequestRecords(): CustomerRequestRecord[] {
  return readStore().requests;
}

export function updateRequestStatus(
  id: string,
  status: RequestStatus
): CustomerRequestRecord | null {
  const store = readStore();
  const idx = store.requests.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  store.requests[idx] = { ...store.requests[idx], status };
  writeStore(store);
  return store.requests[idx];
}

export function updateRequestEmailStatus(
  id: string,
  emailStatus: CustomerRequestRecord['emailStatus']
): void {
  const store = readStore();
  const idx = store.requests.findIndex((r) => r.id === id);
  if (idx === -1) return;
  store.requests[idx] = { ...store.requests[idx], emailStatus };
  writeStore(store);
}

export function addOutboxEmail(entry: OutboxEmail): void {
  const store = readStore();
  store.outbox.unshift(entry);
  if (store.outbox.length > 200) {
    store.outbox = store.outbox.slice(0, 200);
  }
  writeStore(store);
}

export function listOutboxEmails(): OutboxEmail[] {
  return readStore().outbox;
}

export function addReviewRecord(review: StoredReview): StoredReview {
  const store = readStore();
  store.reviews.unshift(review);
  writeStore(store);
  return review;
}

export function listAllReviews(): StoredReview[] {
  return readStore().reviews;
}

export function listPublicApprovedReviews(): Omit<StoredReview, 'email'>[] {
  return readStore()
    .reviews.filter((r) => r.status === 'approved' && r.consent === true)
    .map(({ email: _privateEmail, ...rest }) => rest);
}

export function updateReviewStatus(
  id: string,
  status: 'pending' | 'approved'
): StoredReview | null {
  const store = readStore();
  const idx = store.reviews.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  store.reviews[idx] = { ...store.reviews[idx], status };
  writeStore(store);
  return store.reviews[idx];
}

export function deleteReviewRecord(id: string): boolean {
  const store = readStore();
  const before = store.reviews.length;
  store.reviews = store.reviews.filter((r) => r.id !== id);
  if (store.reviews.length === before) return false;
  writeStore(store);
  return true;
}

export function hashPasscode(passcode: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPasscodeHash(passcode: string, cred: AdminCredential): boolean {
  const derived = crypto.scryptSync(passcode, cred.salt, 64);
  const expected = Buffer.from(cred.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function getAdminCredential(): AdminCredential | null {
  return readStore().adminCredential;
}

export function saveAdminCredentialOnce(passcode: string): boolean {
  const store = readStore();
  if (store.adminCredential) return false;
  const { salt, hash } = hashPasscode(passcode);
  store.adminCredential = {
    salt,
    hash,
    claimed_at: new Date().toISOString(),
  };
  writeStore(store);
  return true;
}

export function addOrderRecord(order: OrderRecord): OrderRecord {
  const store = readStore();
  store.orders.unshift(order);
  writeStore(store);
  return order;
}

export function getOrderById(id: string): OrderRecord | null {
  return readStore().orders.find((o) => o.id === id) ?? null;
}

export function getOrderByRazorpayOrderId(razorpayOrderId: string): OrderRecord | null {
  return readStore().orders.find((o) => o.razorpayOrderId === razorpayOrderId) ?? null;
}

export function markOrderPaid(
  razorpayOrderId: string,
  razorpayPaymentId: string
): { order: OrderRecord; newlyPaid: boolean } | null {
  const store = readStore();
  const idx = store.orders.findIndex((o) => o.razorpayOrderId === razorpayOrderId);
  if (idx === -1) return null;
  const current = store.orders[idx];
  if (current.status === 'paid') {
    return { order: current, newlyPaid: false };
  }
  const updated: OrderRecord = {
    ...current,
    status: 'paid',
    razorpayPaymentId,
    paid_at: new Date().toISOString(),
  };
  store.orders[idx] = updated;
  writeStore(store);
  return { order: updated, newlyPaid: true };
}

export function updateOrderEmailStatus(
  id: string,
  deliveryEmailStatus: OrderRecord['deliveryEmailStatus']
): void {
  const store = readStore();
  const idx = store.orders.findIndex((o) => o.id === id);
  if (idx === -1) return;
  store.orders[idx] = { ...store.orders[idx], deliveryEmailStatus };
  writeStore(store);
}

export function incrementOrderDownloadCount(id: string, maxDownloads: number): {
  allowed: boolean;
  count: number;
} {
  const store = readStore();
  const idx = store.orders.findIndex((o) => o.id === id);
  if (idx === -1) return { allowed: false, count: 0 };
  const current = store.orders[idx];
  if (current.status !== 'paid') return { allowed: false, count: current.downloadCount };
  if (current.downloadCount >= maxDownloads) {
    return { allowed: false, count: current.downloadCount };
  }
  const nextCount = current.downloadCount + 1;
  store.orders[idx] = { ...current, downloadCount: nextCount };
  writeStore(store);
  return { allowed: true, count: nextCount };
}

export function listOrderRecords(): OrderRecord[] {
  return readStore().orders;
}
