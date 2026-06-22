import { createAdminContentReviewSmokeContext } from "./admin-content-review-application-service.smoke.shared";

const context = createAdminContentReviewSmokeContext();
const { services } = context;

const srcData = await services.adminReview.getSourceReviewData({ locale: "en" });
if (!srcData.pendingSources || srcData.pendingSources.total !== 1) throw new Error("getSourceReviewData pendingSources.total incorrect");
if (!srcData.pendingSources.byModule || srcData.pendingSources.byModule["rm-a"] !== 1) throw new Error("getSourceReviewData pendingSources.byModule incorrect");
if (!Array.isArray(srcData.pendingSourceRows) || srcData.pendingSourceRows.length !== 1) throw new Error("getSourceReviewData pendingSourceRows incorrect");

const overview = await services.adminReview.getAdminReviewOverview({ locale: "en", currentSourceVersionId: "current-src" });
if (!overview.reviewDashboard) throw new Error("getAdminReviewOverview missing reviewDashboard");
if (!overview.translationReview) throw new Error("getAdminReviewOverview missing translationReview");
if (!overview.sourceReview) throw new Error("getAdminReviewOverview missing sourceReview");
if (overview.reviewDashboard.summary.counts.pendingSourceCount !== overview.sourceReview.pendingSources.total) throw new Error("getAdminReviewOverview pendingSource counts mismatch");
if (overview.translationReview.pendingTranslations.total !== overview.reviewDashboard.summary.pendingTranslations.total) throw new Error("getAdminReviewOverview pendingTranslation totals mismatch");
if (!Array.isArray(overview.translationReview.pendingTranslationRows) || overview.translationReview.pendingTranslationRows.length !== 1) throw new Error("getAdminReviewOverview translation pending rows incorrect");

const repoBundle = await services.adminReview.getReviewDashboardData({ locale: "en", currentSourceVersionId: "current-src" });
if (!repoBundle.summary) throw new Error("getReviewDashboardData missing summary");
if (!repoBundle.pendingSourceRows || repoBundle.pendingSourceRows.length !== 1) throw new Error("getReviewDashboardData pendingSourceRows incorrect");
if (!repoBundle.pendingTranslationRows || repoBundle.pendingTranslationRows.length !== 1) throw new Error("getReviewDashboardData pendingTranslationRows incorrect");
if (!repoBundle.approvedTranslationRows || repoBundle.approvedTranslationRows.length !== 1) throw new Error("getReviewDashboardData approvedTranslationRows incorrect");
if (!repoBundle.staleTranslationRows || repoBundle.staleTranslationRows.length !== 1) throw new Error("getReviewDashboardData staleTranslationRows incorrect when currentSourceVersionId provided");

const repoBundleNoCurrent = await services.adminReview.getReviewDashboardData({ locale: "en" });
if (!repoBundleNoCurrent.summary) throw new Error("getReviewDashboardData missing summary (no current)");
if (!repoBundleNoCurrent.staleTranslationRows || repoBundleNoCurrent.staleTranslationRows.length !== 0) throw new Error("getReviewDashboardData staleTranslationRows should be empty when no currentSourceVersionId");

const trData = await services.adminReview.getTranslationReviewData({ locale: "es", currentSourceVersionId: "current-src" });
if (!trData.pendingTranslations || typeof trData.pendingTranslations.total !== "number") throw new Error("getTranslationReviewData missing pendingTranslations summary");
if (!trData.approvedTranslations || typeof trData.approvedTranslations.total !== "number") throw new Error("getTranslationReviewData missing approvedTranslations summary");
if (!trData.staleTranslations || typeof trData.staleTranslations.total !== "number") throw new Error("getTranslationReviewData missing staleTranslations summary");
if (trData.staleTranslations.total !== 1) throw new Error("getTranslationReviewData staleTranslations.total incorrect");
if (!trData.currentTranslations || typeof trData.currentTranslations.total !== "number") throw new Error("getTranslationReviewData missing currentTranslations summary");
if (trData.currentTranslations.total !== 0) throw new Error("getTranslationReviewData currentTranslations.total incorrect");
if (!Array.isArray(trData.pendingTranslationRows) || trData.pendingTranslationRows.length !== 1) throw new Error("getTranslationReviewData pendingTranslationRows incorrect");
if (!Array.isArray(trData.approvedTranslationRows) || trData.approvedTranslationRows.length !== 1) throw new Error("getTranslationReviewData approvedTranslationRows incorrect");
if (!Array.isArray(trData.staleTranslationRows) || trData.staleTranslationRows.length !== 1) throw new Error("getTranslationReviewData staleTranslationRows incorrect");
if (!Array.isArray(trData.currentTranslationRows) || trData.currentTranslationRows.length !== 0) throw new Error("getTranslationReviewData currentTranslationRows incorrect");

const trDataNoCurrent = await services.adminReview.getTranslationReviewData({ locale: "es" });
if (!trDataNoCurrent.staleTranslations || trDataNoCurrent.staleTranslations.total !== 0) throw new Error("getTranslationReviewData staleTranslations should be empty when no currentSourceVersionId");
if (!trDataNoCurrent.currentTranslations || trDataNoCurrent.currentTranslations.total !== trDataNoCurrent.approvedTranslations.total) throw new Error("getTranslationReviewData currentTranslations.total should equal approvedTranslations.total when no currentSourceVersionId");
if (!Array.isArray(trDataNoCurrent.currentTranslationRows) || trDataNoCurrent.currentTranslationRows.length !== trDataNoCurrent.approvedTranslationRows.length) throw new Error("getTranslationReviewData currentTranslationRows should equal approvedTranslationRows when no currentSourceVersionId");

const reviewWithCurrent = await services.adminReview.getReviewDashboardData({ locale: "en", currentSourceVersionId: "current-src" });
if (!reviewWithCurrent.summary) throw new Error("getReviewDashboardData missing summary (with current)");
if (!Array.isArray(reviewWithCurrent.pendingSourceRows)) throw new Error("getReviewDashboardData pendingSourceRows missing (with current)");
if (!Array.isArray(reviewWithCurrent.pendingTranslationRows)) throw new Error("getReviewDashboardData pendingTranslationRows missing (with current)");
if (!Array.isArray(reviewWithCurrent.approvedTranslationRows) || reviewWithCurrent.approvedTranslationRows.length !== 1) throw new Error("getReviewDashboardData approvedTranslationRows incorrect (with current)");
if (!Array.isArray(reviewWithCurrent.staleTranslationRows) || reviewWithCurrent.staleTranslationRows.length !== 1) throw new Error("getReviewDashboardData staleTranslationRows incorrect (with current)");

const reviewWithoutCurrent = await services.adminReview.getReviewDashboardData({ locale: "es" });
if (!reviewWithoutCurrent.summary) throw new Error("getReviewDashboardData missing summary (without current)");
if (!Array.isArray(reviewWithoutCurrent.pendingSourceRows)) throw new Error("getReviewDashboardData pendingSourceRows missing (without current)");
if (!Array.isArray(reviewWithoutCurrent.pendingTranslationRows)) throw new Error("getReviewDashboardData pendingTranslationRows missing (without current)");
if (!Array.isArray(reviewWithoutCurrent.approvedTranslationRows) || reviewWithoutCurrent.approvedTranslationRows.length !== 1) throw new Error("getReviewDashboardData approvedTranslationRows incorrect (without current)");
if (!Array.isArray(reviewWithoutCurrent.staleTranslationRows) || reviewWithoutCurrent.staleTranslationRows.length !== 0) throw new Error("getReviewDashboardData staleTranslationRows incorrect (without current)");

void services;