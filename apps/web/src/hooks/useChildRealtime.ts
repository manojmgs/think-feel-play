/**
 * useChildRealtime — subscribes to real-time session_answers inserts for a child profile.
 *
 * Only active when:
 *   - childProfileId is provided
 *   - The logged-in user has subscription_status === 'active' (premium)
 *
 * Allows a parent's phone to receive live updates as their child plays on a tablet.
 * Automatically unsubscribes on unmount or when inputs change.
 */

import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/useAuth';

/** Minimal shape of a session_answers row received via Realtime. */
export interface SessionAnswer {
  id: string;
  child_profile_id: string;
  question_id?: string;
  answer?: unknown;
  quality_rank?: number;
  created_at: string;
  [key: string]: unknown;
}

/**
 * Subscribes to real-time child session updates (premium only).
 *
 * @param childProfileId - The child profile to watch. Pass null to disable.
 * @param onUpdate - Callback fired on every new session_answers INSERT.
 */
export function useChildRealtime(
  childProfileId: string | null,
  onUpdate: (answer: SessionAnswer) => void,
): void {
  const { user } = useAuth();
  const isPremium = user?.subscriptionStatus === 'active';

  useEffect(() => {
    if (!childProfileId || !isPremium) return;

    const channelName = `child-realtime-${childProfileId}`;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'session_answers',
          filter: `child_profile_id=eq.${childProfileId}`,
        },
        (payload) => {
          onUpdate(payload.new as SessionAnswer);
        },
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.debug(`[useChildRealtime] subscribed to ${channelName}`);
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [childProfileId, isPremium, onUpdate]);
}

