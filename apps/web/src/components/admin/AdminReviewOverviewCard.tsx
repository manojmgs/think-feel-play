import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/useAuth';
import { AuthRole } from '@/contexts/AuthCore';
import { getAdminReviewOverview } from '@/services/api/adminReviewApiClient';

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

export const AdminReviewOverviewCard: React.FC = () => {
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

  if (!isSystemAdmin) return null;

  return (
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
  );
};

export default AdminReviewOverviewCard;