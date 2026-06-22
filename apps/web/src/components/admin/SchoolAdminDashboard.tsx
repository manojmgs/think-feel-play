/**
 * SchoolAdminDashboard — Sprint 6
 * Cross-class heatmap view for SchoolAdmins.
 * NEVER show raw scores to children — this is admin-only analytics.
 */

import React, { useEffect, useState } from 'react';
import { Users, BookOpen, BarChart2, Copy, Check, ToggleLeft, ToggleRight, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { ApiClient } from '@/services/api/ApiClient';
import { toast } from '@/hooks/use-toast';

interface ClassSummary {
  teacherId: number; teacherName: string; studentCount: number;
  avgQualityRank: number; skills: string[];
}
interface SchoolInfo {
  id: number; name: string; inviteCode: string;
  staffParentBenefitEnabled: boolean; teacherCount: number; studentCount: number;
}

function rankColour(avg: number): string {
  if (avg >= 2.5) return 'bg-green-100 text-green-800 border-green-200';
  if (avg >= 1.5) return 'bg-amber-100 text-amber-800 border-amber-200';
  return 'bg-rose-100 text-rose-800 border-rose-200';
}

const SKILL_LABELS: Record<string, string> = {
  'think-feel': 'Emotional IQ', 'logic-detectives': 'Logic',
  'language-games': 'Language', 'clock-master': 'Time',
  'creative-lab': 'Creativity', 'focus-arena': 'Focus',
};

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: number }> = ({ icon, label, value }) => (
  <Card><CardContent className="py-3 flex items-center gap-3">
    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">{icon}</div>
    <div><p className="text-xl font-bold leading-none">{value}</p><p className="text-xs text-muted-foreground mt-0.5">{label}</p></div>
  </CardContent></Card>
);

const ClassCard: React.FC<{ cls: ClassSummary }> = ({ cls }) => (
  <Card className="hover:shadow-md transition-shadow cursor-pointer">
    <CardContent className="pt-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-sm">{cls.teacherName}</p>
          <p className="text-xs text-muted-foreground">{cls.studentCount} student{cls.studentCount !== 1 ? 's' : ''}</p>
        </div>
        <Badge variant="outline" className={`text-xs shrink-0 ${rankColour(cls.avgQualityRank)}`}>
          {cls.avgQualityRank > 0 ? `avg ${cls.avgQualityRank.toFixed(1)}` : 'No data yet'}
        </Badge>
      </div>
      {cls.skills.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {cls.skills.slice(0, 4).map((s) => (
            <span key={s} className="text-[10px] bg-muted rounded px-1.5 py-0.5">{SKILL_LABELS[s] ?? s}</span>
          ))}
        </div>
      )}
    </CardContent>
  </Card>
);

interface InviteCodeCardProps {
  inviteCode: string; onCopy: () => void; onRegenerate: () => void;
  copied: boolean; regenerating: boolean;
}
const InviteCodeCard: React.FC<InviteCodeCardProps> = ({ inviteCode, onCopy, onRegenerate, copied, regenerating }) => (
  <Card>
    <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Teacher invite code</CardTitle></CardHeader>
    <CardContent className="flex items-center gap-3">
      <code className="text-xl font-mono font-bold tracking-widest bg-muted px-3 py-1 rounded">{inviteCode}</code>
      <Button variant="ghost" size="icon" onClick={onCopy} title="Copy code">
        {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
      </Button>
      <Button variant="ghost" size="icon" onClick={onRegenerate} disabled={regenerating} title="Regenerate code">
        <RefreshCw className={`w-4 h-4 ${regenerating ? 'animate-spin' : ''}`} />
      </Button>
    </CardContent>
  </Card>
);

interface ParentBenefitCardProps {
  enabled: boolean; loading: boolean; onToggle: (v: boolean) => void;
}
const ParentBenefitCard: React.FC<ParentBenefitCardProps> = ({ enabled, loading, onToggle }) => (
  <Card>
    <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Staff parent benefit</CardTitle></CardHeader>
    <CardContent>
      <div className="flex items-center gap-3">
        {enabled ? <ToggleRight className="w-5 h-5 text-green-600" /> : <ToggleLeft className="w-5 h-5 text-muted-foreground" />}
        <div className="flex-1">
          <p className="text-sm font-medium">{enabled ? 'Enabled' : 'Disabled'}</p>
          <p className="text-xs text-muted-foreground">
            {enabled ? 'All teachers have parent features (+€10/teacher/yr billed)' : 'Enable to give all teachers parent family features'}
          </p>
        </div>
        <Switch checked={enabled} onCheckedChange={onToggle} disabled={loading} />
      </div>
    </CardContent>
  </Card>
);

export function SchoolAdminDashboard() {
  const [school, setSchool] = useState<SchoolInfo | null>(null);
  const [classes, setClasses] = useState<ClassSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [parentBenefitLoading, setParentBenefitLoading] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => { void loadDashboard(); }, []);

  async function loadDashboard() {
    try {
      setLoading(true);
      const [schoolRes, dashRes] = await Promise.all([
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (ApiClient as any).schools.getMySchool(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (ApiClient as any).schools.getCrossClassDashboard(),
      ]);
      setSchool(schoolRes.data as SchoolInfo);
      setClasses((dashRes.data as { classes: ClassSummary[] })?.classes ?? []);
    } catch { toast({ title: 'Could not load school data', variant: 'destructive' }); }
    finally { setLoading(false); }
  }

  async function handleParentBenefitToggle(enabled: boolean) {
    if (!school) return;
    try {
      setParentBenefitLoading(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res = await (ApiClient as any).schools.toggleParentBenefit({ enabled });
      const updated = res.data as { staffParentBenefitEnabled: boolean };
      setSchool((s) => s ? { ...s, staffParentBenefitEnabled: updated.staffParentBenefitEnabled } : s);
      toast({ title: enabled ? 'Parent benefit enabled' : 'Parent benefit disabled' });
    } catch { toast({ title: 'Could not update parent benefit', variant: 'destructive' }); }
    finally { setParentBenefitLoading(false); }
  }

  async function handleCopyCode() {
    if (!school) return;
    try { await navigator.clipboard.writeText(school.inviteCode); setCodeCopied(true); setTimeout(() => setCodeCopied(false), 2000); }
    catch { toast({ title: 'Copy failed', description: school.inviteCode }); }
  }

  async function handleRegenerateCode() {
    if (!school) return;
    try {
      setRegenerating(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res = await (ApiClient as any).schools.regenerateInviteCode();
      const { inviteCode } = res.data as { inviteCode: string };
      setSchool((s) => s ? { ...s, inviteCode } : s);
      toast({ title: 'Invite code refreshed', description: `New code: ${inviteCode}` });
    } catch { toast({ title: 'Could not regenerate code', variant: 'destructive' }); }
    finally { setRegenerating(false); }
  }

  if (loading) return <div className="flex items-center justify-center min-h-[50vh] text-muted-foreground">Loading school dashboard…</div>;
  if (!school) return <div className="flex items-center justify-center min-h-[50vh] text-muted-foreground">School not found. Please create your school first.</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div><h1 className="text-2xl font-bold">{school.name}</h1><p className="text-sm text-muted-foreground mt-0.5">School admin dashboard</p></div>
        <Button variant="outline" size="sm" onClick={loadDashboard}><RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh</Button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <StatCard icon={<Users className="w-4 h-4" />} label="Teachers" value={school.teacherCount} />
        <StatCard icon={<BookOpen className="w-4 h-4" />} label="Students" value={school.studentCount} />
        <StatCard icon={<BarChart2 className="w-4 h-4" />} label="Classes" value={classes.length} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <InviteCodeCard inviteCode={school.inviteCode} onCopy={handleCopyCode} onRegenerate={handleRegenerateCode} copied={codeCopied} regenerating={regenerating} />
        <ParentBenefitCard enabled={school.staffParentBenefitEnabled} loading={parentBenefitLoading} onToggle={handleParentBenefitToggle} />
      </div>
      <div>
        <h2 className="text-base font-semibold mb-3">Class overview</h2>
        {classes.length === 0 ? (
          <Card><CardContent className="py-10 text-center text-muted-foreground text-sm">No classes yet. Share the invite code with teachers to get started.</CardContent></Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {classes.map((cls) => <ClassCard key={cls.teacherId} cls={cls} />)}
          </div>
        )}
      </div>
    </div>
  );
}
