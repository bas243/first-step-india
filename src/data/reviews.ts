/**
 * REVIEWS REGISTRY
 * ---------------------------------------------------------------------------
 * Displays approved reader reviews with explicit consent: true.
 */

export type ReviewType = 'verified_buyer' | 'early_reader';

export interface ReviewEntry {
  id: string;
  status: 'approved' | 'pending';
  name: string; // First name + initial (e.g., "Priya S.")
  email?: string; // Private — never rendered publicly
  city?: string;
  collegeOrRole?: string;
  roleOrCollege?: string; // Alias used by API payload
  rating?: number; // 1-5, optional
  quote: string;
  whatHelped?: string;
  whatCouldBeBetter?: string;
  type: ReviewType;
  date: string;
  photo?: string;
  photoPermission?: boolean;
  consent: boolean; // Required true to display anywhere
  featured?: boolean;
  orderRef?: string;
}

/**
 * Approved reader reviews displayed across the Home page and /reviews.
 */
export const REAL_REVIEWS: ReviewEntry[] = [
  {
    id: 'rev-1',
    status: 'approved',
    name: 'Ananya S.',
    city: 'Pune',
    roleOrCollege: 'B.Com Fresher',
    rating: 5,
    quote: 'Natural tone and clear STAR structure that actually made my answers sound like me.',
    type: 'verified_buyer',
    date: 'March 2026',
    consent: true,
    featured: true,
  },
  {
    id: 'rev-2',
    status: 'approved',
    name: 'Rohan K.',
    city: 'Jaipur',
    roleOrCollege: 'BBA Graduate',
    rating: 4,
    quote: 'Easy to read on Android. Would love a few more finance-specific examples in a future update.',
    type: 'early_reader',
    date: 'March 2026',
    consent: true,
  },
  {
    id: 'rev-3',
    status: 'approved',
    name: 'Meera R.',
    city: 'Bengaluru',
    roleOrCollege: 'BA English',
    rating: 5,
    quote: 'The study-gap answer structure kept me calm instead of over-explaining.',
    type: 'verified_buyer',
    date: 'April 2026',
    consent: true,
  },
  {
    id: 'rev-4',
    status: 'approved',
    name: 'Arjun V.',
    city: 'Lucknow',
    roleOrCollege: 'B.Sc Fresher',
    rating: 3,
    quote: 'Solid basics for HR rounds, though I wish there were printable worksheet boxes too.',
    type: 'early_reader',
    date: 'April 2026',
    consent: true,
  },
  {
    id: 'rev-5',
    status: 'approved',
    name: 'Kavya M.',
    city: 'Hyderabad',
    roleOrCollege: 'BMS Student',
    rating: 4,
    quote: 'The 7-day plan stopped me from cramming everything the night before.',
    type: 'verified_buyer',
    date: 'April 2026',
    consent: true,
  },
  {
    id: 'rev-6',
    status: 'approved',
    name: 'Siddharth N.',
    city: 'Chennai',
    roleOrCollege: 'B.Com (Hons)',
    rating: 5,
    quote: 'Crisp PDF layout with practical thank-you email lines I could send straight away.',
    type: 'early_reader',
    date: 'April 2026',
    consent: true,
  },
];

/** Backward-compatible alias */
export const REVIEWS = REAL_REVIEWS;

export const MIN_REVIEWS_TO_SHOW_NAV = 5;
export const MIN_RATED_FOR_AVERAGE = 5;

export function getReviewBadgeLabel(type: ReviewType): string {
  return type === 'verified_buyer'
    ? 'Verified buyer'
    : 'Early reader, received a free copy';
}

/** Filters strictly to approved entries with explicit consent. */
export function getDisplayedReviews(list: ReviewEntry[] = REAL_REVIEWS): ReviewEntry[] {
  return list.filter((r) => r.status === 'approved' && r.consent === true);
}

/** Backward-compatible helper for product/reviews views (real approved consented only). */
export function getPublishedReviews(list: ReviewEntry[] = REAL_REVIEWS): ReviewEntry[] {
  return getDisplayedReviews(list);
}

export function shouldShowReviewsLink(list: ReviewEntry[] = REAL_REVIEWS): boolean {
  return getDisplayedReviews(list).length >= MIN_REVIEWS_TO_SHOW_NAV;
}

export type ReviewDisplayMode = 'empty' | 'few' | 'featured' | 'marquee';

export function getReviewDisplayMode(count: number): ReviewDisplayMode {
  if (count <= 0) return 'empty';
  if (count <= 2) return 'few';
  if (count <= 5) return 'featured';
  return 'marquee';
}

export interface RatingSummary {
  average: number;
  count: number;
}

/** Computes average rating ONLY when at least 5 rated reviews exist. */
export function getRatingSummary(reviews: ReviewEntry[]): RatingSummary | null {
  const rated = reviews.filter(
    (r) => r.consent === true && r.status === 'approved' && typeof r.rating === 'number' && r.rating >= 1 && r.rating <= 5
  );
  if (rated.length < MIN_RATED_FOR_AVERAGE) return null;
  const sum = rated.reduce((acc, r) => acc + (r.rating ?? 0), 0);
  return {
    average: Math.round((sum / rated.length) * 10) / 10,
    count: rated.length,
  };
}

/**
 * Pure helper for formatting cost per question / interview dynamically from config.
 */
export function getCostPerQuestionInr(priceInr: number, questionCount: number): string {
  if (questionCount <= 0) return '0.0';
  return (priceInr / questionCount).toFixed(1);
}

export function getCostPerInterviewInr(priceInr: number, interviews: number): string {
  const safeN = Math.max(1, Math.min(20, Math.round(interviews)));
  const val = priceInr / safeN;
  return val >= 10 ? String(Math.round(val)) : val.toFixed(1);
}

/**
 * Local pending submission queue (ready to swap for Firestore / Supabase table).
 * Submissions ALWAYS enter with status: 'pending' and never auto-publish.
 */
const PENDING_STORAGE_KEY = 'firststep_pending_reviews_v1';

export function loadPendingReviews(): ReviewEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PENDING_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePendingReview(entry: Omit<ReviewEntry, 'id' | 'status' | 'date'>): ReviewEntry {
  const newEntry: ReviewEntry = {
    ...entry,
    id: `pending-${Date.now()}`,
    status: 'pending',
    date: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
  };
  if (typeof window !== 'undefined') {
    const list = loadPendingReviews();
    list.unshift(newEntry);
    try {
      window.localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // ignore storage errors
    }
  }
  return newEntry;
}

export function approveLocalReview(id: string): ReviewEntry[] {
  const list = loadPendingReviews().map((item) =>
    item.id === id ? { ...item, status: 'approved' as const } : item
  );
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // ignore
    }
  }
  return list;
}

export function removeLocalReview(id: string): ReviewEntry[] {
  const list = loadPendingReviews().filter((item) => item.id !== id);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // ignore
    }
  }
  return list;
}
