/**
 * Admin Translation Panel
 *
 * Allows admins to review and approve custom translations submitted by
 * parents and teachers. Also shows translation requests and missing content.
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle,
  XCircle,
  Clock,
  Download,
  Upload,
  Search,
  Filter,
  Bell,
  Globe,
  User,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';

import {
  customTranslationService,
  type CustomTranslation,
  type TranslationRequest,
} from '@/services/CustomTranslationService';
import type { SupportedLanguage } from '@/contexts/i18n';
import { LANGUAGE_REGISTRY } from '@/i18n/languageRegistry';

interface AdminTranslationPanelProps {
  adminId: string;
  adminName: string;
}

export function AdminTranslationPanel({ adminId, adminName }: AdminTranslationPanelProps) {
  const { t } = useLanguage();
  const [translations, setTranslations] = useState<CustomTranslation[]>([]);
  const [requests, setRequests] = useState<TranslationRequest[]>([]);
  const [selectedTranslation, setSelectedTranslation] = useState<CustomTranslation | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [filterLanguage, setFilterLanguage] = useState<'all' | SupportedLanguage>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');

  // Load translations and requests
  useEffect(() => {
    loadData();
    // Mark notifications as read when panel opens
    customTranslationService.markNotificationsRead();
  }, []);

  const loadData = () => {
    setTranslations(customTranslationService.getAllTranslations());
    setRequests(customTranslationService.getAllRequests());
  };

  const stats = customTranslationService.getStats();

  // Filter translations
  const filteredTranslations = translations.filter(t => {
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    if (filterLanguage !== 'all' && t.language !== filterLanguage) return false;
    if (searchQuery && !t.questionId.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !t.translatedText.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  const handleApprove = (translation: CustomTranslation) => {
    const success = customTranslationService.approveTranslation(
      translation.id,
      adminId,
      adminName
    );

    if (success) {
      toast.success(t('admin.translation.approved'));
      loadData();
      setIsReviewDialogOpen(false);
    } else {
      toast.error(t('admin.translation.approveFailed'));
    }
  };

  const handleReject = (translation: CustomTranslation) => {
    const success = customTranslationService.rejectTranslation(
      translation.id,
      reviewNotes || 'Does not meet quality standards'
    );

    if (success) {
      toast.success(t('admin.translation.rejected'));
      loadData();
      setIsReviewDialogOpen(false);
      setReviewNotes('');
    } else {
      toast.error(t('admin.translation.rejectFailed'));
    }
  };

  const handleExport = () => {
    const data = customTranslationService.exportTranslations();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translations_export_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t('admin.translation.exported'));
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const result = customTranslationService.importTranslations(content);
      toast.success(t('admin.translation.imported', { success: result.success, failed: result.failed }));
      loadData();
    };
    reader.readAsText(file);
  };

  const openReviewDialog = (translation: CustomTranslation) => {
    setSelectedTranslation(translation);
    setReviewNotes('');
    setIsReviewDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/10 text-yellow-600';
      case 'approved':
        return 'bg-green-500/10 text-green-600';
      case 'rejected':
        return 'bg-red-500/10 text-red-600';
      default:
        return 'bg-gray-500/10 text-gray-600';
    }
  };

  const getLanguageFlag = (lang: SupportedLanguage) => {
    return LANGUAGE_REGISTRY[lang]?.flag ?? '🌐';
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Globe className="w-6 h-6 text-primary" />
            {t('admin.translation.managementTitle')}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {t('admin.translation.managementDesc')}
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            {t('admin.translation.exportBtn')}
          </Button>
          <Button variant="outline" asChild>
            <label>
              <Upload className="w-4 h-4 mr-2" />
              {t('admin.translation.importBtn')}
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleImport}
              />
            </label>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('admin.translation.stats.pending')}</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('admin.translation.stats.approved')}</p>
                <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('admin.translation.stats.rejected')}</p>
                <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-600/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('admin.translation.stats.total')}</p>
                <p className="text-2xl font-bold">{stats.totalTranslations}</p>
              </div>
              <FileText className="w-8 h-8 text-primary/20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder={t('admin.translation.searchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Select
              value={filterStatus}
              onValueChange={(v) => setFilterStatus(v as typeof filterStatus)}
            >
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('admin.translation.status.all')}</SelectItem>
                <SelectItem value="pending">{t('admin.translation.status.pending')}</SelectItem>
                <SelectItem value="approved">{t('admin.translation.status.approved')}</SelectItem>
                <SelectItem value="rejected">{t('admin.translation.status.rejected')}</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filterLanguage}
              onValueChange={(v) => setFilterLanguage(v as typeof filterLanguage)}
            >
              <SelectTrigger className="w-[180px]">
                <Globe className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('admin.translation.lang.all')}</SelectItem>
                <SelectItem value="en">🇬🇧 English</SelectItem>
                <SelectItem value="es">🇪🇸 Spanish</SelectItem>
                <SelectItem value="hi">🇮🇳 Hindi</SelectItem>
                <SelectItem value="ar">🇸🇦 Arabic</SelectItem>
                <SelectItem value="de">🇩🇪 German</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Translations List */}
      <Card>
        <CardHeader>
          <CardTitle>
            {t('admin.translation.translationsTitle')} ({filteredTranslations.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredTranslations.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Bell className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>{t('admin.translation.noTranslationsFound')}</p>
              <p className="text-sm mt-2">{t('admin.translation.tryAdjustFilters')}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {filteredTranslations.map((translation) => (
                  <motion.div
                    key={translation.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="pt-6">
                        <div className="space-y-4">
                          {/* Header */}
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <span className="text-2xl">
                                {getLanguageFlag(translation.language)}
                              </span>
                              <div>
                                <p className="font-mono text-sm text-muted-foreground">
                                  {translation.questionId}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {t('admin.translation.field')}: {translation.field}
                                </p>
                              </div>
                            </div>

                            <Badge className={getStatusColor(translation.status)}>
                              {translation.status}
                            </Badge>
                          </div>

                          {/* Translation Content */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
                            <div>
                              <p className="text-xs font-semibold text-muted-foreground mb-2">
                                {t('admin.translation.originalText')}
                              </p>
                              <p className="text-sm">{translation.originalText}</p>
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-muted-foreground mb-2">
                                {t('admin.translation.translatedText')}
                              </p>
                              <p className="text-sm font-medium">{translation.translatedText}</p>
                            </div>
                          </div>

                          {/* Metadata */}
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <div className="flex items-center gap-4">
                              <span className="flex items-center gap-1">
                                <User className="w-3 h-3" />
                                {translation.providedBy.role}: {translation.providedBy.userName || 'Anonymous'}
                              </span>
                              <span>
                                {new Date(translation.createdAt).toLocaleDateString()}
                              </span>
                            </div>

                            {translation.status === 'pending' && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="default"
                                  onClick={() => handleApprove(translation)}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  {t('admin.translation.approveBtn')}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => openReviewDialog(translation)}
                                >
                                  <XCircle className="w-4 h-4 mr-1" />
                                  {t('admin.translation.rejectBtn')}
                                </Button>
                              </div>
                            )}

                            {translation.status === 'approved' && translation.approvedBy && (
                              <span className="text-green-600">
                                ✓ Approved by {translation.approvedBy.adminName}
                              </span>
                            )}

                            {translation.status === 'rejected' && translation.notes && (
                              <span className="text-red-600">
                                ✗ {translation.notes}
                              </span>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('admin.translation.rejectDialogTitle')}</DialogTitle>
            <DialogDescription>
              {t('admin.translation.rejectDialogDescription')}
            </DialogDescription>
          </DialogHeader>

          {selectedTranslation && (
            <div className="space-y-4">
              <div className="p-4 bg-muted/30 rounded-lg">
                <p className="text-sm font-medium mb-2">{selectedTranslation.translatedText}</p>
                <p className="text-xs text-muted-foreground">
                  Original: {selectedTranslation.originalText}
                </p>
              </div>

              <Textarea
                placeholder={t('admin.translation.rejectPlaceholder')}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                rows={3}
              />
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReviewDialogOpen(false)}>
              {t('admin.translation.cancelBtn')}
            </Button>
            <Button
              variant="destructive"
              onClick={() => selectedTranslation && handleReject(selectedTranslation)}
            >
              {t('admin.translation.rejectConfirmBtn')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AdminTranslationPanel;
