import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import type { Session } from '@supabase/supabase-js';

import { hrefFor } from '@/lib/links';
import { askForPushPermission, linkFromResponse, registerForPush } from '@/lib/push';

/**
 * A tapped notification opens what it is about — an offer, a thread, a job, a
 * dispute, a case, tomorrow's running order or the end-of-day recap.
 *
 * Two paths, because the listener does not fire when the tap is what launched
 * the app: `getLastNotificationResponseAsync` covers the cold start, the
 * listener covers a tap while the app is running or backgrounded. The cold
 * start one is checked once — re-running it on every remount would re-open
 * the same offer each time the navigator re-rendered.
 *
 * `(app)/_layout` redirects to the login screen if there is no session, so a
 * signed-out tap lands on sign-in rather than an empty offer.
 */
export function usePushDeepLinks() {
  const router = useRouter();
  const handledColdStart = useRef(false);

  useEffect(() => {
    const open = (response: Notifications.NotificationResponse | null | undefined) => {
      const link = linkFromResponse(response);
      if (!link) return;

      if (link.type === 'offer') {
        router.push({ pathname: '/offer/[id]', params: { id: link.offerId } });
      } else if (link.type === 'tomorrow' || link.type === 'recap') {
        router.push({ pathname: `/${link.type}`, params: link.day ? { day: link.day } : {} });
      } else {
        router.push(hrefFor(link));
      }
    };

    if (!handledColdStart.current) {
      handledColdStart.current = true;
      Notifications.getLastNotificationResponseAsync().then(open);
    }

    const subscription = Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  }, [router]);
}

/**
 * Ask for notification permission as soon as the app opens (Brad, 14 Dec 2026:
 * the in-context cards alone meant most people were never asked), and keep the
 * CRM's copy of this device's token current.
 *
 * Waits for `ready` (splash lifted) so the system prompt never sits over a
 * blank screen. Signed in: `registerForPush` asks if still undetermined, then
 * files the token. Signed out: just ask; the token is filed when they sign in
 * and this runs again. A refused prompt is never repeated: iOS allows one.
 */
export function usePushRegistration(session: Session | null, ready: boolean) {
  const userId = session?.user.id ?? null;

  useEffect(() => {
    if (!ready) return;
    if (userId) void registerForPush();
    else void askForPushPermission();
  }, [userId, ready]);
}
