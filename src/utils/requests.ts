import { isValidEmail, isValidIndianWhatsApp } from './validation.ts';

export type RequestType =
  | 'custom_bundle'
  | 'new_guide'
  | 'website_feedback'
  | 'college_group'
  | 'other';

export type RequestStatus = 'new' | 'in_progress' | 'replied' | 'done';

export interface RequestTypeOption {
  id: RequestType;
  label: string;
  description: string;
}

export const REQUEST_TYPES: RequestTypeOption[] = [
  {
    id: 'custom_bundle',
    label: 'Custom bundle',
    description: 'Pick the pieces that fit your goals.',
  },
  {
    id: 'new_guide',
    label: 'New guide or product idea',
    description: "Tell us what's missing for you.",
  },
  {
    id: 'website_feedback',
    label: 'Something on the website',
    description: 'A feature, a fix, or an idea.',
  },
  {
    id: 'college_group',
    label: 'A college or group',
    description: "Preparing a whole batch together? Let's talk.",
  },
  {
    id: 'other',
    label: 'Something else',
    description: 'Anything at all.',
  },
];

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  new: 'New',
  in_progress: 'In progress',
  replied: 'Replied',
  done: 'Done',
};

export interface RequestPayload {
  type: RequestType;
  name: string;
  email: string;
  whatsapp?: string;
  field?: string;
  message: string;
  consent: boolean;
  /** Extra conditional fields stored as JSON */
  extra?: {
    interestedProducts?: string[];
    studentCount?: string;
    budgetRange?: string;
    deadline?: string;
  };
  /** Honeypot — must stay empty */
  website?: string;
}

export interface CustomerRequestRecord {
  id: string;
  reference: string;
  type: RequestType;
  name: string;
  email: string;
  whatsapp: string;
  field: string;
  message: string;
  extra: Record<string, unknown>;
  consent: boolean;
  status: RequestStatus;
  emailStatus: 'sent' | 'queued_outbox' | 'failed';
  created_at: string;
}

export type RequestFieldErrors = Partial<Record<
  'type' | 'name' | 'email' | 'whatsapp' | 'message' | 'consent' | 'form',
  string
>>;

export function getRequestTypeLabel(type: RequestType): string {
  return REQUEST_TYPES.find((t) => t.id === type)?.label || 'Custom request';
}

export function isValidRequestType(value: unknown): value is RequestType {
  return (
    typeof value === 'string' &&
    REQUEST_TYPES.some((t) => t.id === value)
  );
}

export function isValidRequestStatus(value: unknown): value is RequestStatus {
  return (
    value === 'new' ||
    value === 'in_progress' ||
    value === 'replied' ||
    value === 'done'
  );
}

export function generateRequestReference(now: Date = new Date(), suffix = ''): string {
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const rand = (suffix || Math.random().toString(36).slice(2, 6)).toUpperCase().slice(0, 4);
  return `REQ-${yy}${mm}${dd}-${rand}`;
}

export function validateRequestPayload(input: Partial<RequestPayload>): {
  valid: boolean;
  errors: RequestFieldErrors;
  sanitized?: {
    type: RequestType;
    name: string;
    email: string;
    whatsapp: string;
    field: string;
    message: string;
    consent: true;
    extra: {
      interestedProducts?: string[];
      studentCount?: string;
      budgetRange?: string;
      deadline?: string;
    };
  };
} {
  const errors: RequestFieldErrors = {};

  if (!isValidRequestType(input.type)) {
    errors.type = 'Please pick what kind of request this is.';
  }

  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (name.length < 2) {
    errors.name = 'Please share your name so we know how to greet you.';
  } else if (name.length > 120) {
    errors.name = 'Name looks a bit long — please keep it under 120 characters.';
  }

  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  if (!email) {
    errors.email = 'We need an email so we can reply to you.';
  } else if (!isValidEmail(email)) {
    errors.email = 'That email looks a little off. Mind checking for a typo?';
  }

  const whatsapp = typeof input.whatsapp === 'string' ? input.whatsapp.trim() : '';
  if (whatsapp && !isValidIndianWhatsApp(whatsapp)) {
    errors.whatsapp = 'Please enter a valid 10-digit WhatsApp number, or leave it blank.';
  }

  const message = typeof input.message === 'string' ? input.message.trim() : '';
  if (!message || message.length < 10) {
    errors.message = 'Tell us a little more about what you need (at least a short sentence).';
  } else if (message.length > 3000) {
    errors.message = 'Please keep your note under 3,000 characters.';
  }

  if (input.consent !== true) {
    errors.consent = 'Please tick the box so we have your permission to reply to you.';
  }

  const field = typeof input.field === 'string' ? input.field.trim().slice(0, 160) : '';

  const extra: {
    interestedProducts?: string[];
    studentCount?: string;
    budgetRange?: string;
    deadline?: string;
  } = {};

  if (input.extra && typeof input.extra === 'object') {
    if (Array.isArray(input.extra.interestedProducts)) {
      const cleaned = input.extra.interestedProducts
        .filter((p): p is string => typeof p === 'string')
        .map((p) => p.trim().slice(0, 120))
        .filter(Boolean)
        .slice(0, 20);
      if (cleaned.length > 0) extra.interestedProducts = cleaned;
    }
    if (typeof input.extra.studentCount === 'string' && input.extra.studentCount.trim()) {
      extra.studentCount = input.extra.studentCount.trim().slice(0, 80);
    }
    if (typeof input.extra.budgetRange === 'string' && input.extra.budgetRange.trim()) {
      extra.budgetRange = input.extra.budgetRange.trim().slice(0, 120);
    }
    if (typeof input.extra.deadline === 'string' && input.extra.deadline.trim()) {
      extra.deadline = input.extra.deadline.trim().slice(0, 120);
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      type: input.type as RequestType,
      name,
      email,
      whatsapp: whatsapp.slice(0, 30),
      field,
      message,
      consent: true,
      extra,
    },
  };
}

/** Simple sliding-window in-memory IP rate limiter (e.g. 5 requests / hour). */
export class MemoryRateLimiter {
  private hits = new Map<string, number[]>();
  private readonly max: number;
  private readonly windowMs: number;

  constructor(max = 5, windowMs = 60 * 60 * 1000) {
    this.max = max;
    this.windowMs = windowMs;
  }

  allow(key: string, now: number = Date.now()): boolean {
    const cutoff = now - this.windowMs;
    const prev = (this.hits.get(key) || []).filter((ts) => ts > cutoff);
    if (prev.length >= this.max) {
      this.hits.set(key, prev);
      return false;
    }
    prev.push(now);
    this.hits.set(key, prev);
    return true;
  }
}

export function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
