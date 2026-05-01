// Lightweight telemetry: anonymous_id + session_id + page-view capture
import { supabase } from '@/integrations/supabase/client';

const ANON_KEY = 'lov_anon_id';
const SESSION_KEY = 'lov_session_id';
const SESSION_TS_KEY = 'lov_session_ts';
const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 min

const uid = () =>
  (typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36));

export const getAnonymousId = () => {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem(ANON_KEY);
  if (!id) {
    id = uid();
    localStorage.setItem(ANON_KEY, id);
  }
  return id;
};

export const getSessionId = () => {
  if (typeof window === 'undefined') return '';
  const now = Date.now();
  const ts = Number(sessionStorage.getItem(SESSION_TS_KEY) || '0');
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id || now - ts > SESSION_TIMEOUT_MS) {
    id = uid();
    sessionStorage.setItem(SESSION_KEY, id);
  }
  sessionStorage.setItem(SESSION_TS_KEY, String(now));
  return id;
};

const parseUTM = (search: string) => {
  const p = new URLSearchParams(search);
  return {
    utm_source: p.get('utm_source') ?? undefined,
    utm_medium: p.get('utm_medium') ?? undefined,
    utm_campaign: p.get('utm_campaign') ?? undefined,
  };
};

const inAdmin = (path: string) => path.startsWith('/admin');

export const trackPageView = async (path: string) => {
  if (typeof window === 'undefined' || inAdmin(path)) return;
  try {
    const utm = parseUTM(window.location.search);
    await supabase.from('crm_pageviews').insert({
      anonymous_id: getAnonymousId(),
      session_id: getSessionId(),
      path,
      referrer: document.referrer || null,
      user_agent: navigator.userAgent,
      ...utm,
    });
  } catch {
    /* swallow telemetry errors */
  }
};

export const trackActivity = async (
  activity_type: string,
  opts: { workspace?: string; title?: string; metadata?: Record<string, unknown>; contact_id?: string } = {}
) => {
  try {
    await supabase.from('crm_activity').insert({
      anonymous_id: getAnonymousId(),
      activity_type,
      workspace: opts.workspace ?? null,
      title: opts.title ?? null,
      metadata: (opts.metadata ?? {}) as never,
      contact_id: opts.contact_id ?? null,
    });
  } catch {
    /* swallow */
  }
};
