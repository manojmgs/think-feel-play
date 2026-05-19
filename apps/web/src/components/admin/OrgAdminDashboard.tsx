/**
 * OrgAdminDashboard — Sprint 7
 *
 * Displays all schools in the organisation with aggregated metrics.
 * NEVER shows raw child data — admin-only analytics view.
 * Cross-org data is blocked at the API level (403).
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  Building2, Users, GraduationCap, BarChart2,
  ChevronRight, AlertCircle, RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ApiClient } from '@/services/api/ApiClient';

interface OrgSummary {
  id: number;
  name: string;
  schoolCount: number;
  totalTeachers: number;
  totalStudents: number;
  thresholdAlertSent: boolean;
  schools: Array<{ id: number; name: string }>;
}

interface SchoolRow {
  id: number;
  name: string;
  teacherCount: number;
  studentCount: number;
  avgQualityRank: number;
  activeSkills: string[];
  staffParentBenefitEnabled: boolean;
}

function rankColour(avg: number): string {
  if (avg >= 2.5) return 'bg-green-100 text-green-800 border-green-200';
  if (avg >= 1.5) return 'bg-amber-100 text-amber-800 border-amber-200';
  return 'bg-rose-100 text-rose-800 border-rose-200';
}

const SKILL_LABELS: Record<string, string> = {
  'think-feel': 'Emotional IQ',
  'logic-detectives': 'Logic',
  'language-games': 'Language',
  'clock-master': 'Time',
  'creative-lab': 'Creativity',
  'focus-arena': 'Focus',
};

// ── Sub-components ─────────────────────────────────────────────────────────────

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: number }> = ({ icon, label, value }) => (
  <Card>
    <CardContent className="py-3 flex items-center gap-3">
      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
        {icon}
      </div>
      <div>
        <p className="text-xl font-bold leading-none">{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
      </div>
    </CardContent>
  </Card>
);

const SchoolCard: React.FC<{ school: SchoolRow; onClick: () => void }> = ({ school, onClick }) => (
  <Card
    className="hover:shadow-md transition-shadow cursor-pointer"
    onClick={onClick}
  >
    <CardContent className="pt-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-sm">{school.name}</p>
          <p className="text-xs text-muted-foreground">
            {school.teacherCount} teacher{school.teacherCount !== 1 ? 's' : ''} ·{' '}
            {school.studentCount} student{school.studentCount !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {school.avgQualityRank > 0 && (
            <Badge variant="outline" className={`text-xs ${rankColour(school.avgQualityRank)}`}>
              avg {school.avgQualityRank.toFixed(1)}
            </Badge>
          )}
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>

      {school.activeSkills.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {school.activeSkills.slice(0, 4).map((s) => (
            <span key={s} className="text-[10px] bg-muted rounded px-1.5 py-0.5">
              {SKILL_LABELS[s] ?? s}
            </span>
          ))}
        </div>
      )}

      {school.staffParentBenefitEnabled && (
        <p className="text-[10px] text-emerald-700 mt-1.5">✓ Staff parent benefit active</p>
      )}
    </CardContent>
  </Card>
);

// ── Drill-in: one school detail ────────────────────────────────────────────────

interface SchoolDetail {
  id: number;
  name: string;
  inviteCode: string;
  staffParentBenefitEnabled: boolean;
  classes: Array<{
    teacherId: number;
    teacherName: string;
    teacherEmail: string | null;
    studentCount: number;
    parentBenefitGranted: boolean;
  }>;
}

const SchoolDetailView: React.FC<{ schoolId: number; onBack: () => void }> = ({ schoolId, onBack }) => {
  const [detail, setDetail] = useState<SchoolDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ApiClient.orgs.getSchoolDetail(schoolId).then((res) => {
      if (res.data) {
        const data = res.data as Partial<SchoolDetail>;
        setDetail({
          id: Number(data.id ?? schoolId),
          name: data.name ?? 'School',
          inviteCode: data.inviteCode ?? 'Pending',
          staffParentBenefitEnabled: Boolean(data.staffParentBenefitEnabled),
          classes: Array.isArray(data.classes) ? data.classes : [],
        });
      }
      setLoading(false);
    });
  }, [schoolId]);

  if (loading) return <div className="py-8 text-center text-muted-foreground text-sm">Loading school details…</div>;
  if (!detail) return <div className="py-8 text-center text-destructive text-sm">Failed to load school details.</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack}>← Back</Button>
        <h2 className="font-semibold text-lg">{detail.name}</h2>
      </div>

      <p className="text-xs text-muted-foreground">
        Invite code: <code className="bg-muted px-1 py-0.5 rounded">{detail.inviteCode}</code>
        {detail.staffParentBenefitEnabled && ' · Staff parent benefit enabled'}
      </p>

      <div className="space-y-2">
        {detail.classes.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">No teachers in this school yet.</p>
        ) : (
          detail.classes.map((cls) => (
            <Card key={cls.teacherId}>
              <CardContent className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-sm">{cls.teacherName}</p>
                  {cls.teacherEmail && <p className="text-xs text-muted-foreground">{cls.teacherEmail}</p>}
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  <p>{cls.studentCount} student{cls.studentCount !== 1 ? 's' : ''}</p>
                  {cls.parentBenefitGranted && <p className="text-emerald-600">Parent benefit ✓</p>}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

// ── Main dashboard ─────────────────────────────────────────────────────────────

export const OrgAdminDashboard: React.FC = () => {
  const [orgSummary, setOrgSummary] = useState<OrgSummary | null>(null);
  const [schools, setSchools] = useState<SchoolRow[]>([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [summaryRes, schoolsRes] = await Promise.all([
        ApiClient.orgs.getMyOrg(),
        ApiClient.orgs.getMyOrgSchools(),
      ]);

      if (summaryRes.error || schoolsRes.error) {
        setError(summaryRes.error ?? schoolsRes.error ?? 'Failed to load organisation data.');
        return;
      }

      setOrgSummary(summaryRes.data!);
      const schoolRows = ((schoolsRes.data?.schools as unknown[]) ?? []).map((row) => {
        const school = row as Record<string, unknown>;
        return {
          id: Number(school.id),
          name: String(school.name ?? ''),
          teacherCount: Number(school.teacher_count ?? school.teacherCount ?? 0),
          studentCount: Number(school.student_count ?? school.studentCount ?? 0),
          avgQualityRank: Number(school.avgQualityRank ?? 0),
          activeSkills: Array.isArray(school.activeSkills) ? school.activeSkills as string[] : [],
          staffParentBenefitEnabled: Boolean(school.staff_parent_benefit_enabled ?? school.staffParentBenefitEnabled ?? false),
        } satisfies SchoolRow;
      });
      setSchools(schoolRows);
    } catch {
      setError('Failed to load organisation data. Check your connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <RefreshCw className="w-5 h-5 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground text-sm">Loading organisation…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 py-12">
        <AlertCircle className="w-8 h-8 text-destructive" />
        <p className="text-sm text-destructive">{error}</p>
        <Button variant="outline" size="sm" onClick={loadData}>Retry</Button>
      </div>
    );
  }

  if (selectedSchoolId !== null) {
    return (
      <SchoolDetailView
        schoolId={selectedSchoolId}
        onBack={() => setSelectedSchoolId(null)}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Building2 className="w-6 h-6 text-primary" />
          <div>
            <h1 className="text-xl font-bold leading-tight">{orgSummary?.name}</h1>
            <p className="text-xs text-muted-foreground">Organisation overview</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={loadData}>
          <RefreshCw className="w-4 h-4 mr-1" /> Refresh
        </Button>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <StatCard icon={<Building2 className="w-4 h-4" />} label="Schools" value={orgSummary?.schoolCount ?? 0} />
        <StatCard icon={<GraduationCap className="w-4 h-4" />} label="Teachers" value={orgSummary?.totalTeachers ?? 0} />
        <StatCard icon={<Users className="w-4 h-4" />} label="Students" value={orgSummary?.totalStudents ?? 0} />
      </div>

      {/* Threshold alert banner */}
      {orgSummary?.thresholdAlertSent && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="py-3 flex items-center gap-2 text-amber-800 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Your organisation has reached growth thresholds. Our team will be in touch about enterprise options.</span>
          </CardContent>
        </Card>
      )}

      {/* Schools list */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-2">
          <BarChart2 className="w-4 h-4" /> Schools
        </h2>

        {schools.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">
            No schools in your organisation yet. Schools can be linked from the Schools admin panel.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {schools.map((school) => (
              <SchoolCard
                key={school.id}
                school={school}
                onClick={() => setSelectedSchoolId(school.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrgAdminDashboard;

