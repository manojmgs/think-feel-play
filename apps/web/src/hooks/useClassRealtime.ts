/**
 * useClassRealtime — subscribes to class-scoped session answer inserts for premium live dashboards.
 */

import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/useAuth';

/** Minimal class-scoped answer payload received from realtime subscriptions. */
export interface ClassRealtimeAnswer {
  id: string;
  child_profile_id: string;
  class_id: string;
  question_id?: string;
  answer?: unknown;
  quality_rank?: number;
  created_at: string;
  [key: string]: unknown;
}

/**
 * Subscribe to realtime inserts for a classroom stream.
 * Premium gating stays inside the hook so caller code stays simple.
 */
export function useClassRealtime(
  classId: string | null,
  onUpdate: (answer: ClassRealtimeAnswer) => void,
): void {
  const { user } = useAuth();
  const isPremium = user?.subscriptionStatus === 'active';

  useEffect(() => {
    if (!classId || !isPremium) return;

    const channelName = `class-realtime-${classId}`;
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'session_answers',
          filter: `class_id=eq.${classId}`,
        },
        (payload) => {
          onUpdate(payload.new as ClassRealtimeAnswer);
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [classId, isPremium, onUpdate]);
}

