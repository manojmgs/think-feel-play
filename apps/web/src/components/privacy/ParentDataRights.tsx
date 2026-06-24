/**
 * ParentDataRights - View, Download, Delete Child's Data
 *
 * GDPR/COPPA Compliance: Parent data access rights
 *
 * Features:
 * - View all collected data
 * - Download data as JSON
 * - Delete account with confirmation
 * - Privacy settings toggles
 *
 * Based on guidelines Section 4: Parental Rights
 */

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Download, Trash2, Eye, Settings,
  AlertTriangle, Check, Loader2, Mail, Shield,
  FileJson, Calendar, Clock, User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { consentStore } from '@/services/storage/consentStore';
import {
  applyOptionalConsent,
  withdrawAllOptionalConsent,
} from '@/services/consent/consentManagement';
import type { OptionalConsentFlags } from '@pequemente/compliance';

/** Local toggle state for the parent privacy panel. */
interface PrivacyToggleState {
  weeklyReports: boolean;
  schoolSharing: boolean;
  futureAI: boolean;
  analytics: boolean;
}

/** Map the parent-facing toggles to canonical optional-consent flags. */
function toOptionalFlags(state: PrivacyToggleState): OptionalConsentFlags {
  return {
    analytics: state.analytics,
    aiInsights: state.futureAI,
    marketingEmail: state.weeklyReports,
    schoolSharing: state.schoolSharing,
  };
}

interface ParentDataRightsProps {
  childName: string;
  childAvatar: string;
  parentEmail: string;
  onBack: () => void;
  onDeleteAccount?: () => void;
}

interface DataCategory {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  data: Record<string, unknown>;
}

// Helper to get real data from localStorage
function getRealDataCategories(childName: string, childAvatar: string): DataCategory[] {
  // Get profiles from localStorage
  const profilesStr = localStorage.getItem('thinkfeel_profiles') || '[]';
  const profiles = JSON.parse(profilesStr);
  const currentProfile = profiles.find((p: { name: string }) => p.name === childName) || profiles[0] || {};

  // Get sessions from localStorage
  const sessionsStr = localStorage.getItem('thinkfeel_sessions') || '[]';
  const sessions = JSON.parse(sessionsStr);
  const childSessions = sessions.filter((s: { playerName: string }) => s.playerName === childName);

  // Calculate stats from sessions
  const gamesPlayed = childSessions.length;
  const totalPlayTimeMs = childSessions.reduce((acc: number, s: { duration?: number }) => acc + (s.duration || 0), 0);
  const totalPlayTimeMin = Math.round(totalPlayTimeMs / 60000);
  const hours = Math.floor(totalPlayTimeMin / 60);
  const mins = totalPlayTimeMin % 60;
  const totalPlayTimeStr = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

  // Get consent settings
  const consentStr = localStorage.getItem('pequemente_consent_settings') || '{}';
  const consent = JSON.parse(consentStr);

  // Get FTUE state for age info and parent email
  const ftueStr = localStorage.getItem('pequemente_ftue_state') || '{}';
  const ftue = JSON.parse(ftueStr);

  // Get actual child name from multiple sources
  const actualChildName = childName !== 'Your Child'
    ? childName
    : (ftue.avatar?.name || currentProfile.name || 'Not set');

  // Get actual avatar
  const actualAvatar = childAvatar !== '🧒'
    ? childAvatar
    : (ftue.avatar?.emoji || currentProfile.avatar || '🧒');

  // Get parent email from multiple sources
  const parentEmail = ftue.parentEmail || consent.parentEmail || 'Not provided';

  // Calculate skill averages from sessions
  const skillScores: Record<string, number[]> = {};
  childSessions.forEach((s: { skills?: Record<string, number> }) => {
    if (s.skills) {
      Object.entries(s.skills).forEach(([skill, score]) => {
        if (!skillScores[skill]) skillScores[skill] = [];
        skillScores[skill].push(score as number);
      });
    }
  });

  const skillAverages: Record<string, number> = {};
  Object.entries(skillScores).forEach(([skill, scores]) => {
    skillAverages[skill] = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  });

  return [
    {
      id: 'profile',
      name: 'Profile Information',
      description: 'Basic account details',
      icon: <User className="w-5 h-5" />,
      data: {
        childName: actualChildName,
        age: ftue.age || currentProfile.age || 'Not set',
        avatar: actualAvatar,
        parentEmail: parentEmail,
        createdAt: currentProfile.createdAt ? new Date(currentProfile.createdAt).toLocaleDateString() : 'Unknown',
        deviceId: currentProfile.deviceId || 'Local device',
      },
    },
    {
      id: 'progress',
      name: 'Game Progress',
      description: 'Sessions and play time',
      icon: <Check className="w-5 h-5" />,
      data: {
        gamesPlayed: gamesPlayed || 0,
        totalPlayTime: totalPlayTimeStr || '0m',
        lastPlayed: childSessions.length > 0
          ? new Date(childSessions[childSessions.length - 1].date || Date.now()).toLocaleDateString()
          : 'Never',
        averageScore: childSessions.length > 0
          ? Math.round(childSessions.reduce((acc: number, s: { score?: number }) => acc + (s.score || 0), 0) / childSessions.length)
          : 0,
      },
    },
    {
      id: 'analytics',
      name: 'Learning Analytics',
      description: 'Skill development tracking',
      icon: <Settings className="w-5 h-5" />,
      data: Object.keys(skillAverages).length > 0
        ? skillAverages
        : { message: 'Play more games to see skill analytics!' },
    },
    {
      id: 'consent',
      name: 'Consent & Permissions',
      description: 'What you agreed to share',
      icon: <Shield className="w-5 h-5" />,
      data: {
        learningAnalytics: consent.learningAnalytics ?? true,
        weeklyReports: consent.weeklyReports ?? false,
        schoolSharing: consent.schoolSharing ?? false,
        aiInsights: consent.aiInsights ?? false,
        consentDate: consent.consentDate ? new Date(consent.consentDate).toLocaleDateString() : 'Not recorded',
      },
    },
  ];
}

type ViewMode = 'overview' | 'view-data' | 'delete-confirm';

export function ParentDataRights({
  childName,
  childAvatar,
  parentEmail,
  onBack,
  onDeleteAccount
}: ParentDataRightsProps) {
  const { feedbackClick, feedbackSuccess, feedbackError } = useDeviceFeedback();
  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [isDownloading, setIsDownloading] = useState(false);

  // Get real data categories
  const dataCategories = getRealDataCategories(childName, childAvatar);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Privacy toggles — canonical state lives in the cloud (consent_records +
  // immutable consent_audit_log); this local mirror is hydrated from the
  // IndexedDB consent record on mount and kept in sync on every change.
  const [privacySettings, setPrivacySettings] = useState<PrivacyToggleState>({
    weeklyReports: false,
    schoolSharing: false,
    futureAI: false,
    analytics: false,
  });
  const [isSavingPrivacy, setIsSavingPrivacy] = useState(false);
  const locale = (typeof document !== 'undefined' && document.documentElement.lang) || 'en';

  useEffect(() => {
    let active = true;
    consentStore.load().then((record) => {
      if (!active || !record) return;
      setPrivacySettings({
        weeklyReports: record.marketingEmail ?? false,
        schoolSharing: record.schoolSharing ?? false,
        futureAI: record.aiInsightsEnabled ?? false,
        analytics: record.analyticsEnabled ?? false,
      });
    }).catch((err) => console.error('[ParentDataRights] consent load failed', err));
    return () => { active = false; };
  }, []);

  const handleDownloadData = async () => {
    feedbackClick();
    setIsDownloading(true);

    try {
      // Compile all real data
      const exportData = {
        exportDate: new Date().toISOString(),
        childProfile: {
          name: childName,
          avatar: childAvatar,
        },
        parentEmail,
        categories: dataCategories.reduce((acc, cat) => {
          acc[cat.id] = cat.data;
          return acc;
        }, {} as Record<string, unknown>),
        consentSettings: JSON.parse(localStorage.getItem('pequemente_consent_settings') || '{}'),
        rawSessions: JSON.parse(localStorage.getItem('thinkfeel_sessions') || '[]'),
      };

      // Create and download JSON file
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `pequemente_${childName.toLowerCase()}_data_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      feedbackSuccess();
    } catch (error) {
      console.error('Download failed:', error);
      feedbackError();
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      feedbackError();
      return;
    }

    feedbackClick();
    setIsDeleting(true);

    try {
      // Cloud erasure is performed by the parent (onDeleteAccount) which calls
      // the cloud soft-delete; the scheduled purge job (purge_expired_deletions)
      // hard-deletes the data after the 72h grace window. We only trigger the
      // navigation/cleanup callback here.
      feedbackSuccess();
      setTimeout(() => {
        onDeleteAccount?.();
      }, 2000);
    } catch (error) {
      console.error('Delete failed:', error);
      feedbackError();
      setIsDeleting(false);
    }
  };

  const persistPrivacy = async (next: PrivacyToggleState, previous: PrivacyToggleState) => {
    setIsSavingPrivacy(true);
    try {
      await applyOptionalConsent(toOptionalFlags(next), locale);
      feedbackSuccess();
    } catch (error) {
      console.error('[ParentDataRights] consent update failed', error);
      setPrivacySettings(previous); // revert optimistic update
      feedbackError();
    } finally {
      setIsSavingPrivacy(false);
    }
  };

  const handlePrivacyToggle = (setting: keyof PrivacyToggleState) => {
    if (isSavingPrivacy) return;
    feedbackClick();
    const previous = privacySettings;
    const next = { ...previous, [setting]: !previous[setting] };
    setPrivacySettings(next);
    void persistPrivacy(next, previous);
  };

  const handleWithdrawAllConsent = async () => {
    if (isSavingPrivacy) return;
    feedbackClick();
    const previous = privacySettings;
    setIsSavingPrivacy(true);
    try {
      await withdrawAllOptionalConsent(locale);
      setPrivacySettings({ weeklyReports: false, schoolSharing: false, futureAI: false, analytics: false });
      feedbackSuccess();
    } catch (error) {
      console.error('[ParentDataRights] withdraw-all failed', error);
      setPrivacySettings(previous);
      feedbackError();
    } finally {
      setIsSavingPrivacy(false);
    }
  };

  return (
    <div className="min-h-screen max-h-screen overflow-y-auto bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pb-20">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center gap-3 sticky top-0 z-10 shadow-sm">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="font-bold text-slate-800">My Child's Data</h1>
          <p className="text-xs text-slate-500">Manage {childName}'s privacy</p>
        </div>
      </header>

      <main className="p-4 max-w-2xl mx-auto space-y-6">
        <AnimatePresence mode="wait">
          {viewMode === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Child Profile Card */}
              <Card className="bg-white shadow-sm">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-3xl shadow-lg">
                      {childAvatar}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-800">{childName}</h2>
                      <p className="text-sm text-slate-500">
                        Parent: {parentEmail}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Data Actions */}
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="h-auto py-4 flex-col gap-2 bg-white hover:bg-slate-50 border-slate-200"
                  onClick={() => setViewMode('view-data')}
                >
                  <Eye className="w-6 h-6 text-blue-500" />
                  <span className="font-medium text-slate-700">View All Data</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto py-4 flex-col gap-2 bg-white hover:bg-slate-50 border-slate-200"
                  onClick={handleDownloadData}
                  disabled={isDownloading}
                >
                  {isDownloading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <Download className="w-6 h-6 text-green-500" />
                  )}
                  <span className="font-medium text-slate-700">Download Data</span>
                </Button>
              </div>

              {/* Privacy Settings */}
              <Card className="bg-white shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2 text-slate-800">
                    <Shield className="w-5 h-5 text-orange-500" />
                    Privacy Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm text-slate-700">Learning Analytics</p>
                      <p className="text-xs text-slate-500">Track skill development to personalise sessions</p>
                    </div>
                    <Switch
                      checked={privacySettings.analytics}
                      disabled={isSavingPrivacy}
                      onCheckedChange={() => handlePrivacyToggle('analytics')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm text-slate-700">Weekly Email Reports</p>
                      <p className="text-xs text-slate-500">Receive progress summaries</p>
                    </div>
                    <Switch
                      checked={privacySettings.weeklyReports}
                      disabled={isSavingPrivacy}
                      onCheckedChange={() => handlePrivacyToggle('weeklyReports')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm text-slate-700">School/Teacher Sharing</p>
                      <p className="text-xs text-slate-500">Allow teachers to view progress</p>
                    </div>
                    <Switch
                      checked={privacySettings.schoolSharing}
                      disabled={isSavingPrivacy}
                      onCheckedChange={() => handlePrivacyToggle('schoolSharing')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm text-slate-700">Future AI Features</p>
                      <p className="text-xs text-slate-500">AI-powered insights (coming soon)</p>
                    </div>
                    <Switch
                      checked={privacySettings.futureAI}
                      disabled={isSavingPrivacy}
                      onCheckedChange={() => handlePrivacyToggle('futureAI')}
                    />
                  </div>
                  <div className="pt-2 border-t border-slate-100">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isSavingPrivacy}
                      onClick={handleWithdrawAllConsent}
                      className="w-full text-slate-600 hover:text-red-600"
                    >
                      {isSavingPrivacy ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : null}
                      Withdraw all optional consent
                    </Button>
                    <p className="text-xs text-slate-400 mt-1 text-center">
                      Turns off analytics, emails, sharing and AI features. Essential data stays to keep the account working.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Delete Account */}
              <Card className="bg-white shadow-sm border-red-200">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2 text-red-600">
                    <Trash2 className="w-5 h-5" />
                    Delete Account
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 mb-4">
                    Permanently delete {childName}'s account and all associated data.
                    This action cannot be undone.
                  </p>
                  <Button
                    variant="destructive"
                    onClick={() => setViewMode('delete-confirm')}
                    className="w-full"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Account
                  </Button>
                </CardContent>
              </Card>

              {/* Contact Support */}
              <Card className="bg-white shadow-sm">
                <CardContent className="pt-6">
                  <p className="text-sm text-slate-600 mb-3">
                    Need to correct data or have questions?
                  </p>
                  <a
                    href="mailto:privacy@pequemente.com"
                    className="text-blue-600 font-medium hover:underline flex items-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    privacy@pequemente.com
                  </a>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {viewMode === 'view-data' && (
            <motion.div
              key="view-data"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Button
                variant="ghost"
                onClick={() => setViewMode('overview')}
                className="mb-2"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Overview
              </Button>

              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <FileJson className="w-5 h-5 text-blue-500" />
                All Collected Data for {childName}
              </h2>

              {dataCategories.map((category) => (
                <Card key={category.id} className="bg-white shadow-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2 text-slate-800">
                      {category.icon}
                      {category.name}
                    </CardTitle>
                    <p className="text-xs text-slate-500">{category.description}</p>
                  </CardHeader>
                  <CardContent>
                    <pre className="bg-slate-100 rounded-lg p-3 text-xs overflow-x-auto text-slate-700">
                      {JSON.stringify(category.data, null, 2)}
                    </pre>
                  </CardContent>
                </Card>
              ))}

              <Button
                onClick={handleDownloadData}
                disabled={isDownloading}
                className="w-full"
              >
                {isDownloading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Download className="w-4 h-4 mr-2" />
                )}
                Download All as JSON
              </Button>
            </motion.div>
          )}

          {viewMode === 'delete-confirm' && (
            <motion.div
              key="delete-confirm"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <Card className="border-red-300 bg-red-50">
                <CardContent className="pt-6 text-center">
                  <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-4">
                    <AlertTriangle className="w-8 h-8 text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold text-red-800 mb-2">
                    Delete {childName}'s Account?
                  </h2>
                  <p className="text-sm text-red-700 mb-4">
                    This will permanently delete:
                  </p>
                  <ul className="text-sm text-red-700 text-left space-y-1 mb-6">
                    <li>• All profile information</li>
                    <li>• All game progress and achievements</li>
                    <li>• All learning analytics</li>
                    <li>• All settings and preferences</li>
                  </ul>
                  <p className="text-sm text-red-800 font-bold mb-4">
                    Data will be deleted within 30 days. This cannot be undone.
                  </p>

                  <div className="mb-4">
                    <label className="text-sm text-red-700 block mb-2">
                      Type <strong>DELETE</strong> to confirm:
                    </label>
                    <input
                      type="text"
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value.toUpperCase())}
                      className="w-full p-3 border-2 border-red-300 rounded-lg text-center font-mono text-lg"
                      placeholder="DELETE"
                    />
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setViewMode('overview');
                        setDeleteConfirmText('');
                      }}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={handleDeleteAccount}
                      disabled={deleteConfirmText !== 'DELETE' || isDeleting}
                      className="flex-1"
                    >
                      {isDeleting ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <Trash2 className="w-4 h-4 mr-2" />
                      )}
                      Delete Forever
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <p className="text-xs text-center text-muted-foreground">
                You can download your data before deleting by going back to the overview.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default ParentDataRights;
