import { api, rateLimitMessage, type ApiResult } from '@/lib/api';
import { readFitOptions, type FitOptions } from '@/lib/fit-options';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

/**
 * One job, as the mechanic working it sees it.
 *
 * **Reads** come straight from Supabase — RLS shows an assigned mechanic the
 * whole booking and everything hanging off it. **Writes** all go through the
 * CRM (`/mechanic/bookings/:id/*`): each one emails, texts or pushes the
 * customer, records a `booking_events` row, and one of them moves money.
 */
type Tables = Database['public']['Tables'];

export type JobBooking = Pick<
  Tables['bookings']['Row'],
  | 'id'
  | 'job_number'
  | 'status'
  | 'mechanic_id'
  | 'scheduled_at'
  | 'slot_window'
  | 'candidate_days'
  | 'total_pence'
  | 'mechanic_payout_pence'
  | 'mechanic_take_home_pence'
  | 'vehicle_reg'
  | 'vehicle_make'
  | 'vehicle_model'
  | 'postcode'
  | 'area'
  | 'address_line_1'
  | 'address_line_2'
  | 'customer_name'
  | 'customer_phone'
  | 'special_instructions'
  | 'cancellation_reason'
  | 'reschedule_status'
  | 'reschedule_proposed_by'
  | 'reschedule_proposed_at'
  | 'reschedule_proposed_window'
  | 'reschedule_note'
  | 'repair_description'
  | 'service_duration_hours'
  | 'mileage'
  | 'en_route_at'
  | 'started_at'
  | 'completed_at'
>;

const BOOKING_COLUMNS =
  'id, job_number, status, mechanic_id, scheduled_at, slot_window, candidate_days, total_pence, ' +
  'mechanic_payout_pence, mechanic_take_home_pence, vehicle_reg, vehicle_make, vehicle_model, postcode, area, ' +
  'address_line_1, address_line_2, customer_name, customer_phone, special_instructions, ' +
  'cancellation_reason, reschedule_status, reschedule_proposed_by, reschedule_proposed_at, ' +
  'reschedule_proposed_window, reschedule_note, repair_description, service_duration_hours, ' +
  'mileage, en_route_at, started_at, completed_at';

export interface JobPhoto {
  id: string;
  url: string;
}

export type JobPart = Pick<
  Tables['booking_parts']['Row'],
  'id' | 'part_name' | 'quantity' | 'total_pence' | 'sourcing' | 'status' | 'supplier_part_number'
> & {
  /**
   * The versions NAPA lists this part in, for cars with and without air-con
   * or stop-start, and what the customer said. Null for most parts.
   */
  fitOptions: FitOptions | null;
};

export type JobQuote = Pick<
  Tables['job_quotes']['Row'],
  'id' | 'kind' | 'status' | 'title' | 'total_pence' | 'mechanic_payout_pence' | 'sent_at'
>;

/** Something the mechanic noticed on the car — a note for the customer, and the seed of a quote. */
export type JobFault = Pick<
  Tables['booking_faults']['Row'],
  'id' | 'description' | 'severity' | 'quote_id' | 'created_at'
>;

export interface JobRecord {
  booking: JobBooking;
  photos: JobPhoto[];
  parts: JobPart[];
  quotes: JobQuote[];
  faults: JobFault[];
  /** The dispute on this job, if one has ever been opened — a booking can only have one. */
  disputeId: string | null;
  /** The customer's warranty claim on this job, if any (CRM Task 89) — at most one. */
  warrantyClaimId: string | null;
  /**
   * CRM Task 88: the customer's card hold, placed in this mechanic's name when
   * they accepted. `needs_customer` / `failed` → show the warning; the job is
   * still theirs, and it can't be charged until the customer approves.
   */
  paymentHoldStatus: 'held' | 'needs_customer' | 'failed' | null;
}

/** The photos bucket is public; its keys are unguessable booking UUIDs. */
const MEDIA_BUCKET = 'job-media';

export async function loadJob(
  bookingId: string,
): Promise<{ ok: true; job: JobRecord } | { ok: false; error: string; missing?: boolean }> {
  const [booking, media, parts, quotes, faults, dispute, hold] = await Promise.all([
    supabase
      .from('bookings')
      .select(BOOKING_COLUMNS)
      .eq('id', bookingId)
      .maybeSingle()
      .returns<JobBooking | null>(),
    supabase
      .from('booking_media')
      .select('id, kind, storage_path, created_at')
      .eq('booking_id', bookingId)
      .eq('kind', 'photo')
      .order('created_at', { ascending: true }),
    // `*`, not a column list: `fit_options` (CRM migration 0093) may not exist
    // on the database yet, and naming a missing column fails the whole read.
    // With `*` it is simply absent until the migration lands.
    supabase.from('booking_parts').select('*').eq('booking_id', bookingId),
    supabase
      .from('job_quotes')
      .select('id, kind, status, title, total_pence, mechanic_payout_pence, sent_at')
      .eq('booking_id', bookingId)
      .order('sent_at', { ascending: false }),
    supabase
      .from('booking_faults')
      .select('id, description, severity, quote_id, created_at')
      .eq('booking_id', bookingId)
      .order('created_at', { ascending: true }),
    // One of each kind at most (CRM 0097): the dispute and the warranty claim.
    supabase.from('disputes').select('id, kind').eq('booking_id', bookingId),
    // Its own read, so a database without CRM migration 0094 yet just reads null.
    supabase.from('bookings').select('payment_hold_status').eq('id', bookingId).maybeSingle(),
  ]);

  if (booking.error) {
    return { ok: false, error: "Couldn't load this job. Pull down to try again." };
  }
  // No row under RLS: it was never theirs, or it has been reassigned.
  if (!booking.data) {
    return { ok: false, missing: true, error: 'This job is no longer assigned to you.' };
  }

  return {
    ok: true,
    job: {
      booking: booking.data,
      paymentHoldStatus: (hold.error ? null : (hold.data?.payment_hold_status ?? null)) as JobRecord['paymentHoldStatus'],
      photos: (media.data ?? []).map((row) => ({
        id: row.id,
        url: supabase.storage.from(MEDIA_BUCKET).getPublicUrl(row.storage_path).data.publicUrl,
      })),
      parts: (parts.data ?? []).map((row) => ({
        id: row.id,
        part_name: row.part_name,
        quantity: row.quantity,
        total_pence: row.total_pence,
        sourcing: row.sourcing,
        status: row.status,
        supplier_part_number: row.supplier_part_number ?? null,
        fitOptions: readFitOptions(row.fit_options),
      })),
      quotes: quotes.data ?? [],
      faults: faults.data ?? [],
      disputeId: (dispute.data ?? []).find((d) => d.kind !== 'warranty')?.id ?? null,
      warrantyClaimId: (dispute.data ?? []).find((d) => d.kind === 'warranty')?.id ?? null,
    },
  };
}

export type ChecklistKind = 'service' | 'inspection';

export interface ChecklistItem {
  id: string;
  label: string;
  result: string | null;
  comment: string | null;
}

export interface ChecklistProgress {
  answered: number;
  total: number;
  advisories: number;
  fails: number;
}

export interface Checklist {
  key: string;
  name: string;
  kind: ChecklistKind;
  tier: string | null;
  /** The answers this kind takes, in display order. */
  answers: string[];
  sections: { name: string; items: ChecklistItem[] }[];
  progress: ChecklistProgress;
}

/** What only the CRM can work out: coordinates, the money, the checklists. */
export interface JobExtras {
  destination: { lat: number; lng: number } | null;
  distanceMiles: number | null;
  money: {
    customerPaysPence: number;
    /** What Complete captures — the total less credit and discount. */
    chargePence: number;
    bmtPartsPence: number;
    platformFeePence: number;
    commissionRate: number;
    /** The full price before discount and credit (CRM 2026-12-02; absent on an older CRM). */
    totalPence?: number;
    discountPence?: number;
    creditPence?: number;
    /** Their share before Stripe's card fee. */
    sharePence?: number;
    /** Stripe's real card fee, which comes off their side. 0 until the card is charged (no estimate). */
    cardFeePence?: number;
    /** True until the card is charged (the name predates dropping the estimate). */
    cardFeeEstimated?: boolean;
    /** What reaches their bank: after the platform fee, BMT-sourced parts and, once charged, Stripe's card fee. */
    payoutPence: number;
  };
  checklists: Checklist[];
  /** Why Complete would be refused right now, in the CRM's words; null when it would go through. */
  completeBlocker: string | null;
  cancelReasons: string[];
}

export type JobFailure = { ok: false; error: string };

function failure(response: Extract<ApiResult<unknown>, { ok: false }>): JobFailure {
  return {
    ok: false,
    error: response.status === 429 ? rateLimitMessage(response.retryAfter) : response.error,
  };
}

const path = (bookingId: string, rest: string) =>
  `/mechanic/bookings/${encodeURIComponent(bookingId)}/${rest}`;

export async function fetchJobExtras(
  bookingId: string,
): Promise<{ ok: true; extras: JobExtras } | JobFailure> {
  const response = await api.get<JobExtras>(path(bookingId, 'job'));
  return response.ok ? { ok: true, extras: response.data } : failure(response);
}

async function act<T = object>(
  url: string,
  body?: unknown,
): Promise<({ ok: true } & T) | JobFailure> {
  const response = await api.post<T>(url, body);
  return response.ok ? { ok: true, ...response.data } : failure(response);
}

/** `confirmed → en_route`. The customer is emailed, texted and pushed. */
export const startJourney = (bookingId: string) => act(path(bookingId, 'start-journey'));

/** `en_route → in_progress`. */
export const beginWork = (bookingId: string) => act(path(bookingId, 'begin-work'));

/**
 * `in_progress → completed`, capturing the customer's pre-authorised payment.
 * A failed capture leaves the job in progress, and the call is safe to retry.
 */
export const completeJob = (bookingId: string) =>
  act<{ chargedPence: number; payoutPence: number }>(path(bookingId, 'complete'));

export const setMileage = (bookingId: string, mileage: number) =>
  act(path(bookingId, 'mileage'), { mileage });

/** Hands the job back for re-dispatch. Only a `confirmed` job can be cancelled. */
export const cancelJob = (bookingId: string, reason: string, detail?: string) =>
  act(path(bookingId, 'cancel'), { reason, ...(detail?.trim() ? { detail: detail.trim() } : {}) });

/**
 * The booking keeps its slot until the customer answers. Sent while the
 * customer's own request is waiting, it replaces that request.
 */
export const proposeReschedule = (bookingId: string, newIso: string, note: string) =>
  act(path(bookingId, 'reschedule'), { newIso, note });

/**
 * Who asked for the new time. A proposal from before the column existed has
 * no `reschedule_proposed_by`, and was always the mechanic's.
 */
export function rescheduleRequestedBy(
  booking: Pick<JobBooking, 'reschedule_status' | 'reschedule_proposed_by'>,
): 'customer' | 'mechanic' | null {
  if (booking.reschedule_status !== 'proposed') return null;
  return booking.reschedule_proposed_by === 'customer' ? 'customer' : 'mechanic';
}

/**
 * Accepts the customer's request for a new time: the job moves to the time
 * (and window) they asked for. To say no, suggest another time instead.
 */
export const acceptRescheduleRequest = (bookingId: string) =>
  act(path(bookingId, 'reschedule-request'), { decision: 'accept' });

export const saveChecklistAnswer = (
  bookingId: string,
  input: { itemId: string; result?: string; comment?: string | null },
) =>
  act<{ progress: ChecklistProgress; completeBlocker: string | null }>(
    path(bookingId, 'checklist'),
    input,
  );

/** A part's journey: ordered, delivered, then used on the car. */
export type PartStatus = 'ordered' | 'delivered' | 'used';

export const setPartStatus = (partId: string, status: PartStatus) =>
  act(`/mechanic/booking-parts/${encodeURIComponent(partId)}/status`, { status });

export const addFault = (
  bookingId: string,
  input: { description: string; severity: 'advisory' | 'urgent' },
) => act<{ id: string }>(path(bookingId, 'faults'), input);

/** Refused while the fault has a quote against it — withdraw the quote first. */
export const removeFault = (faultId: string) =>
  act(`/mechanic/faults/${encodeURIComponent(faultId)}/remove`);

/** One photo per call, as multipart — the bucket takes no direct writes. */
export async function uploadPhoto(
  bookingId: string,
  file: { uri: string; mimeType?: string | null; fileName?: string | null },
): Promise<({ ok: true } & JobPhoto) | JobFailure> {
  const form = new FormData();
  // React Native's FormData takes a file as this object, not a Blob.
  form.append('file', {
    uri: file.uri,
    type: file.mimeType ?? 'image/jpeg',
    name: file.fileName ?? 'photo.jpg',
  } as unknown as Blob);

  const response = await api.upload<JobPhoto>(path(bookingId, 'photos'), form);
  return response.ok ? { ok: true, ...response.data } : failure(response);
}

export const removePhoto = (mediaId: string) =>
  act(`/mechanic/photos/${encodeURIComponent(mediaId)}/remove`);

export interface QuoteLineInput {
  kind: 'labour' | 'part' | 'other';
  description: string;
  /** Labour only. The rate is the platform's, never the mechanic's. */
  hours?: number;
  /** Parts and other. */
  quantity?: number;
  unitPence?: number;
  /** The fault this line answers, so the fault shows as quoted. */
  faultId?: string;
}

export interface QuotePreview {
  lines: { linePence: number }[];
  totalPence: number;
  platformFeePence: number;
  mechanicPayoutPence: number;
  hourlyRatePence: number;
}

/** Prices a draft without saving it — the CRM owns the pricing rules. */
export async function previewQuote(
  bookingId: string,
  lines: QuoteLineInput[],
): Promise<{ ok: true; preview: QuotePreview } | JobFailure> {
  const response = await api.post<QuotePreview>(path(bookingId, 'quotes/preview'), { lines });
  return response.ok ? { ok: true, preview: response.data } : failure(response);
}

export const sendQuote = (
  bookingId: string,
  input: { kind: 'now' | 'follow_on'; title?: string; note?: string; lines: QuoteLineInput[] },
) => act<{ id: string }>(path(bookingId, 'quotes'), input);

/**
 * What was trimmed off a job by an approved revision, as a ready-made return
 * visit quote. `lines` is empty unless the job is completed and a revision was
 * approved on it — the same condition as the website's button.
 */
export async function fetchFollowOnDraft(
  bookingId: string,
): Promise<{ ok: true; draft: { title: string; note: string | null; lines: QuoteLineInput[] } } | JobFailure> {
  const response = await api.get<{ title: string; note: string | null; lines: QuoteLineInput[] }>(
    path(bookingId, 'follow-on-draft'),
  );
  return response.ok
    ? { ok: true, draft: { ...response.data, lines: response.data.lines ?? [] } }
    : failure(response);
}

export const withdrawQuote = (quoteId: string) =>
  act(`/mechanic/quotes/${encodeURIComponent(quoteId)}/withdraw`);

/** A repair on the job, as the revision panel lists it. `id` is what a revision's `repairIds` takes. */
export interface RevisionRepair {
  id: string;
  description: string;
  linePence: number;
}

export interface RevisionPartView {
  /** `booking_parts.id` for a part already on the job. */
  id: string;
  name: string;
  quantity: number;
  unitPence: number;
  linePence: number;
  sourcing: 'self' | 'bmt';
}

export interface RevisionSummary {
  id: string;
  status: 'sent' | 'approved' | 'declined' | 'withdrawn' | 'expired';
  statusLabel: string;
  reason: string;
  note: string | null;
  /** One line, ready to print — "Removed Front discs · added Rear pads". */
  summary: string;
  differencePence: number;
  sentAt: string | null;
  expiresAt: string | null;
  respondedAt: string | null;
}

export interface OnSiteOption {
  kind: 'diagnostic' | 'cancellation' | 'none';
  label: string;
  hint: string;
  pence: number;
}

export interface RevisionState {
  current: {
    repairs: RevisionRepair[];
    parts: RevisionPartView[];
    totalPence: number;
    mechanicPayoutPence: number;
  };
  revisions: RevisionSummary[];
  canRevise: boolean;
  /** Why a revision cannot be sent right now, in the CRM's words. */
  reviseBlocker: string | null;
  /** Present only once the customer has declined a revision. */
  onSiteOptions?: OnSiteOption[] | null;
}

/** A part as a revision sends it: one already on the job (by id), or a new one, typed. */
export interface RevisionPartInput {
  id?: string | null;
  name?: string | null;
  quantity?: number | null;
  unitPence?: number | null;
}

export interface RevisionDraft {
  repairIds: string[];
  parts: RevisionPartInput[];
}

export interface RevisionPreview {
  before: { totalPence: number; mechanicPayoutPence: number; serviceDurationHours: number };
  after: { totalPence: number; mechanicPayoutPence: number; serviceDurationHours: number };
  diff: {
    differencePence: number;
    /** From the sign of the price difference. */
    direction: 'more' | 'less' | 'same';
    durationChange: number;
    lines: Record<'added' | 'removed' | 'kept', { description: string; linePence: number }[]>;
    parts: Record<'added' | 'removed' | 'kept', { name: string; quantity: number; linePence: number }[]>;
  };
}

export interface CatalogueHit {
  id: string;
  description: string;
  billedHours: number | null;
  pricePence: number | null;
  bundleName?: string;
  optionLabel?: string | null;
  fixedPrice?: boolean;
}

export async function fetchRevisionState(
  bookingId: string,
): Promise<{ ok: true; state: RevisionState } | JobFailure> {
  const response = await api.get<RevisionState>(path(bookingId, 'revision'));
  return response.ok ? { ok: true, state: response.data } : failure(response);
}

/** Anything bookable for this job's car. The CRM wants at least three characters. */
export async function searchCatalogue(
  bookingId: string,
  query: string,
): Promise<{ ok: true; hits: CatalogueHit[]; truncated: boolean } | JobFailure> {
  const response = await api.get<{ hits: CatalogueHit[]; truncated: boolean }>(
    path(bookingId, `catalogue?query=${encodeURIComponent(query)}`),
  );
  return response.ok ? { ok: true, ...response.data } : failure(response);
}

/** Prices a changed job without sending it. A draft the CRM cannot price yet is an ordinary refusal. */
export async function previewRevision(
  bookingId: string,
  draft: RevisionDraft,
): Promise<{ ok: true; preview: RevisionPreview } | JobFailure> {
  const response = await api.post<RevisionPreview>(path(bookingId, 'revision/preview'), draft);
  return response.ok ? { ok: true, preview: response.data } : failure(response);
}

/** The customer reads `reason` before approving; they have 24 hours. */
export const sendRevision = (
  bookingId: string,
  input: RevisionDraft & { reason: string; note?: string },
) => act<{ id: string }>(path(bookingId, 'revision'), input);

export const withdrawRevision = (revisionId: string) =>
  act(`/mechanic/revisions/${encodeURIComponent(revisionId)}/withdraw`);

/** Only once the customer has declined a revision. Ends the job, charging the fee chosen — or nothing. */
export const endJobOnSite = (
  bookingId: string,
  input: { charge: OnSiteOption['kind']; note?: string },
) =>
  act<{ status: string; chargedPence: number; payoutPence: number }>(
    path(bookingId, 'end-on-site'),
    input,
  );

/** Running late: propose new times for several jobs at once. Each succeeds or fails by itself. */
export async function proposeReschedules(
  items: { bookingId: string; newIso: string }[],
  note: string,
): Promise<
  { ok: true; proposed: number; failed: { bookingId: string; error: string }[] } | JobFailure
> {
  const response = await api.post<{
    proposed: number;
    failed: { bookingId: string; error: string }[];
  }>('/mechanic/reschedules', { items, note });
  return response.ok
    ? { ok: true, proposed: response.data.proposed, failed: response.data.failed ?? [] }
    : failure(response);
}

/** "BMT-00042" */
export function jobReference(jobNumber: number | null) {
  return jobNumber == null ? 'Job' : `BMT-${String(Math.trunc(jobNumber)).padStart(5, '0')}`;
}

export function jobAddress(booking: Pick<JobBooking, 'address_line_1' | 'address_line_2' | 'postcode'>) {
  return [booking.address_line_1, booking.address_line_2, booking.postcode]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(', ');
}

/**
 * The CRM stores the customer's number on the booking and RLS does not hide
 * it, so the app holds the line the web page does: it is for the journey and
 * the job, not for before or after.
 */
export function phoneRevealed(status: string) {
  return status === 'en_route' || status === 'in_progress';
}

export function initials(name: string | null) {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1]![0] : '')).toUpperCase() || '?';
}
