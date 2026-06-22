import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery, ContentRepository } from "./content-repository";
import { createContentPlatformServices } from "./content-platform-services";

type Payload = Record<string, never>;

function createEnvelope(
  id: string,
  isTranslation: boolean,
  sourceVersionId?: string,
  workflowState: "pending_review" | "approved" = "pending_review",
  publicationState: "unpublished" | "published" = "unpublished",
): BaseContentEnvelope<Payload> {
  return {
    id,
    rootId: "root_1",
    contentKind: "set",
    moduleId: "logic-detectives",
    ownerType: "platform",
    visibility: "public",
    canonicalLocale: "en",
    locale: isTranslation ? "es" : "en",
    lineage: isTranslation ? { kind: "translation", sourceVersionId } : { kind: "source" },
    translation: isTranslation ? { sourceVersionId: sourceVersionId ?? "source-v1", completeness: "complete" } : undefined,
    provenance: { origin: "system" },
    workflow: { state: workflowState },
    publication: { state: publicationState },
    payload: {},
  } as BaseContentEnvelope<Payload>;
}

const pendingSource = createEnvelope("s_pending", false, undefined, "pending_review", "unpublished");
const pendingTranslation = createEnvelope("t_pending", true, "source-v1", "pending_review", "unpublished");
const approvedTranslation = createEnvelope("t_approved", true, "source-v1", "approved", "published");

const repository: ContentRepository = {
  async getByVersionId() {
    return null;
  },
  async getLatestByRootId() {
    return null;
  },
  async find<TPayload = unknown>(query: ContentQuery) {
    if (query.workflowState === "pending_review") {
      if (query.locale === "es") return [pendingTranslation as unknown as BaseContentEnvelope<TPayload>];
      if (query.locale === "en") return [pendingSource as unknown as BaseContentEnvelope<TPayload>];
      return [pendingSource as unknown as BaseContentEnvelope<TPayload>];
    }
    if (query.publishedOnly) return [approvedTranslation as unknown as BaseContentEnvelope<TPayload>];
    return [];
  },
  async createRootAndVersion() {
    return;
  },
  async createVersion() {
    return;
  },
  async markVersionApproved() {
    return;
  },
  async markVersionPublished() {
    return;
  },
  async markVersionRetired() {
    return;
  },
};

const services = createContentPlatformServices(repository);
if (!services.adminApiAdapter) throw new Error("adminApiAdapter not exposed by services bundle");

// normalizeQuery strips unknown fields
const normalized = services.adminApiAdapter.normalizeQuery({ moduleId: "m1", locale: "es", ownerId: "o1", currentSourceVersionId: "s1", unknown: "x" } as any);
if ((normalized as any).unknown) throw new Error("normalizeQuery did not strip unknown fields");
if (normalized.moduleId !== "m1" || normalized.locale !== "es" || normalized.ownerId !== "o1" || normalized.currentSourceVersionId !== "s1") throw new Error("normalizeQuery did not preserve allowed fields");

// normalizeQuery should preserve other locales like de/hi/ar
const normDe = services.adminApiAdapter.normalizeQuery({ locale: "de" } as any);
if ((normDe as any).locale !== "de") throw new Error("normalizeQuery did not preserve locale de");
const normHi = services.adminApiAdapter.normalizeQuery({ locale: "hi" } as any);
if ((normHi as any).locale !== "hi") throw new Error("normalizeQuery did not preserve locale hi");
const normAr = services.adminApiAdapter.normalizeQuery({ locale: "ar" } as any);
if ((normAr as any).locale !== "ar") throw new Error("normalizeQuery did not preserve locale ar");

// getDashboard delegates
const dashboard = await services.adminApiAdapter.getDashboard({ locale: "en", currentSourceVersionId: "current-src" });
if (!dashboard || !dashboard.summary) throw new Error("adminApiAdapter.getDashboard did not delegate correctly");

// getTranslations delegates
const translations = await services.adminApiAdapter.getTranslations({ locale: "es", currentSourceVersionId: "current-src" });
if (!translations || !translations.pendingTranslations) throw new Error("adminApiAdapter.getTranslations did not delegate correctly");

// getSources delegates
const sources = await services.adminApiAdapter.getSources({ locale: "en" });
if (!sources || !sources.pendingSources) throw new Error("adminApiAdapter.getSources did not delegate correctly");

// getOverview delegates
const overview = await services.adminApiAdapter.getOverview({ locale: "en", currentSourceVersionId: "current-src" });
if (!overview || !overview.reviewDashboard || !overview.translationReview || !overview.sourceReview) throw new Error("adminApiAdapter.getOverview did not delegate correctly");

// Response wrappers should return ok:true and include data
const dashboardResp = await services.adminApiAdapter.getDashboardResponse({ locale: "en", currentSourceVersionId: "current-src" });
if (!dashboardResp || dashboardResp.ok !== true || !dashboardResp.data) throw new Error("adminApiAdapter.getDashboardResponse did not return ok/data");

const translationsResp = await services.adminApiAdapter.getTranslationsResponse({ locale: "es", currentSourceVersionId: "current-src" });
if (!translationsResp || translationsResp.ok !== true || !translationsResp.data) throw new Error("adminApiAdapter.getTranslationsResponse did not return ok/data");

const sourcesResp = await services.adminApiAdapter.getSourcesResponse({ locale: "en" });
if (!sourcesResp || sourcesResp.ok !== true || !sourcesResp.data) throw new Error("adminApiAdapter.getSourcesResponse did not return ok/data");

const overviewResp = await services.adminApiAdapter.getOverviewResponse({ locale: "en", currentSourceVersionId: "current-src" });
if (!overviewResp || overviewResp.ok !== true || !overviewResp.data) throw new Error("adminApiAdapter.getOverviewResponse did not return ok/data");

// Safe wrappers should return ok:true and include data
const safeDashboard = await services.adminApiAdapter.safeGetDashboard({ locale: "en", currentSourceVersionId: "current-src" });
if (!safeDashboard || safeDashboard.ok !== true || !safeDashboard.data) throw new Error("adminApiAdapter.safeGetDashboard did not return ok/data");

const safeTranslations = await services.adminApiAdapter.safeGetTranslations({ locale: "es", currentSourceVersionId: "current-src" });
if (!safeTranslations || safeTranslations.ok !== true || !safeTranslations.data) throw new Error("adminApiAdapter.safeGetTranslations did not return ok/data");

const safeSources = await services.adminApiAdapter.safeGetSources({ locale: "en" });
if (!safeSources || safeSources.ok !== true || !safeSources.data) throw new Error("adminApiAdapter.safeGetSources did not return ok/data");

const safeOverview = await services.adminApiAdapter.safeGetOverview({ locale: "en", currentSourceVersionId: "current-src" });
if (!safeOverview || safeOverview.ok !== true || !safeOverview.data) throw new Error("adminApiAdapter.safeGetOverview did not return ok/data");

// Bundle helpers should include both the primary result and overview
const dashboardBundle = await services.adminApiAdapter.getDashboardBundle({ locale: "en", currentSourceVersionId: "current-src" });
if (!dashboardBundle || !dashboardBundle.dashboard || !dashboardBundle.overview) throw new Error("getDashboardBundle did not return expected keys");
if ((dashboardBundle.dashboard as any).ok !== true || (dashboardBundle.overview as any).ok !== true) throw new Error("getDashboardBundle nested ok behavior incorrect");

const translationsBundle = await services.adminApiAdapter.getTranslationsBundle({ locale: "es", currentSourceVersionId: "current-src" });
if (!translationsBundle || !translationsBundle.translations || !translationsBundle.overview) throw new Error("getTranslationsBundle did not return expected keys");
if ((translationsBundle.translations as any).ok !== true || (translationsBundle.overview as any).ok !== true) throw new Error("getTranslationsBundle nested ok behavior incorrect");

const sourcesBundle = await services.adminApiAdapter.getSourcesBundle({ locale: "en" });
if (!sourcesBundle || !sourcesBundle.sources || !sourcesBundle.overview) throw new Error("getSourcesBundle did not return expected keys");
if ((sourcesBundle.sources as any).ok !== true || (sourcesBundle.overview as any).ok !== true) throw new Error("getSourcesBundle nested ok behavior incorrect");

// Error cases: monkeypatch response methods to throw and verify safe wrappers return error envelopes
const originalGetDashboardResponse = (services.adminApiAdapter as any).getDashboardResponse;
(services.adminApiAdapter as any).getDashboardResponse = async () => {
  throw new Error("boom-dashboard");
};
const safeDashErr = await services.adminApiAdapter.safeGetDashboard();
if (!safeDashErr || safeDashErr.ok !== false || !safeDashErr.error || safeDashErr.error.message !== "boom-dashboard") throw new Error("safeGetDashboard did not return expected error envelope");
(services.adminApiAdapter as any).getDashboardResponse = originalGetDashboardResponse;

const originalGetTranslationsResponse = (services.adminApiAdapter as any).getTranslationsResponse;
(services.adminApiAdapter as any).getTranslationsResponse = async () => {
  throw new Error("boom-translations");
};
const safeTransErr = await services.adminApiAdapter.safeGetTranslations();
if (!safeTransErr || safeTransErr.ok !== false || !safeTransErr.error || safeTransErr.error.message !== "boom-translations") throw new Error("safeGetTranslations did not return expected error envelope");
(services.adminApiAdapter as any).getTranslationsResponse = originalGetTranslationsResponse;

const originalGetSourcesResponse = (services.adminApiAdapter as any).getSourcesResponse;
(services.adminApiAdapter as any).getSourcesResponse = async () => {
  throw new Error("boom-sources");
};
const safeSourcesErr = await services.adminApiAdapter.safeGetSources();
if (!safeSourcesErr || safeSourcesErr.ok !== false || !safeSourcesErr.error || safeSourcesErr.error.message !== "boom-sources") throw new Error("safeGetSources did not return expected error envelope");
(services.adminApiAdapter as any).getSourcesResponse = originalGetSourcesResponse;

const originalGetOverviewResponse = (services.adminApiAdapter as any).getOverviewResponse;
(services.adminApiAdapter as any).getOverviewResponse = async () => {
  throw new Error("boom-overview");
};
const safeOverviewErr = await services.adminApiAdapter.safeGetOverview();
if (!safeOverviewErr || safeOverviewErr.ok !== false || !safeOverviewErr.error || safeOverviewErr.error.message !== "boom-overview") throw new Error("safeGetOverview did not return expected error envelope");
(services.adminApiAdapter as any).getOverviewResponse = originalGetOverviewResponse;

// Bundles should preserve nested error envelopes when inner calls fail
const originalGetDashboardResponseForBundle = (services.adminApiAdapter as any).getDashboardResponse;
(services.adminApiAdapter as any).getDashboardResponse = async () => {
  throw new Error("boom-dashboard-bundle");
};
const dashboardBundleErr = await services.adminApiAdapter.getDashboardBundle();
if (!dashboardBundleErr || !dashboardBundleErr.dashboard || dashboardBundleErr.dashboard.ok !== false) throw new Error("getDashboardBundle did not preserve nested error envelope");
(services.adminApiAdapter as any).getDashboardResponse = originalGetDashboardResponseForBundle;

const originalGetTranslationsResponseForBundle = (services.adminApiAdapter as any).getTranslationsResponse;
(services.adminApiAdapter as any).getTranslationsResponse = async () => {
  throw new Error("boom-translations-bundle");
};
const translationsBundleErr = await services.adminApiAdapter.getTranslationsBundle();
if (!translationsBundleErr || !translationsBundleErr.translations || translationsBundleErr.translations.ok !== false) throw new Error("getTranslationsBundle did not preserve nested error envelope");
(services.adminApiAdapter as any).getTranslationsResponse = originalGetTranslationsResponseForBundle;

const originalGetSourcesResponseForBundle = (services.adminApiAdapter as any).getSourcesResponse;
(services.adminApiAdapter as any).getSourcesResponse = async () => {
  throw new Error("boom-sources-bundle");
};
const sourcesBundleErr = await services.adminApiAdapter.getSourcesBundle();
if (!sourcesBundleErr || !sourcesBundleErr.sources || sourcesBundleErr.sources.ok !== false) throw new Error("getSourcesBundle did not preserve nested error envelope");
(services.adminApiAdapter as any).getSourcesResponse = originalGetSourcesResponseForBundle;

void services;

// Default bundle methods should use presets and return expected bundle keys
const dashDefaultBundle = await services.adminApiAdapter.getDashboardDefaultBundle();
if (!dashDefaultBundle || !dashDefaultBundle.dashboard || !dashDefaultBundle.overview) throw new Error("getDashboardDefaultBundle did not return expected keys");
if ((dashDefaultBundle.dashboard as any).ok !== true || (dashDefaultBundle.overview as any).ok !== true) throw new Error("getDashboardDefaultBundle nested ok behavior incorrect");

const transDefaultBundle = await services.adminApiAdapter.getTranslationsDefaultBundle();
if (!transDefaultBundle || !transDefaultBundle.translations || !transDefaultBundle.overview) throw new Error("getTranslationsDefaultBundle did not return expected keys");
if ((transDefaultBundle.translations as any).ok !== true || (transDefaultBundle.overview as any).ok !== true) throw new Error("getTranslationsDefaultBundle nested ok behavior incorrect");

const srcDefaultBundle = await services.adminApiAdapter.getSourcesDefaultBundle();
if (!srcDefaultBundle || !srcDefaultBundle.sources || !srcDefaultBundle.overview) throw new Error("getSourcesDefaultBundle did not return expected keys");
if ((srcDefaultBundle.sources as any).ok !== true || (srcDefaultBundle.overview as any).ok !== true) throw new Error("getSourcesDefaultBundle nested ok behavior incorrect");

// Preset builders should return default locale 'en'
const dashPreset = services.adminApiAdapter.buildDashboardQueryPreset();
if (dashPreset.locale !== "en") throw new Error("buildDashboardQueryPreset did not return default locale en");
const transPreset = services.adminApiAdapter.buildTranslationReviewQueryPreset();
if (transPreset.locale !== "en") throw new Error("buildTranslationReviewQueryPreset did not return default locale en");
const srcPreset = services.adminApiAdapter.buildSourceReviewQueryPreset();
if (srcPreset.locale !== "en") throw new Error("buildSourceReviewQueryPreset did not return default locale en");
const overviewPreset = services.adminApiAdapter.buildOverviewQueryPreset();
if (overviewPreset.locale !== "en") throw new Error("buildOverviewQueryPreset did not return default locale en");

// get*WithPreset should return ok:true and data by default
const dashWithPreset = await services.adminApiAdapter.getDashboardWithPreset();
if (!dashWithPreset || dashWithPreset.ok !== true || !dashWithPreset.data) throw new Error("getDashboardWithPreset did not return ok/data");

const transWithPreset = await services.adminApiAdapter.getTranslationsWithPreset();
if (!transWithPreset || transWithPreset.ok !== true || !transWithPreset.data) throw new Error("getTranslationsWithPreset did not return ok/data");

const srcWithPreset = await services.adminApiAdapter.getSourcesWithPreset();
if (!srcWithPreset || srcWithPreset.ok !== true || !srcWithPreset.data) throw new Error("getSourcesWithPreset did not return ok/data");

const overviewWithPreset = await services.adminApiAdapter.getOverviewWithPreset();
if (!overviewWithPreset || overviewWithPreset.ok !== true || !overviewWithPreset.data) throw new Error("getOverviewWithPreset did not return ok/data");

// input should override preset
const transOverride = await services.adminApiAdapter.getTranslationsWithPreset({ locale: "es" });
if (!transOverride || transOverride.ok !== true || !transOverride.data) throw new Error("getTranslationsWithPreset override did not return ok/data");
const dashOverride = await services.adminApiAdapter.getDashboardWithPreset({ locale: "es" });
if (!dashOverride || dashOverride.ok !== true || !dashOverride.data) throw new Error("getDashboardWithPreset override did not return ok/data");

const srcOverride = await services.adminApiAdapter.getSourcesWithPreset({ locale: "es" });
if (!srcOverride || srcOverride.ok !== true || !srcOverride.data) throw new Error("getSourcesWithPreset override did not return ok/data");

const overviewOverride = await services.adminApiAdapter.getOverviewWithPreset({ locale: "es" });
if (!overviewOverride || overviewOverride.ok !== true || !overviewOverride.data) throw new Error("getOverviewWithPreset override did not return ok/data");
// Default mode methods should delegate to the preset-based methods and return ok/data
const dashDefault = await services.adminApiAdapter.getDashboardDefault();
if (!dashDefault || dashDefault.ok !== true || !dashDefault.data) throw new Error("getDashboardDefault did not return ok/data");
if (dashDefault.ok !== dashWithPreset.ok) throw new Error("getDashboardDefault behavior diverged from getDashboardWithPreset");

const transDefault = await services.adminApiAdapter.getTranslationsDefault();
if (!transDefault || transDefault.ok !== true || !transDefault.data) throw new Error("getTranslationsDefault did not return ok/data");
if (transDefault.ok !== transWithPreset.ok) throw new Error("getTranslationsDefault behavior diverged from getTranslationsWithPreset");

const srcDefault = await services.adminApiAdapter.getSourcesDefault();
if (!srcDefault || srcDefault.ok !== true || !srcDefault.data) throw new Error("getSourcesDefault did not return ok/data");
if (srcDefault.ok !== srcWithPreset.ok) throw new Error("getSourcesDefault behavior diverged from getSourcesWithPreset");

const overviewDefault = await services.adminApiAdapter.getOverviewDefault();
if (!overviewDefault || overviewDefault.ok !== true || !overviewDefault.data) throw new Error("getOverviewDefault did not return ok/data");
if (overviewDefault.ok !== overviewWithPreset.ok) throw new Error("getOverviewDefault behavior diverged from getOverviewWithPreset");

// Default route-response helpers should map default bundles to route responses including meta.total
const dashDefaultRoute = await services.adminApiAdapter.getDashboardDefaultRouteResponse();
if (!dashDefaultRoute || dashDefaultRoute.ok !== true) throw new Error("getDashboardDefaultRouteResponse did not return ok:true");
if (typeof (dashDefaultRoute as any).meta?.total !== "number") throw new Error("getDashboardDefaultRouteResponse did not include meta.total");
if ((dashDefaultRoute as any).dashboard !== (dashDefaultBundle.dashboard as any)) throw new Error("getDashboardDefaultRouteResponse did not preserve nested dashboard envelope");

const transDefaultRoute = await services.adminApiAdapter.getTranslationsDefaultRouteResponse();
if (!transDefaultRoute || transDefaultRoute.ok !== true) throw new Error("getTranslationsDefaultRouteResponse did not return ok:true");
if (typeof (transDefaultRoute as any).meta?.total !== "number") throw new Error("getTranslationsDefaultRouteResponse did not include meta.total");
if ((transDefaultRoute as any).translations !== (transDefaultBundle.translations as any)) throw new Error("getTranslationsDefaultRouteResponse did not preserve nested translations envelope");

const srcDefaultRoute = await services.adminApiAdapter.getSourcesDefaultRouteResponse();
if (!srcDefaultRoute || srcDefaultRoute.ok !== true) throw new Error("getSourcesDefaultRouteResponse did not return ok:true");
if (typeof (srcDefaultRoute as any).meta?.total !== "number") throw new Error("getSourcesDefaultRouteResponse did not include meta.total");
if ((srcDefaultRoute as any).sources !== (srcDefaultBundle.sources as any)) throw new Error("getSourcesDefaultRouteResponse did not preserve nested sources envelope");

