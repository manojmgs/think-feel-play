import type { ContentQuery } from "./content-repository";
import { AdminReviewApiFacade } from "./admin-review-api-facade";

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

  async getDashboard<TPayload = unknown>(input?: Record<string, unknown>) {
    const q = this.normalizeQuery(input);
    return this.api.getDashboard<TPayload>(q);
  }

  async getTranslations<TPayload = unknown>(input?: Record<string, unknown>) {
    const q = this.normalizeQuery(input);
    return this.api.getTranslations<TPayload>(q);
  }

  async getSources<TPayload = unknown>(input?: Record<string, unknown>) {
    const q = this.normalizeQuery(input);
    return this.api.getSources<TPayload>(q);
  }

  async getOverview<TPayload = unknown>(input?: Record<string, unknown>) {
    const q = this.normalizeQuery(input);
    return this.api.getOverview<TPayload>(q);
  }
}
