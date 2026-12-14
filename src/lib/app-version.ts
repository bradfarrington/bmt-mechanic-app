import Constants from 'expo-constants';
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';

import { api } from '@/lib/api';

/**
 * Minimum-version gate. On launch and whenever the app comes back to the
 * foreground, ask the CRM whether this build is still supported
 * (`GET /app-version`). The CRM decides, so the cut-off can move without a
 * new build; this side only blocks when told `update_required`.
 *
 * It fails open: no network, an error or an unknown answer leaves the app
 * working. A gate that failed closed would lock people out over a blip.
 */

const APP = 'mechanic';

/** Don't re-ask more often than this when the app is flicked in and out. */
const RECHECK_MS = 5 * 60 * 1000;

type Verdict = {
  status: 'ok' | 'update_available' | 'update_required';
  latestVersion: string | null;
  storeUrl: string | null;
};

export type UpdateRequired = { storeUrl: string | null };

async function fetchVerdict(): Promise<Verdict | null> {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return null;
  const version = Constants.expoConfig?.version;
  if (!version) return null;
  const query = new URLSearchParams({ app: APP, platform: Platform.OS, version });
  const result = await api.get<Verdict>(`/app-version?${query.toString()}`, { auth: 'none' });
  return result.ok ? result.data : null;
}

/** Non-null while this build is too old to use. */
export function useUpdateRequired(): UpdateRequired | null {
  const [required, setRequired] = useState<UpdateRequired | null>(null);
  const lastCheck = useRef(0);

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      if (Date.now() - lastCheck.current < RECHECK_MS) return;
      lastCheck.current = Date.now();
      try {
        const verdict = await fetchVerdict();
        if (cancelled || !verdict) return;
        setRequired(
          verdict.status === 'update_required' ? { storeUrl: verdict.storeUrl } : null,
        );
      } catch {
        // Fail open: keep whatever we last knew.
      }
    };

    check();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => {
      cancelled = true;
      sub.remove();
    };
  }, []);

  return required;
}
