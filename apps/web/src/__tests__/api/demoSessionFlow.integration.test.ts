import { beforeEach, describe, expect, it } from 'vitest';

type DemoAnalyticsRecord = {
  id: string;
  session_token: string;
  child_nickname: string;
  age_band: string;
  cross_device_consent: boolean;
  marketing_consent: boolean;
  country_code: string | null;
  device_type: string;
  language: string;
  demo_type: string;
  questions_answered: number;
  skills_explored: string[];
  reached_insight: boolean;
  reached_conversion: boolean;
  converted: boolean;
  duration_seconds: number;
  created_at: string;
  updated_at: string;
};

type DemoSessionRecord = {
  id: string;
  analytics_id: string | null;
  email: string;
  session_token: string;
  child_nickname: string;
  age_band: string;
  answers: unknown[];
  questions_answered: number;
  insight_generated: string | null;
  cross_device_consent: boolean;
  marketing_consent: boolean;
  country_code: string | null;
  device_type: string;
  language: string;
  demo_type: string;
  expires_at: string;
  migrated_to_profile_id: string | null;
  migrated_at: string | null;
  created_at: string;
  updated_at: string;
};

const analytics: DemoAnalyticsRecord[] = [];
const sessions: DemoSessionRecord[] = [];

  function nextId(prefix: string): string {
    return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function cloneRecord<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T;
  }

  class FakeQueryBuilder {
    private readonly tableName: 'demo_analytics' | 'demo_sessions';
    private action: 'select' | 'insert' | 'upsert' | 'update' | null = null;
    private payload: Record<string, unknown> | null = null;
    private filters: Array<(row: Record<string, unknown>) => boolean> = [];

    constructor(tableName: 'demo_analytics' | 'demo_sessions') {
      this.tableName = tableName;
    }

    select(_columns: string): this {
      if (this.action === null) {
        this.action = 'select';
      }
      return this;
    }

    insert(payload: Record<string, unknown>): this {
      this.action = 'insert';
      this.payload = payload;
      return this;
    }

    upsert(payload: Record<string, unknown>, _options: { onConflict: string }): this {
      this.action = 'upsert';
      this.payload = payload;
      return this;
    }

    update(payload: Record<string, unknown>): this {
      this.action = 'update';
      this.payload = payload;
      return this;
    }

    eq(field: string, value: unknown): this {
      this.filters.push((row) => row[field] === value);
      return this;
    }

    gt(field: string, value: unknown): this {
      this.filters.push((row) => String(row[field] ?? '') > String(value ?? ''));
      return this;
    }

    is(field: string, value: unknown): this {
      this.filters.push((row) => (row[field] ?? null) === value);
      return this;
    }

    async single(): Promise<{ data: Record<string, unknown> | null; error: { message: string } | null }> {
      return this.resolve(true);
    }

    async maybeSingle(): Promise<{ data: Record<string, unknown> | null; error: { message: string } | null }> {
      return this.resolve(false);
    }

    then<TResult1 = { data: Record<string, unknown> | null; error: { message: string } | null }, TResult2 = never>(
      onfulfilled?: ((value: { data: Record<string, unknown> | null; error: { message: string } | null }) => TResult1 | PromiseLike<TResult1>) | null,
      _onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      return this.resolve(false).then(onfulfilled ?? ((value) => value as TResult1));
    }

    private resolve(strictSingle: boolean): Promise<{ data: Record<string, unknown> | null; error: { message: string } | null }> {
      const table = this.tableName === 'demo_analytics' ? analytics : sessions;
      if (this.action === 'insert') {
        const now = new Date().toISOString();
        const row = this.tableName === 'demo_analytics'
          ? {
              id: nextId('analytics'),
              questions_answered: 0,
              skills_explored: [],
              reached_insight: false,
              reached_conversion: false,
              converted: false,
              duration_seconds: 0,
              created_at: now,
              updated_at: now,
              ...this.payload,
            } satisfies DemoAnalyticsRecord
          : {
              id: nextId('session'),
              analytics_id: null,
              answers: [],
              questions_answered: 0,
              insight_generated: null,
              migrated_to_profile_id: null,
              migrated_at: null,
              created_at: now,
              updated_at: now,
              ...this.payload,
            } satisfies DemoSessionRecord;
        table.push(row);
        return Promise.resolve({ data: cloneRecord(row), error: null });
      }

      if (this.action === 'upsert') {
        const existing = sessions.find((row) => row.email === this.payload?.email);
        if (existing) {
          Object.assign(existing, this.payload, { updated_at: new Date().toISOString() });
          return Promise.resolve({ data: cloneRecord(existing), error: null });
        }
        const now = new Date().toISOString();
        const row = {
          id: nextId('session'),
          analytics_id: null,
          answers: [],
          questions_answered: 0,
          insight_generated: null,
          migrated_to_profile_id: null,
          migrated_at: null,
          created_at: now,
          updated_at: now,
          ...this.payload,
        } satisfies DemoSessionRecord;
        sessions.push(row);
        return Promise.resolve({ data: cloneRecord(row), error: null });
      }

      const filtered = table.filter((row) => this.filters.every((predicate) => predicate(row as unknown as Record<string, unknown>)));
      if (this.action === 'update') {
        filtered.forEach((row) => Object.assign(row, this.payload));
        const updated = filtered[0] ?? null;
        return Promise.resolve({ data: updated ? cloneRecord(updated) : null, error: null });
      }

      if (strictSingle && filtered.length === 0) {
        return Promise.resolve({ data: null, error: { message: 'No rows found' } });
      }
      if (strictSingle && filtered.length > 1) {
        return Promise.resolve({ data: null, error: { message: 'Multiple rows found' } });
      }
      return Promise.resolve({ data: filtered[0] ? cloneRecord(filtered[0]) : null, error: null });
    }
  }

function createFakeSupabase() {
  return {
    from: (tableName: 'demo_analytics' | 'demo_sessions') => new FakeQueryBuilder(tableName),
  };
}

import {
  convertDemoSession,
  lookupDemoSession,
  parseDemoAnalyticsEvent,
  parseDemoSessionConvert,
  parseDemoSessionLookup,
  parseDemoSessionStart,
  parseDemoSessionUpdate,
  startDemoSession,
  trackDemoAnalyticsEvent,
  updateDemoSession,
} from '@server-api/_lib/demo';

describe('demo session serverless flow', () => {
  beforeEach(() => {
    analytics.length = 0;
    sessions.length = 0;
  });

  it('supports start → lookup → update → analytics event → convert', async () => {
    const sessionToken = 'session-token-123456';
    const supabase = createFakeSupabase();

    const started = await startDemoSession(
      supabase as never,
      parseDemoSessionStart({
        sessionToken,
        childNickname: 'Maya',
        ageBand: '8-10',
        email: 'parent@example.com',
        crossDeviceConsent: true,
        marketingConsent: false,
        countryCode: 'IN',
        deviceType: 'tablet',
        language: 'en',
        demoType: 'kid',
      }),
    );

    expect(started.analyticsId).toContain('analytics-');
    expect(started.sessionId).toContain('session-');
    expect(analytics).toHaveLength(1);
    expect(sessions).toHaveLength(1);

    await expect(lookupDemoSession(supabase as never, parseDemoSessionLookup({ email: 'parent@example.com' }))).resolves.toEqual(expect.objectContaining({
      found: true,
      childNickname: 'Maya',
      questionsAnswered: 0,
      ageBand: '8-10',
    }));

    await expect(updateDemoSession(
      supabase as never,
      parseDemoSessionUpdate({
        sessionId: started.sessionId,
        analyticsId: started.analyticsId,
        answer: {
          questionId: 'logic-detectives:q1',
          choiceId: 'c2',
          helpfulness: 4,
        },
        milestone: {
          insight: 'Connector',
          conversionShown: true,
        },
      }),
    )).resolves.toEqual({ updated: true });
    expect(sessions[0]?.questions_answered).toBe(1);
    expect(sessions[0]?.insight_generated).toBe('Connector');
    expect(analytics[0]?.questions_answered).toBe(1);
    expect(analytics[0]?.reached_insight).toBe(true);
    expect(analytics[0]?.reached_conversion).toBe(true);
    expect(analytics[0]?.skills_explored).toEqual(['logic-detectives']);

    await expect(trackDemoAnalyticsEvent(
      supabase as never,
      parseDemoAnalyticsEvent({
        sessionToken,
        eventType: 'heartbeat',
        durationSeconds: 90,
        skillKey: 'eq',
      }),
    )).resolves.toEqual({ updated: true });
    expect(analytics[0]?.duration_seconds).toBe(90);
    expect(analytics[0]?.skills_explored).toEqual(['logic-detectives', 'eq']);

    await expect(convertDemoSession(
      supabase as never,
      parseDemoSessionConvert({
        sessionId: started.sessionId,
        realProfileId: '550e8400-e29b-41d4-a716-446655440000',
      }),
    )).resolves.toEqual({ success: true });
    expect(sessions[0]?.migrated_at).toBeTruthy();
    expect(sessions[0]?.migrated_to_profile_id).toBe('550e8400-e29b-41d4-a716-446655440000');
    expect(analytics[0]?.converted).toBe(true);

    await expect(lookupDemoSession(supabase as never, parseDemoSessionLookup({ email: 'parent@example.com' }))).resolves.toEqual({ found: false });
  });
});

