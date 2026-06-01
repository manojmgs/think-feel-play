/**
 * SystemAdminPanel — Sprint 8
 *
 * Internal platform management panel for co-founders / system admins.
 * Features:
 *   - User search, suspend, reactivate
 *   - School & org management
 *   - User impersonation (with visible banner + full audit trail)
 *   - Audit log viewer
 *   - Feature flag management
 *
 * Access: role='admin' only. MFA enforced at Firebase level.
 * Every destructive action requires confirmation.
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  Shield, Search, Users, Building2, FileText,
  ToggleLeft, ToggleRight, AlertTriangle, RefreshCw,
  Eye, X, ChevronDown, ChevronUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/useAuth';
import { AuthRole } from '@/contexts/AuthCore';
import { ApiClient } from '@/services/api/ApiClient';
import { getAdminReviewOverview } from '@/services/api/adminReviewApiClient';
import { toast } from '@/hooks/use-toast';

// ── Types ──────────────────────────────────────────────────────────────────────

type AdminTab = 'users' | 'schools' | 'orgs' | 'audit-log' | 'feature-flags';

interface UserRow {
  id: string;
  authUserId: string;
  email: string | null;
  displayName: string | null;
  role: string;
  isActive: boolean;
  createdAt: string;
  subscription: { status: string; plan: string } | null;
}

interface SchoolRow {
  id: number;
  name: string;
  orgId: number | null;
  isActive: boolean;
  teacherCount: number;
  createdAt: string;
}

interface AuditEntry {
  id: number | string;
  actor_id: string;
  target_id: string | null;
  action: string;
  payload: unknown;
  ip_address: string | null;
  created_at: string;
}

interface ImpersonationState {
  active: boolean;
  banner: string;
  subjectUid: string;
}

type ReviewOverviewCounts = {
  pendingSourceCount?: number;
  pendingTranslationCount?: number;
  approvedTranslationCount?: number;
  staleTranslationCount?: number;
  currentTranslationCount?: number;
};

type ReviewOverviewEnvelope = {
  ok?: boolean;
  data?: {
    reviewDashboard?: {
      summary?: {
        counts?: ReviewOverviewCounts;
      };
    };
  };
  error?: { message?: string } | string;
};

function readString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function normalizeAdminUserRow(row: Record<string, unknown>): UserRow {
  const displayName = readString(row.display_name) ?? readString(row.displayName);
  const subscriptionStatus = readString(row.subscription_status);
  const subscriptionPlan = readString(row.subscription_plan);

  return {
    id: String(row.id ?? ''),
    authUserId: String(row.auth_user_id ?? row.id ?? ''),
    email: readString(row.email),
    displayName,
    role: String(row.active_role ?? row.role ?? 'parent'),
    isActive: row.deleted_at == null && row.isActive !== false,
    createdAt: String(row.created_at ?? row.createdAt ?? new Date().toISOString()),
    subscription: subscriptionStatus || subscriptionPlan
      ? {
          status: subscriptionStatus ?? 'free',
          plan: subscriptionPlan ?? 'free',
        }
      : null,
  };
}

function getReviewOverviewCounts(value: unknown): ReviewOverviewCounts | null {
  if (!value || typeof value !== 'object') return null;

  const envelope = value as ReviewOverviewEnvelope;
  if (envelope.ok !== true || !envelope.data || typeof envelope.data !== 'object') return null;

  const reviewDashboard = envelope.data.reviewDashboard;
  if (!reviewDashboard || typeof reviewDashboard !== 'object') return null;

  const summary = reviewDashboard.summary;
  if (!summary || typeof summary !== 'object') return null;

  const counts = summary.counts;
  if (!counts || typeof counts !== 'object') return null;

  const rawCounts = counts as Record<string, unknown>;
  return {
    pendingSourceCount: typeof rawCounts.pendingSourceCount === 'number' ? rawCounts.pendingSourceCount : undefined,
    pendingTranslationCount: typeof rawCounts.pendingTranslationCount === 'number' ? rawCounts.pendingTranslationCount : undefined,
    approvedTranslationCount: typeof rawCounts.approvedTranslationCount === 'number' ? rawCounts.approvedTranslationCount : undefined,
    staleTranslationCount: typeof rawCounts.staleTranslationCount === 'number' ? rawCounts.staleTranslationCount : undefined,
    currentTranslationCount: typeof rawCounts.currentTranslationCount === 'number' ? rawCounts.currentTranslationCount : undefined,
  };
}

// ── Impersonation Banner ───────────────────────────────────────────────────────

const ImpersonationBanner: React.FC<{ state: ImpersonationState; onEnd: () => void }> = ({ state, onEnd }) => (
  <div className="fixed top-0 inset-x-0 z-50 bg-amber-500 text-white text-sm py-2 px-4 flex items-center justify-between gap-4 shadow-md">
    <div className="flex items-center gap-2">
      <AlertTriangle className="w-4 h-4 shrink-0" />
      <span>{state.banner}</span>
    </div>
    <Button
      size="sm"
      variant="outline"
      className="border-white text-white hover:bg-amber-600 hover:text-white shrink-0"
      onClick={onEnd}
    >
      <X className="w-3 h-3 mr-1" /> End impersonation
    </Button>
  </div>
);

// ── Users Tab ──────────────────────────────────────────────────────────────────

const UsersTab: React.FC<{ onImpersonate: (state: ImpersonationState) => void }> = ({ onImpersonate }) => {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<UserRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const search = useCallback(async (q?: string) => {
    setLoading(true);
    const res = await ApiClient.admin.searchUsers({ q: q ?? query, limit: 50 });
    if (res.data) {
      setUsers(((res.data.users as unknown[]) ?? []).map((row) => normalizeAdminUserRow(row as Record<string, unknown>)));
      setTotal(res.data.total);
    }
    setLoading(false);
  }, [query]);

  useEffect(() => { search(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const suspend = async (uid: string) => {
    if (!confirm('Suspend this user? They will lose access immediately.')) return;
    const res = await ApiClient.admin.suspendUser(uid);
    if (res.data?.success) {
      toast({ title: 'User suspended' });
      search();
    }
  };

  const reactivate = async (uid: string) => {
    const res = await ApiClient.admin.reactivateUser(uid);
    if (res.data?.success) {
      toast({ title: 'User reactivated' });
      search();
    }
  };

  const impersonate = async (uid: string) => {
    if (!confirm('Start impersonation? All actions in this session will be audit-logged.')) return;
    const res = await ApiClient.admin.startImpersonation(uid);
    if (res.data) {
      onImpersonate({
        active: true,
        banner: res.data.banner,
        subjectUid: res.data.subjectUid,
      });
      toast({
        title: 'Impersonation session prepared',
        description: 'Audit logging is active. Complete the Supabase impersonation handoff endpoint to switch auth context.',
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="Search by email, name, or UID…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && search()}
          className="flex-1"
        />
        <Button onClick={() => search()} disabled={loading}>
          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">{total} user{total !== 1 ? 's' : ''} found</p>

      <div className="space-y-2">
        {users.map((u) => (
          <Card key={u.id}>
            <CardContent className="py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-sm truncate">{u.displayName ?? u.email ?? u.authUserId}</p>
                    <Badge variant="outline" className="text-[10px] shrink-0">{u.role}</Badge>
                    {!u.isActive && <Badge variant="destructive" className="text-[10px] shrink-0">Suspended</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                  {u.subscription && (
                    <p className="text-xs text-muted-foreground">Plan: {u.subscription.plan} · {u.subscription.status}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="w-7 h-7"
                    title="Toggle details"
                    onClick={() => setExpanded(expanded === u.id ? null : u.id)}
                  >
                    {expanded === u.id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </Button>
                </div>
              </div>

              {expanded === u.id && (
                <div className="mt-3 pt-3 border-t flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => impersonate(u.id)}>
                    <Eye className="w-3 h-3 mr-1" /> Impersonate
                  </Button>
                  {u.isActive ? (
                    <Button size="sm" variant="destructive" onClick={() => suspend(u.id)}>
                      Suspend
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => reactivate(u.id)}>
                      Reactivate
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

// ── Schools Tab ────────────────────────────────────────────────────────────────

const SchoolsTab: React.FC = () => {
  const [schools, setSchools] = useState<SchoolRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await ApiClient.admin.listSchools();
    if (res.data) {
      setSchools(((res.data.schools as unknown[]) ?? []).map((row) => {
        const school = row as Record<string, unknown>;
        return {
          id: Number(school.id),
          name: String(school.name ?? ''),
          orgId: school.org_id == null ? null : Number(school.org_id),
          isActive: school.is_active !== false,
          teacherCount: Number(school.teacher_count ?? school.teacherCount ?? 0),
          createdAt: String(school.created_at ?? school.createdAt ?? new Date().toISOString()),
        };
      }));
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const suspend = async (id: number) => {
    if (!confirm('Suspend this school? All teachers in this school will lose access immediately.')) return;
    const res = await ApiClient.admin.suspendSchool(id);
    if (res.data?.success) { toast({ title: 'School suspended' }); load(); }
  };

  const reactivate = async (id: number) => {
    const res = await ApiClient.admin.reactivateSchool(id);
    if (res.data?.success) { toast({ title: 'School reactivated' }); load(); }
  };

  if (loading) return <div className="py-8 text-center text-muted-foreground text-sm"><RefreshCw className="inline w-4 h-4 animate-spin mr-1" />Loading…</div>;

  return (
    <div className="space-y-2">
      {schools.map((s) => (
        <Card key={s.id}>
          <CardContent className="py-3 flex items-center justify-between gap-3">
            <div>
              <p className="font-medium text-sm">{s.name}</p>
              <p className="text-xs text-muted-foreground">
                {s.teacherCount} teacher{s.teacherCount !== 1 ? 's' : ''}
                {s.orgId ? ` · Org ${s.orgId}` : ' · Independent'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {!s.isActive && <Badge variant="destructive" className="text-[10px]">Suspended</Badge>}
              {s.isActive ? (
                <Button size="sm" variant="destructive" onClick={() => suspend(s.id)}>Suspend</Button>
              ) : (
                <Button size="sm" variant="outline" onClick={() => reactivate(s.id)}>Reactivate</Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

// ── Audit Log Tab ──────────────────────────────────────────────────────────────

const AuditLogTab: React.FC = () => {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ApiClient.admin.getAuditLog({ limit: 100 }).then((res) => {
      if (res.data) setEntries(((res.data.logs ?? res.data.entries ?? []) as AuditEntry[]));
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="py-8 text-center text-muted-foreground text-sm"><RefreshCw className="inline w-4 h-4 animate-spin mr-1" />Loading audit log…</div>;

  return (
    <div className="space-y-2">
      {entries.map((e) => (
        <Card key={e.id}>
          <CardContent className="py-2.5 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono font-semibold">{e.action}</span>
                <span className="text-muted-foreground ml-2">by {e.actor_id.slice(0, 8)}…</span>
                {e.target_id && <span className="text-muted-foreground ml-1">on {e.target_id.slice(0, 8)}…</span>}
              </div>
              <span className="text-muted-foreground shrink-0">{new Date(e.created_at).toLocaleString()}</span>
            </div>
            {e.payload && (
              <pre className="mt-1 bg-muted rounded p-1.5 text-[10px] overflow-auto max-h-24">
                {JSON.stringify(e.payload, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

// ── Feature Flags Tab ──────────────────────────────────────────────────────────

const FeatureFlagsTab: React.FC = () => {
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    ApiClient.admin.getFeatureFlags().then((res) => {
      if (res.data) setFlags(res.data.flags);
      setLoading(false);
    });
  }, []);

  const toggle = async (flag: string) => {
    setUpdating(flag);
    const newVal = !flags[flag];
    const res = await ApiClient.admin.updateFeatureFlag(flag, newVal);
    if (res.data) {
      setFlags((prev) => ({ ...prev, [flag]: res.data!.enabled }));
      toast({ title: `Feature flag "${flag}" ${newVal ? 'enabled' : 'disabled'}` });
    }
    setUpdating(null);
  };

  if (loading) return <div className="py-8 text-center text-muted-foreground text-sm"><RefreshCw className="inline w-4 h-4 animate-spin mr-1" />Loading flags…</div>;

  return (
    <div className="space-y-2">
      {Object.entries(flags).map(([flag, enabled]) => (
        <Card key={flag}>
          <CardContent className="py-3 flex items-center justify-between gap-3">
            <div>
              <p className="font-medium text-sm font-mono">{flag}</p>
              <p className="text-xs text-muted-foreground">{enabled ? 'Enabled' : 'Disabled'}</p>
            </div>
            <Button
              size="sm"
              variant={enabled ? 'default' : 'outline'}
              className="shrink-0"
              disabled={updating === flag}
              onClick={() => toggle(flag)}
            >
              {updating === flag ? (
                <RefreshCw className="w-3 h-3 animate-spin" />
              ) : enabled ? (
                <><ToggleRight className="w-3 h-3 mr-1" /> On</>
              ) : (
                <><ToggleLeft className="w-3 h-3 mr-1" /> Off</>
              )}
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

// ── Main Panel ─────────────────────────────────────────────────────────────────

const TABS: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
  { id: 'users',         label: 'Users',         icon: <Users className="w-4 h-4" /> },
  { id: 'schools',       label: 'Schools',       icon: <Building2 className="w-4 h-4" /> },
  { id: 'orgs',          label: 'Orgs',          icon: <Shield className="w-4 h-4" /> },
  { id: 'audit-log',    label: 'Audit Log',     icon: <FileText className="w-4 h-4" /> },
  { id: 'feature-flags', label: 'Feature Flags', icon: <ToggleRight className="w-4 h-4" /> },
];

export const SystemAdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [impersonation, setImpersonation] = useState<ImpersonationState | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewOverview, setReviewOverview] = useState<ReviewOverviewEnvelope | null>(null);
  const { user } = useAuth();

  const isSystemAdmin =
    user?.roles?.includes(AuthRole.SystemAdmin) ||
    user?.role === AuthRole.SystemAdmin ||
    user?.roles?.includes(AuthRole.Admin);

  useEffect(() => {
    if (!isSystemAdmin) {
      setReviewLoading(false);
      setReviewError(null);
      setReviewOverview(null);
      return;
    }

    let cancelled = false;

    const loadReviewOverview = async (): Promise<void> => {
      setReviewLoading(true);
      setReviewError(null);

      try {
        const response = await getAdminReviewOverview({ locale: 'en' });
        if (cancelled) return;

        if (response.error) {
          setReviewError(response.error);
          setReviewOverview(null);
          return;
        }

        const data = response.data as ReviewOverviewEnvelope | null;
        if (!data || data.ok !== true) {
          const message = typeof data?.error === 'string'
            ? data.error
            : data?.error?.message ?? 'Failed to load content review overview';
          setReviewError(message);
          setReviewOverview(null);
          return;
        }

        setReviewOverview(data);
      } catch (error) {
        if (!cancelled) {
          setReviewError(error instanceof Error ? error.message : 'Failed to load content review overview');
          setReviewOverview(null);
        }
      } finally {
        if (!cancelled) setReviewLoading(false);
      }
    };

    void loadReviewOverview();

    return () => {
      cancelled = true;
    };
  }, [isSystemAdmin]);

  const endImpersonation = useCallback(async () => {
    await ApiClient.admin.endImpersonation();
    setImpersonation(null);
    toast({ title: 'Impersonation ended. You are back to your SystemAdmin account.' });
    // Re-authenticate as the original admin (stored token in Firebase session)
    window.location.reload();
  }, []);

  return (
    <div className={impersonation?.active ? 'pt-12' : ''}>
      {impersonation?.active && (
        <ImpersonationBanner state={impersonation} onEnd={endImpersonation} />
      )}

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-destructive" />
          <div>
            <h1 className="text-xl font-bold leading-tight">SystemAdmin Panel</h1>
            <p className="text-xs text-muted-foreground">All actions are audit-logged · MFA required</p>
          </div>
        </div>

        {isSystemAdmin && (
          <Card className="border-dashed">
            <CardContent className="py-4 space-y-3">
              <div>
                <p className="text-sm font-semibold">Content Review Overview</p>
                <p className="text-xs text-muted-foreground">Read-only status from the committed admin review API.</p>
              </div>

              {reviewLoading && (
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin" /> Loading review overview…
                </p>
              )}

              {!reviewLoading && reviewError && (
                <p className="text-sm text-red-600">Unable to load review overview: {reviewError}</p>
              )}

              {!reviewLoading && !reviewError && reviewOverview && (
                <div className="space-y-2">
                  <p className="text-sm text-foreground">Review data loaded</p>
                  {(() => {
                    const counts = getReviewOverviewCounts(reviewOverview);
                    if (!counts) return null;

                    return (
                      <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                        {typeof counts.pendingSourceCount === 'number' && (
                          <div className="rounded-md bg-muted/50 px-2 py-1.5">
                            Pending sources: {counts.pendingSourceCount}
                          </div>
                        )}
                        {typeof counts.pendingTranslationCount === 'number' && (
                          <div className="rounded-md bg-muted/50 px-2 py-1.5">
                            Pending translations: {counts.pendingTranslationCount}
                          </div>
                        )}
                        {typeof counts.approvedTranslationCount === 'number' && (
                          <div className="rounded-md bg-muted/50 px-2 py-1.5">
                            Approved translations: {counts.approvedTranslationCount}
                          </div>
                        )}
                        {typeof counts.staleTranslationCount === 'number' && (
                          <div className="rounded-md bg-muted/50 px-2 py-1.5">
                            Stale translations: {counts.staleTranslationCount}
                          </div>
                        )}
                        {typeof counts.currentTranslationCount === 'number' && (
                          <div className="rounded-md bg-muted/50 px-2 py-1.5">
                            Current translations: {counts.currentTranslationCount}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Tab nav */}
        <div className="flex gap-1 border-b overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary text-primary font-medium'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div>
          {activeTab === 'users'         && <UsersTab onImpersonate={setImpersonation} />}
          {activeTab === 'schools'       && <SchoolsTab />}
          {activeTab === 'orgs'          && <OrgListTab />}
          {activeTab === 'audit-log'    && <AuditLogTab />}
          {activeTab === 'feature-flags' && <FeatureFlagsTab />}
        </div>
      </div>
    </div>
  );
};

// ── Orgs Tab (inline — read-only in admin panel) ───────────────────────────────

const OrgListTab: React.FC = () => {
  const [orgs, setOrgs] = useState<Array<{ id: number; name: string; isActive: boolean; schoolCount: number; thresholdAlertSent: boolean }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ApiClient.admin.listOrgs().then((res) => {
      if (res.data) {
        setOrgs(((res.data.orgs as unknown[]) ?? []).map((row) => {
          const org = row as Record<string, unknown>;
          return {
            id: Number(org.id),
            name: String(org.name ?? ''),
            isActive: org.is_active !== false,
            schoolCount: Number(org.school_count ?? org.schoolCount ?? 0),
            thresholdAlertSent: Boolean(org.threshold_alert_sent ?? org.thresholdAlertSent ?? false),
          };
        }));
      }
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="py-8 text-center text-muted-foreground text-sm"><RefreshCw className="inline w-4 h-4 animate-spin mr-1" />Loading…</div>;

  return (
    <div className="space-y-2">
      {orgs.map((o) => (
        <Card key={o.id}>
          <CardContent className="py-3 flex items-center justify-between gap-3">
            <div>
              <p className="font-medium text-sm">{o.name}</p>
              <p className="text-xs text-muted-foreground">{o.schoolCount} school{o.schoolCount !== 1 ? 's' : ''}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {o.thresholdAlertSent && (
                <Badge variant="outline" className="text-[10px] border-amber-400 text-amber-700">Threshold reached</Badge>
              )}
              {!o.isActive && <Badge variant="destructive" className="text-[10px]">Inactive</Badge>}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default SystemAdminPanel;

