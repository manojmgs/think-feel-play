import type { ContentQuery } from "./content-repository";
import { AdminReviewApiFacade } from "./admin-review-api-facade";
import {
  toDashboardRouteResponseWithMeta,
  toTranslationsRouteResponseWithMeta,
  toSourcesRouteResponseWithMeta,
} from "./admin-review-route-contracts";

export class AdminReviewApiAdapter {
  constructor(private readonly api: AdminReviewApiFacade) {}

  normalizeQuery(input?: Record<string, unknown> | (Partial<ContentQuery> & { currentSourceVersionId?: string })) {
    if (!input) return {};
    const out: Partial<ContentQuery> & { currentSourceVersionId?: string } = {};
    const anyIn = input as any;
    if (anyIn.moduleId) out.moduleId = anyIn.moduleId;
    if (anyIn.locale) out.locale = anyIn.locale;
    if (anyIn.ownerId) out.ownerId = anyIn.ownerId;
    if (anyIn.currentSourceVersionId) out.currentSourceVersionId = anyIn.currentSourceVersionId;
    return out;
  }

  buildDashboardQueryPreset() {
    return { locale: "en" } as const;
  }

  buildTranslationReviewQueryPreset() {
    return { locale: "en" } as const;
  }

  buildSourceReviewQueryPreset() {
    return { locale: "en" } as const;
  }

  buildOverviewQueryPreset() {
    return { locale: "en" } as const;
  }

  async getDashboard<TPayload = unknown>(input?: Record<string, unknown>) {
    const q = this.normalizeQuery(input);
    return this.api.getDashboard<TPayload>(q);
  }

  async getDashboardWithPreset<TPayload = unknown>(input?: Record<string, unknown>) {
    const preset = this.buildDashboardQueryPreset();
    const merged = { ...preset, ...(input || {}) } as Record<string, unknown>;
    return this.getDashboardResponse<TPayload>(merged);
  }

  async getTranslations<TPayload = unknown>(input?: Record<string, unknown>) {
    const q = this.normalizeQuery(input);
    return this.api.getTranslations<TPayload>(q);
  }

  async getTranslationsWithPreset<TPayload = unknown>(input?: Record<string, unknown>) {
    const preset = this.buildTranslationReviewQueryPreset();
    const merged = { ...preset, ...(input || {}) } as Record<string, unknown>;
    return this.getTranslationsResponse<TPayload>(merged);
  }

  async getSources<TPayload = unknown>(input?: Record<string, unknown>) {
    const q = this.normalizeQuery(input);
    return this.api.getSources<TPayload>(q);
  }

  async getSourcesWithPreset<TPayload = unknown>(input?: Record<string, unknown>) {
    const preset = this.buildSourceReviewQueryPreset();
    const merged = { ...preset, ...(input || {}) } as Record<string, unknown>;
    return this.getSourcesResponse<TPayload>(merged);
  }

  async getOverview<TPayload = unknown>(input?: Record<string, unknown>) {
    const q = this.normalizeQuery(input);
    return this.api.getOverview<TPayload>(q);
  }

  async getOverviewWithPreset<TPayload = unknown>(input?: Record<string, unknown>) {
    const preset = this.buildOverviewQueryPreset();
    const merged = { ...preset, ...(input || {}) } as Record<string, unknown>;
    return this.getOverviewResponse<TPayload>(merged);
  }

  async getDashboardDefault<TPayload = unknown>() {
    const preset = this.buildDashboardQueryPreset();
    return this.getDashboardWithPreset<TPayload>(preset as unknown as Record<string, unknown>);
  }

  async getTranslationsDefault<TPayload = unknown>() {
    const preset = this.buildTranslationReviewQueryPreset();
    return this.getTranslationsWithPreset<TPayload>(preset as unknown as Record<string, unknown>);
  }

  async getSourcesDefault<TPayload = unknown>() {
    const preset = this.buildSourceReviewQueryPreset();
    return this.getSourcesWithPreset<TPayload>(preset as unknown as Record<string, unknown>);
  }

  async getOverviewDefault<TPayload = unknown>() {
    const preset = this.buildOverviewQueryPreset();
    return this.getOverviewWithPreset<TPayload>(preset as unknown as Record<string, unknown>);
  }

  buildDashboardResponse<TPayload = unknown>(data: TPayload) {
    return { ok: true, data } as { ok: true; data: TPayload };
  }

  buildTranslationsResponse<TPayload = unknown>(data: TPayload) {
    return { ok: true, data } as { ok: true; data: TPayload };
  }

  buildSourcesResponse<TPayload = unknown>(data: TPayload) {
    return { ok: true, data } as { ok: true; data: TPayload };
  }

  buildOverviewResponse<TPayload = unknown>(data: TPayload) {
    return { ok: true, data } as { ok: true; data: TPayload };
  }

  buildSuccessEnvelope<T = unknown>(data: T) {
    return { ok: true, data } as { ok: true; data: T };
  }

  buildErrorEnvelope(message: string) {
    return { ok: false, error: { message } } as { ok: false; error: { message: string } };
  }

  async safeGetDashboard<TPayload = unknown>(input?: Record<string, unknown>) {
    try {
      const resp = await this.getDashboardResponse<TPayload>(input);
      return this.buildSuccessEnvelope(resp.data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return this.buildErrorEnvelope(msg);
    }
  }

  async safeGetTranslations<TPayload = unknown>(input?: Record<string, unknown>) {
    try {
      const resp = await this.getTranslationsResponse<TPayload>(input);
      return this.buildSuccessEnvelope(resp.data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return this.buildErrorEnvelope(msg);
    }
  }

  async safeGetSources<TPayload = unknown>(input?: Record<string, unknown>) {
    try {
      const resp = await this.getSourcesResponse<TPayload>(input);
      return this.buildSuccessEnvelope(resp.data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return this.buildErrorEnvelope(msg);
    }
  }

  async safeGetOverview<TPayload = unknown>(input?: Record<string, unknown>) {
    try {
      const resp = await this.getOverviewResponse<TPayload>(input);
      return this.buildSuccessEnvelope(resp.data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return this.buildErrorEnvelope(msg);
    }
  }

  async getDashboardBundle<TPayload = unknown>(input?: Record<string, unknown>) {
    const dashboard = await this.safeGetDashboard<TPayload>(input);
    const overview = await this.safeGetOverview<TPayload>(input);
    return { dashboard, overview };
  }

  async getTranslationsBundle<TPayload = unknown>(input?: Record<string, unknown>) {
    const translations = await this.safeGetTranslations<TPayload>(input);
    const overview = await this.safeGetOverview<TPayload>(input);
    return { translations, overview };
  }

  async getSourcesBundle<TPayload = unknown>(input?: Record<string, unknown>) {
    const sources = await this.safeGetSources<TPayload>(input);
    const overview = await this.safeGetOverview<TPayload>(input);
    return { sources, overview };
  }

  async getDashboardResponse<TPayload = unknown>(input?: Record<string, unknown>) {
    const q = this.normalizeQuery(input);
    const data = await this.getDashboard<TPayload>(q);
    return this.buildDashboardResponse<TPayload>(data as unknown as TPayload);
  }

  async getDashboardDefaultBundle<TPayload = unknown>() {
    const preset = this.buildDashboardQueryPreset();
    return this.getDashboardBundle<TPayload>(preset as unknown as Record<string, unknown>);
  }

  async getTranslationsResponse<TPayload = unknown>(input?: Record<string, unknown>) {
    const q = this.normalizeQuery(input);
    const data = await this.getTranslations<TPayload>(q);
    return this.buildTranslationsResponse<TPayload>(data as unknown as TPayload);
  }

  async getTranslationsDefaultBundle<TPayload = unknown>() {
    const preset = this.buildTranslationReviewQueryPreset();
    return this.getTranslationsBundle<TPayload>(preset as unknown as Record<string, unknown>);
  }

  async getSourcesResponse<TPayload = unknown>(input?: Record<string, unknown>) {
    const q = this.normalizeQuery(input);
    const data = await this.getSources<TPayload>(q);
    return this.buildSourcesResponse<TPayload>(data as unknown as TPayload);
  }

  async getSourcesDefaultBundle<TPayload = unknown>() {
    const preset = this.buildSourceReviewQueryPreset();
    return this.getSourcesBundle<TPayload>(preset as unknown as Record<string, unknown>);
  }

  async getOverviewResponse<TPayload = unknown>(input?: Record<string, unknown>) {
    const q = this.normalizeQuery(input);
    const data = await this.getOverview<TPayload>(q);
    return this.buildOverviewResponse<TPayload>(data as unknown as TPayload);
  }

  async getDashboardDefaultRouteResponse<TPayload = unknown>() {
    const bundle = await this.getDashboardDefaultBundle<TPayload>();
    return toDashboardRouteResponseWithMeta<TPayload, TPayload>(bundle as any);
  }

  async getTranslationsDefaultRouteResponse<TPayload = unknown>() {
    const bundle = await this.getTranslationsDefaultBundle<TPayload>();
    return toTranslationsRouteResponseWithMeta<TPayload, TPayload>(bundle as any);
  }

  async getSourcesDefaultRouteResponse<TPayload = unknown>() {
    const bundle = await this.getSourcesDefaultBundle<TPayload>();
    return toSourcesRouteResponseWithMeta<TPayload, TPayload>(bundle as any);
  }
}
