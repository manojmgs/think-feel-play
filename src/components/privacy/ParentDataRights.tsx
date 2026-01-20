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

import { useState } from 'react';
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
  sampleData: Record<string, unknown>;
}

// Sample data structure (in production, fetch from Firebase)
const DATA_CATEGORIES: DataCategory[] = [
  {
    id: 'profile',
    name: 'Profile Information',
    description: 'Basic account details',
    icon: <User className="w-5 h-5" />,
    sampleData: {
      firstName: 'Liam',
      ageRange: '6-9',
      avatar: '🦁',
      createdAt: '2025-12-01',
      lastActive: '2026-01-18',
    },
  },
  {
    id: 'progress',
    name: 'Game Progress',
    description: 'Levels completed and achievements',
    icon: <Check className="w-5 h-5" />,
    sampleData: {
      gamesPlayed: 45,
      totalPlayTime: '12h 30m',
      levelsCompleted: 28,
      achievements: ['First Steps', 'Quick Thinker', 'Problem Solver'],
    },
  },
  {
    id: 'analytics',
    name: 'Learning Analytics',
    description: 'Skill development and patterns',
    icon: <Settings className="w-5 h-5" />,
    sampleData: {
      logicSkill: 75,
      planningSkill: 60,
      memorySkill: 80,
      thinkingPatterns: ['Checks resources first', 'Compares options'],
    },
  },
];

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
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Privacy toggles (in production, sync with Firebase)
  const [privacySettings, setPrivacySettings] = useState({
    weeklyReports: true,
    schoolSharing: false,
    futureAI: false,
  });

  const handleDownloadData = async () => {
    feedbackClick();
    setIsDownloading(true);

    try {
      // Compile all data
      const exportData = {
        exportDate: new Date().toISOString(),
        childProfile: {
          name: childName,
          avatar: childAvatar,
        },
        parentEmail,
        categories: DATA_CATEGORIES.reduce((acc, cat) => {
          acc[cat.id] = cat.sampleData;
          return acc;
        }, {} as Record<string, unknown>),
        consentSettings: JSON.parse(localStorage.getItem('pequemente_consent_settings') || '{}'),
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
      // In production:
      // 1. Mark account for deletion in Firebase
      // 2. Send confirmation email
      // 3. Schedule data deletion within 30 days
      // 4. Clear local storage

      localStorage.removeItem('pequemente_consent_settings');
      localStorage.removeItem('pequemente_ftue_state');
      localStorage.removeItem('pequemente_ftue_completed');

      feedbackSuccess();

      // Wait a moment then trigger callback
      setTimeout(() => {
        onDeleteAccount?.();
      }, 2000);
    } catch (error) {
      console.error('Delete failed:', error);
      feedbackError();
      setIsDeleting(false);
    }
  };

  const handlePrivacyToggle = (setting: keyof typeof privacySettings) => {
    feedbackClick();
    setPrivacySettings(prev => ({ ...prev, [setting]: !prev[setting] }));
    // In production, sync to Firebase
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={onBack} className="p-2 hover:bg-muted rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-bold text-foreground">My Child's Data</h1>
          <p className="text-xs text-muted-foreground">Manage {childName}'s privacy</p>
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
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-3xl">
                      {childAvatar}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">{childName}</h2>
                      <p className="text-sm text-muted-foreground">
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
                  className="h-auto py-4 flex-col gap-2"
                  onClick={() => setViewMode('view-data')}
                >
                  <Eye className="w-6 h-6 text-blue-500" />
                  <span className="font-medium">View All Data</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto py-4 flex-col gap-2"
                  onClick={handleDownloadData}
                  disabled={isDownloading}
                >
                  {isDownloading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <Download className="w-6 h-6 text-green-500" />
                  )}
                  <span className="font-medium">Download Data</span>
                </Button>
              </div>

              {/* Privacy Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Shield className="w-5 h-5 text-primary" />
                    Privacy Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">Weekly Email Reports</p>
                      <p className="text-xs text-muted-foreground">Receive progress summaries</p>
                    </div>
                    <Switch
                      checked={privacySettings.weeklyReports}
                      onCheckedChange={() => handlePrivacyToggle('weeklyReports')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">School/Teacher Sharing</p>
                      <p className="text-xs text-muted-foreground">Allow teachers to view progress</p>
                    </div>
                    <Switch
                      checked={privacySettings.schoolSharing}
                      onCheckedChange={() => handlePrivacyToggle('schoolSharing')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">Future AI Features</p>
                      <p className="text-xs text-muted-foreground">AI-powered insights (coming soon)</p>
                    </div>
                    <Switch
                      checked={privacySettings.futureAI}
                      onCheckedChange={() => handlePrivacyToggle('futureAI')}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Delete Account */}
              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2 text-red-600">
                    <Trash2 className="w-5 h-5" />
                    Delete Account
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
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
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground mb-3">
                    Need to correct data or have questions?
                  </p>
                  <a
                    href="mailto:privacy@pequemente.com"
                    className="text-primary font-medium hover:underline flex items-center gap-2"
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

              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <FileJson className="w-5 h-5 text-primary" />
                All Collected Data
              </h2>

              {DATA_CATEGORIES.map((category) => (
                <Card key={category.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      {category.icon}
                      {category.name}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">{category.description}</p>
                  </CardHeader>
                  <CardContent>
                    <pre className="bg-muted rounded-lg p-3 text-xs overflow-x-auto">
                      {JSON.stringify(category.sampleData, null, 2)}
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
