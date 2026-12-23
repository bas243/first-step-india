import { useCallback, useEffect, useState } from 'react';
import { Check, Lock, LogOut, Mail, RefreshCw, Trash2 } from 'lucide-react';
import {
  getRequestTypeLabel,
  REQUEST_STATUS_LABELS,
  type CustomerRequestRecord,
  type RequestStatus,
} from '../utils/requests';
import { Breadcrumbs } from '../components/layout/Layout';

interface AdminReviewRow {
  id: string;
  status: 'pending' | 'approved';
  name: string;
  email: string;
  city?: string;
  roleOrCollege?: string;
  rating?: number;
  quote: string;
  type: 'verified_buyer' | 'early_reader';
  date: string;
  orderRef?: string;
  consent: boolean;
}

interface OutboxRow {
  id: string;
  to: string;
  subject: string;
  text: string;
  kind: string;
  reference: string;
  mode: string;
  error?: string;
  created_at: string;
}

interface OrderRow {
  id: string;
  reference: string;
  productTitle: string;
  amountInr: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  status: 'created' | 'paid' | 'failed';
  downloadCount: number;
  deliveryEmailStatus: string;
  created_at: string;
  paid_at?: string;
}

export function AdminRequestsPage() {
  const [statusLoading, setStatusLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [token, setToken] = useState<string | null>(null); // In-memory only
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<'orders' | 'requests' | 'reviews' | 'outbox'>('orders');
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [requests, setRequests] = useState<CustomerRequestRecord[]>([]);
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [outbox, setOutbox] = useState<OutboxRow[]>([]);
  const [emailConfigured, setEmailConfigured] = useState(false);
  const [downloadDiag, setDownloadDiag] = useState<{
    interviewBook: { envKey: string; configured: boolean; reason: string };
    atsResume: { envKey: string; configured: boolean; reason: string };
    detectedKeys: string[];
  } | null>(null);
  const [dataBusy, setDataBusy] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => {
        setConfigured(Boolean(data.configured));
      })
      .catch(() => {
        setAuthError('Could not reach the server right now.');
      })
      .finally(() => setStatusLoading(false));
  }, []);

  const fetchAll = useCallback(async (activeToken: string) => {
    setDataBusy(true);
    try {
      const headers = { Authorization: `Bearer ${activeToken}` };
      const [reqRes, revRes] = await Promise.all([
        fetch('/api/admin/requests', { headers }),
        fetch('/api/admin/reviews', { headers }),
      ]);
      if (reqRes.status === 401 || revRes.status === 401) {
        setToken(null);
        setAuthError('Your session expired. Please sign in again.');
        return;
      }
      const reqData = await reqRes.json();
      const revData = await revRes.json();
      setOrders(Array.isArray(reqData.orders) ? reqData.orders : []);
      setRequests(Array.isArray(reqData.requests) ? reqData.requests : []);
      setOutbox(Array.isArray(reqData.outbox) ? reqData.outbox : []);
      setEmailConfigured(Boolean(reqData.emailConfigured));
      setDownloadDiag(reqData.downloads || null);
      setReviews(Array.isArray(revData.reviews) ? revData.reviews : []);
    } catch {
      setFeedback('Could not load latest entries.');
    } finally {
      setDataBusy(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchAll(token);
    }
  }, [token, fetchAll]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.length < 8) {
      setAuthError('Choose a passcode of at least 8 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Both passcodes need to match.');
      return;
    }
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Setup failed.');
        return;
      }
      setConfigured(true);
      setToken(data.token);
      setPasscode('');
      setConfirmPasscode('');
    } catch {
      setAuthError('Could not connect to server.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode) {
      setAuthError('Please enter your passcode.');
      return;
    }
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Sign-in failed.');
        return;
      }
      setToken(data.token);
      setPasscode('');
    } catch {
      setAuthError('Could not connect to server.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
    setRequests([]);
    setReviews([]);
    setOutbox([]);
  };

  const updateReqStatus = async (id: string, status: RequestStatus) => {
    if (!token) return;
    const res = await fetch(`/api/admin/requests/${id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      setFeedback('Request status updated.');
      setTimeout(() => setFeedback(''), 2400);
    }
  };

  const toggleReviewStatus = async (id: string, nextStatus: 'approved' | 'pending') => {
    if (!token) return;
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r)));
      setFeedback(nextStatus === 'approved' ? 'Review approved and live.' : 'Review moved back to pending.');
      setTimeout(() => setFeedback(''), 2600);
    }
  };

  const removeReview = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
    }
  };

  if (statusLoading) {
    return (
      <div className="bg-[#F7FAF8] pt-32 pb-24 min-h-[75vh]">
        <div className="container-shell max-w-md text-sm text-[#5B6B64]">Checking admin setup...</div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="bg-[#F7FAF8] pt-28 pb-24 sm:pt-32 min-h-[80vh]">
        <div className="container-shell max-w-md">
          <Breadcrumbs items={[{ label: 'Admin' }, { label: 'Requests' }]} />
          <div className="question-card bg-white p-7 sm:p-9 space-y-5">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F5EE] text-[#0B3D2E]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="type-label text-[#10905A]">Protected area</p>
              <h1 className="mt-1 font-display text-2xl font-bold text-[#0F1F1A]">
                {configured ? 'Admin sign in' : 'Set up your admin passcode'}
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5B6B64]">
                {configured
                  ? 'Enter your passcode to view customer requests, approve reviews, and inspect confirmation emails.'
                  : 'No ADMIN_PASSCODE secret is set yet. Choose a one-time passcode (stored hashed on the server) to lock this panel. You can override it anytime via ADMIN_PASSCODE in Secrets.'}
              </p>
            </div>

            <form
              onSubmit={configured ? handleLogin : handleBootstrap}
              noValidate
              className="space-y-4"
            >
              <div className="float-field">
                <input
                  id="admin-passcode"
                  type="password"
                  placeholder=" "
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  required
                />
                <label htmlFor="admin-passcode">
                  {configured ? 'Admin passcode' : 'Create passcode (min 8 chars)'}
                </label>
              </div>

              {!configured && (
                <div className="float-field">
                  <input
                    id="admin-passcode-confirm"
                    type="password"
                    placeholder=" "
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    required
                  />
                  <label htmlFor="admin-passcode-confirm">Confirm passcode</label>
                </div>
              )}

              {authError && (
                <p role="alert" className="text-xs font-medium text-[#9A3412]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="btn-primary w-full justify-center disabled:opacity-65"
              >
                {authBusy
                  ? 'Checking...'
                  : configured
                  ? 'Sign in'
                  : 'Claim passcode & open panel'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F7FAF8] pt-28 pb-24 sm:pt-32 min-h-[82vh]">
      <div className="container-shell max-w-5xl space-y-8">
        <Breadcrumbs items={[{ label: 'Admin' }, { label: 'Requests & reviews' }]} />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="type-label text-[#10905A]">Owner dashboard</p>
            <h1 className="type-h2 mt-1 text-[#0F1F1A]">Requests &amp; review queue</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fetchAll(token)}
              disabled={dataBusy}
              className="btn-secondary !h-10 !px-4 !text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${dataBusy ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#0F1F1A]/15 bg-white px-4 text-xs font-semibold text-[#5B6B64] hover:text-[#0F1F1A]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>

        {!emailConfigured && (
          <div className="rounded-xl border border-[#10905A]/25 bg-[#E8F5EE]/65 p-4 text-xs leading-relaxed text-[#0B3D2E]">
            Live email sending is not configured yet (<code>RESEND_API_KEY</code> and <code>EMAIL_FROM</code> are empty). Confirmation and owner emails are safely recorded in the <strong>Email Outbox</strong> tab below until you add those secrets.
          </div>
        )}

        {downloadDiag &&
          (!downloadDiag.interviewBook.configured || !downloadDiag.atsResume.configured) && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 space-y-1.5">
              <p className="font-semibold">Download link environment check</p>
              <p>
                <code>{downloadDiag.interviewBook.envKey}</code>:{' '}
                <strong>{downloadDiag.interviewBook.reason}</strong>
                {' · '}
                <code>{downloadDiag.atsResume.envKey}</code>:{' '}
                <strong>{downloadDiag.atsResume.reason}</strong>
              </p>
              <p>
                Detected env key names on server:{' '}
                <code>
                  {downloadDiag.detectedKeys.length > 0
                    ? downloadDiag.detectedKeys.join(', ')
                    : '(none matching DOWNLOAD / BOOK / RESUME / ATS)'}
                </code>
              </p>
            </div>
          )}

        {feedback && (
          <p role="status" className="text-xs font-semibold text-[#10905A]">
            {feedback}
          </p>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#0F1F1A]/10 pb-3">
          {[
            { id: 'orders' as const, label: `Orders (${orders.length})` },
            { id: 'requests' as const, label: `Requests (${requests.length})` },
            { id: 'reviews' as const, label: `Reviews (${reviews.length})` },
            { id: 'outbox' as const, label: `Email outbox (${outbox.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                tab === item.id
                  ? 'bg-[#0B3D2E] text-white'
                  : 'bg-white text-[#5B6B64] hover:text-[#0F1F1A]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Orders Tab */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="question-card bg-white p-8 text-sm text-[#5B6B64]">
                No orders recorded yet.
              </div>
            ) : (
              orders.map((ord) => (
                <article key={ord.id} className="question-card bg-white p-6 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-display font-bold tabular-nums text-[#10905A]">
                      {ord.reference} · ₹ {ord.amountInr} · {ord.status.toUpperCase()}
                    </span>
                    <span className="text-[#5B6B64]">
                      Downloads: {ord.downloadCount} · Email: {ord.deliveryEmailStatus}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#0F1F1A]">
                    {ord.productTitle} — {ord.customerName}
                  </h2>
                  <p className="text-xs text-[#5B6B64]">
                    {ord.customerEmail}
                    {ord.customerPhone ? ` · ${ord.customerPhone}` : ''}
                    {ord.razorpayPaymentId ? ` · Payment ID: ${ord.razorpayPaymentId}` : ''}
                  </p>
                </article>
              ))
            )}
          </div>
        )}

        {/* Requests Tab */}
        {tab === 'requests' && (
          <div className="space-y-4">
            {requests.length === 0 ? (
              <div className="question-card bg-white p-8 text-sm text-[#5B6B64]">
                No customer requests submitted yet.
              </div>
            ) : (
              requests.map((req) => {
                const extra = req.extra as {
                  interestedProducts?: string[];
                  studentCount?: string;
                  budgetRange?: string;
                  deadline?: string;
                };
                return (
                  <article key={req.id} className="question-card bg-white p-6 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="font-display text-xs font-bold tabular-nums text-[#10905A]">
                          {req.reference} · {getRequestTypeLabel(req.type)}
                        </p>
                        <h2 className="mt-1 font-display text-xl font-bold text-[#0F1F1A]">
                          {req.name}
                        </h2>
                        <p className="text-xs text-[#5B6B64]">
                          {req.email}
                          {req.whatsapp ? ` · WhatsApp: ${req.whatsapp}` : ''}
                          {req.field ? ` · ${req.field}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <label htmlFor={`status-${req.id}`} className="sr-only">
                          Status for {req.reference}
                        </label>
                        <select
                          id={`status-${req.id}`}
                          value={req.status}
                          onChange={(e) => updateReqStatus(req.id, e.target.value as RequestStatus)}
                          className="h-9 rounded-full border border-[#0F1F1A]/15 bg-[#F7FAF8] px-3 text-xs font-semibold text-[#0F1F1A]"
                        >
                          {(['new', 'in_progress', 'replied', 'done'] as const).map((s) => (
                            <option key={s} value={s}>
                              {REQUEST_STATUS_LABELS[s]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-[#0F1F1A] whitespace-pre-wrap">
                      {req.message}
                    </p>

                    {(extra.interestedProducts?.length || extra.studentCount || extra.budgetRange || extra.deadline) && (
                      <dl className="flex flex-wrap gap-x-6 gap-y-2 border-t border-[#0F1F1A]/8 pt-3 text-xs text-[#5B6B64]">
                        {extra.interestedProducts?.length ? (
                          <div>
                            <dt className="font-semibold text-[#0F1F1A]">Interested in</dt>
                            <dd>{extra.interestedProducts.join(', ')}</dd>
                          </div>
                        ) : null}
                        {extra.studentCount ? (
                          <div>
                            <dt className="font-semibold text-[#0F1F1A]">Students</dt>
                            <dd>{extra.studentCount}</dd>
                          </div>
                        ) : null}
                        {extra.budgetRange ? (
                          <div>
                            <dt className="font-semibold text-[#0F1F1A]">Budget</dt>
                            <dd>{extra.budgetRange}</dd>
                          </div>
                        ) : null}
                        {extra.deadline ? (
                          <div>
                            <dt className="font-semibold text-[#0F1F1A]">Deadline</dt>
                            <dd>{extra.deadline}</dd>
                          </div>
                        ) : null}
                      </dl>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#0F1F1A]/8 pt-3 text-[11px] text-[#5B6B64]">
                      <span>Received {new Date(req.created_at).toLocaleString('en-IN')}</span>
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        Email: {req.emailStatus}
                      </span>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* Reviews Tab */}
        {tab === 'reviews' && (
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <div className="question-card bg-white p-8 text-sm text-[#5B6B64]">
                No reviews submitted yet.
              </div>
            ) : (
              reviews.map((rev) => (
                <article key={rev.id} className="question-card bg-white p-6 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#10905A]">
                        {rev.status} · {rev.type}
                        {typeof rev.rating === 'number' ? ` · ${rev.rating}/5` : ''}
                      </p>
                      <h2 className="mt-1 font-display text-lg font-bold text-[#0F1F1A]">
                        {rev.name}
                      </h2>
                      <p className="text-xs text-[#5B6B64]">
                        Private email: {rev.email}
                        {rev.roleOrCollege ? ` · ${rev.roleOrCollege}` : ''}
                        {rev.city ? ` · ${rev.city}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          toggleReviewStatus(rev.id, rev.status === 'approved' ? 'pending' : 'approved')
                        }
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3D2E] px-3.5 py-1.5 text-xs font-semibold text-white"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{rev.status === 'approved' ? 'Move to pending' : 'Approve & publish'}</span>
                      </button>
                      <button
                        type="button"
                        aria-label="Delete review"
                        onClick={() => removeReview(rev.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#0F1F1A]/15 text-[#5B6B64] hover:text-[#9A3412]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-[#0F1F1A]">“{rev.quote}”</p>
                </article>
              ))
            )}
          </div>
        )}

        {/* Email Outbox Tab */}
        {tab === 'outbox' && (
          <div className="space-y-4">
            {outbox.length === 0 ? (
              <div className="question-card bg-white p-8 text-sm text-[#5B6B64]">
                No emails recorded yet.
              </div>
            ) : (
              outbox.map((mail) => (
                <article key={mail.id} className="question-card bg-white p-6 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#10905A]">
                      {mail.kind} · {mail.reference}
                    </span>
                    <span className="text-[#5B6B64]">{mail.mode}</span>
                  </div>
                  <p className="font-display text-base font-bold text-[#0F1F1A]">{mail.subject}</p>
                  <p className="text-xs text-[#5B6B64]">To: {mail.to}</p>
                  {mail.error && <p className="text-xs text-[#9A3412]">{mail.error}</p>}
                  <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-[#F7FAF8] p-3 text-xs font-sans text-[#0F1F1A]/85 leading-relaxed">
                    {mail.text}
                  </pre>
                </article>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
