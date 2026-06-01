import {
  toDashboardRouteResponse,
  toTranslationsRouteResponse,
  toSourcesRouteResponse,
  toSafeDashboardRouteResponse,
  toSafeTranslationsRouteResponse,
  toSafeSourcesRouteResponse,
  toDashboardRouteResponseWithMeta,
  toTranslationsRouteResponseWithMeta,
  toSourcesRouteResponseWithMeta,
} from "./admin-review-route-contracts";

const dashboardOk = { ok: true, data: { summary: { total: 1 } } } as const;
const overviewOk = { ok: true, data: { reviewDashboard: { pending: 1 } } } as const;

const dashboardBundle = { dashboard: dashboardOk, overview: overviewOk };
const dashboardResp = toDashboardRouteResponse(dashboardBundle as any);
if (dashboardResp.ok !== dashboardBundle.dashboard.ok) throw new Error("dashboard ok not derived from nested envelope");
if (dashboardResp.dashboard !== dashboardBundle.dashboard) throw new Error("dashboard data was reimplemented");
if (dashboardResp.overview !== dashboardBundle.overview) throw new Error("overview data was reimplemented");

const translationsOk = { ok: true, data: { pendingTranslations: [] } } as const;
const translationsBundle = { translations: translationsOk, overview: overviewOk };
const translationsResp = toTranslationsRouteResponse(translationsBundle as any);
if (translationsResp.ok !== translationsBundle.translations.ok) throw new Error("translations ok not derived from nested envelope");
if (translationsResp.translations !== translationsBundle.translations) throw new Error("translations data was reimplemented");
if (translationsResp.overview !== translationsBundle.overview) throw new Error("overview data was reimplemented");

const sourcesOk = { ok: true, data: { pendingSources: [] } } as const;
const sourcesBundle = { sources: sourcesOk, overview: overviewOk };
const sourcesResp = toSourcesRouteResponse(sourcesBundle as any);
if (sourcesResp.ok !== sourcesBundle.sources.ok) throw new Error("sources ok not derived from nested envelope");
if (sourcesResp.sources !== sourcesBundle.sources) throw new Error("sources data was reimplemented");
if (sourcesResp.overview !== sourcesBundle.overview) throw new Error("overview data was reimplemented");

// error derivation
const dashboardErr = { ok: false, error: { message: "boom" } } as const;
const dashboardBundleErr = { dashboard: dashboardErr, overview: overviewOk };
const dashboardRespErr = toDashboardRouteResponse(dashboardBundleErr as any);
if (dashboardRespErr.ok !== dashboardBundleErr.dashboard.ok) throw new Error("dashboard error ok not preserved");
if (dashboardRespErr.dashboard !== dashboardBundleErr.dashboard) throw new Error("dashboard error envelope was reimplemented");

// safe mapper: success => ok: true
const dashboardSafeOk = toSafeDashboardRouteResponse(dashboardBundle as any);
if (dashboardSafeOk.ok !== true) throw new Error("toSafeDashboardRouteResponse did not map success to ok:true");

const translationsSafeOk = toSafeTranslationsRouteResponse(translationsBundle as any);
if (translationsSafeOk.ok !== true) throw new Error("toSafeTranslationsRouteResponse did not map success to ok:true");

const sourcesSafeOk = toSafeSourcesRouteResponse(sourcesBundle as any);
if (sourcesSafeOk.ok !== true) throw new Error("toSafeSourcesRouteResponse did not map success to ok:true");

// safe mapper: passing an error envelope => ok: false
const translationsErr = { ok: false, error: { message: "boom" } } as const;
const sourcesErr = { ok: false, error: { message: "boom" } } as const;

const dashboardSafeErr = toSafeDashboardRouteResponse(dashboardErr as any);
if (dashboardSafeErr.ok !== false) throw new Error("toSafeDashboardRouteResponse did not map error to ok:false");

const translationsSafeErr = toSafeTranslationsRouteResponse(translationsErr as any);
if (translationsSafeErr.ok !== false) throw new Error("toSafeTranslationsRouteResponse did not map error to ok:false");

const sourcesSafeErr = toSafeSourcesRouteResponse(sourcesErr as any);
if (sourcesSafeErr.ok !== false) throw new Error("toSafeSourcesRouteResponse did not map error to ok:false");

// with-meta variants
const dashboardBundleWithCounts = {
  dashboard: { ok: true, data: { summary: { counts: { pendingSourceCount: 5 } } } } as const,
  overview: overviewOk,
};
const dashboardWithMeta = toDashboardRouteResponseWithMeta(dashboardBundleWithCounts as any);
if ((dashboardWithMeta as any).meta?.total !== 5) throw new Error("toDashboardRouteResponseWithMeta did not attach meta.total");
if (dashboardWithMeta.dashboard !== dashboardBundleWithCounts.dashboard) throw new Error("toDashboardRouteResponseWithMeta altered dashboard shape");

const translationsBundleWithTotal = {
  translations: { ok: true, data: { pendingTranslations: { total: 7 } } } as const,
  overview: overviewOk,
};
const translationsWithMeta = toTranslationsRouteResponseWithMeta(translationsBundleWithTotal as any);
if ((translationsWithMeta as any).meta?.total !== 7) throw new Error("toTranslationsRouteResponseWithMeta did not attach meta.total");
if (translationsWithMeta.translations !== translationsBundleWithTotal.translations) throw new Error("toTranslationsRouteResponseWithMeta altered translations shape");

const sourcesBundleWithTotal = {
  sources: { ok: true, data: { pendingSources: { total: 9 } } } as const,
  overview: overviewOk,
};
const sourcesWithMeta = toSourcesRouteResponseWithMeta(sourcesBundleWithTotal as any);
if ((sourcesWithMeta as any).meta?.total !== 9) throw new Error("toSourcesRouteResponseWithMeta did not attach meta.total");
if (sourcesWithMeta.sources !== sourcesBundleWithTotal.sources) throw new Error("toSourcesRouteResponseWithMeta altered sources shape");

void 0;
