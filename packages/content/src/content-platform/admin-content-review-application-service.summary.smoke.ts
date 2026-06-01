import { assertSequence, createAdminContentReviewSmokeContext, createEnvelope } from "./admin-content-review-application-service.smoke.shared";

const context = createAdminContentReviewSmokeContext();
const { services } = context;

const moduleLabel = services.adminReview.buildPendingSourceModuleLabel("module-x", 3);
if (moduleLabel !== "module-x (3)") throw new Error("buildPendingSourceModuleLabel returned unexpected label");

const localeLabel = services.adminReview.buildPendingTranslationLocaleLabel("pt", 2);
if (localeLabel !== "pt (2)") throw new Error("buildPendingTranslationLocaleLabel returned unexpected label");

const approvedLabel = services.adminReview.buildApprovedTranslationModuleLabel("mod-y", 7);
if (approvedLabel !== "mod-y (7)") throw new Error("buildApprovedTranslationModuleLabel returned unexpected label");

const staleLabel = services.adminReview.buildStaleTranslationSourceVersionLabel("src-v1", 4);
if (staleLabel !== "src-v1 (4)") throw new Error("buildStaleTranslationSourceVersionLabel returned unexpected label");

const groupLabels = services.adminReview.buildGroupLabelsFromRecord({ module_a: [1, 2], module_b: [1] });
if (groupLabels.length !== 2 || groupLabels[0] !== "module_a (2)" || groupLabels[1] !== "module_b (1)") throw new Error("buildGroupLabelsFromRecord returned unexpected labels");

const pendingSourceSummaryInput = [
  { ...createEnvelope("psa1", false), moduleId: "m-a" },
  { ...createEnvelope("psb1", false), moduleId: "m-b" },
  { ...createEnvelope("psa2", false), moduleId: "m-a" },
];
const pendingSourceSummary = services.adminReview.buildPendingSourceSummary(pendingSourceSummaryInput);
if (pendingSourceSummary.total !== 3) throw new Error("buildPendingSourceSummary total incorrect");
if (pendingSourceSummary.byModule["m-a"] !== 2 || pendingSourceSummary.byModule["m-b"] !== 1) throw new Error("buildPendingSourceSummary byModule counts incorrect");

const pendingTranslationSummaryInput = [
  { ...createEnvelope("pta1", true, "s1"), locale: "es" },
  { ...createEnvelope("pta2", true, "s1"), locale: "es" },
  { ...createEnvelope("ptb1", true, "s1"), locale: "en" },
];
const pendingTranslationSummary = services.adminReview.buildPendingTranslationSummary(pendingTranslationSummaryInput);
if (pendingTranslationSummary.total !== 3) throw new Error("buildPendingTranslationSummary total incorrect");
if (pendingTranslationSummary.byLocale["es"] !== 2 || pendingTranslationSummary.byLocale["en"] !== 1) throw new Error("buildPendingTranslationSummary byLocale counts incorrect");

const approvedTranslationSummaryInput = [
  { ...createEnvelope("apa1", true, "s1", "approved", "published"), moduleId: "m-a" },
  { ...createEnvelope("apb1", true, "s1", "approved", "published"), moduleId: "m-b" },
  { ...createEnvelope("apa2", true, "s1", "approved", "published"), moduleId: "m-a" },
];
const approvedTranslationSummary = services.adminReview.buildApprovedTranslationSummary(approvedTranslationSummaryInput);
if (approvedTranslationSummary.total !== 3) throw new Error("buildApprovedTranslationSummary total incorrect");
if (approvedTranslationSummary.byModule["m-a"] !== 2 || approvedTranslationSummary.byModule["m-b"] !== 1) throw new Error("buildApprovedTranslationSummary byModule counts incorrect");

const staleTranslationSummaryInput = [
  { ...createEnvelope("st1", true, "src-a", "approved", "published") },
  { ...createEnvelope("st2", true, "src-b", "approved", "published") },
  { ...createEnvelope("st3", true, "src-a", "approved", "published") },
  { ...createEnvelope("st4", false), translation: undefined },
  { ...createEnvelope("st5", true, undefined, "approved", "published"), translation: undefined },
];
const staleTranslationSummary = services.adminReview.buildStaleTranslationSummary(staleTranslationSummaryInput);
if (staleTranslationSummary.total !== 3) throw new Error("buildStaleTranslationSummary total incorrect");
if (staleTranslationSummary.bySourceVersionId["src-a"] !== 2 || staleTranslationSummary.bySourceVersionId["src-b"] !== 1) throw new Error("buildStaleTranslationSummary bySourceVersionId counts incorrect");

const pendingSourceRowsInput = [
  { ...createEnvelope("rps1", false, undefined, "pending_review", "unpublished"), moduleId: "rm-a", ownerId: "owner-1", locale: "en" },
];
const pendingTranslationRowsInput = [
  { ...createEnvelope("rpt1", true, "src-v1", "pending_review", "unpublished"), moduleId: "rm-t", ownerId: "owner-2", locale: "es" },
];
const approvedTranslationRowsInput = [
  { ...createEnvelope("rap1", true, "src-v1", "approved", "published"), moduleId: "mod-approved", ownerId: "owner-3", locale: "es" },
];
const staleRowsInput = [
  createEnvelope("rst1", true, "current-src", "approved", "published"),
  createEnvelope("rst2", true, "stale-src", "approved", "published"),
  createEnvelope("rst3", false),
];

const dashboard = services.adminReview.buildReviewDashboardSummary({
  pendingSourceItems: pendingSourceRowsInput,
  pendingTranslations: pendingTranslationRowsInput,
  approvedTranslations: approvedTranslationRowsInput,
  staleTranslations: staleRowsInput,
  currentSourceVersionId: "current-src",
});
if (!dashboard.pendingSources || !dashboard.pendingTranslations || !dashboard.approvedTranslations || !dashboard.staleTranslations) throw new Error("buildReviewDashboardSummary missing sections");
if (dashboard.pendingSources.total !== 1) throw new Error("buildReviewDashboardSummary pendingSources.total incorrect");
if (dashboard.pendingTranslations.total !== 1) throw new Error("buildReviewDashboardSummary pendingTranslations.total incorrect");
if (dashboard.approvedTranslations.total !== 1) throw new Error("buildReviewDashboardSummary approvedTranslations.total incorrect");
if (dashboard.staleTranslations.total !== 1) throw new Error("buildReviewDashboardSummary staleTranslations.total incorrect");
if (dashboard.counts.pendingSourceCount !== dashboard.pendingSources.total) throw new Error("buildReviewDashboardSummary counts.pendingSourceCount mismatch");
if (dashboard.counts.currentTranslationCount !== 0) throw new Error("buildReviewDashboardSummary counts.currentTranslationCount incorrect");

const bundle = services.adminReview.buildReviewDashboardDataBundle({
  pendingSourceItems: pendingSourceRowsInput,
  pendingTranslations: pendingTranslationRowsInput,
  approvedTranslations: approvedTranslationRowsInput,
  staleTranslations: staleRowsInput,
  currentSourceVersionId: "current-src",
});
if (!bundle.summary) throw new Error("buildReviewDashboardDataBundle missing summary");
if (!bundle.pendingSourceRows || bundle.pendingSourceRows.length !== 1) throw new Error("buildReviewDashboardDataBundle pendingSourceRows incorrect");
if (!bundle.pendingTranslationRows || bundle.pendingTranslationRows.length !== 1) throw new Error("buildReviewDashboardDataBundle pendingTranslationRows incorrect");
if (!bundle.approvedTranslationRows || bundle.approvedTranslationRows.length !== 1) throw new Error("buildReviewDashboardDataBundle approvedTranslationRows incorrect");
if (!bundle.staleTranslationRows || bundle.staleTranslationRows.length !== 1) throw new Error("buildReviewDashboardDataBundle staleTranslationRows incorrect");

void services;