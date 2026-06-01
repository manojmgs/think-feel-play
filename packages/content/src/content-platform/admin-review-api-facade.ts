import type { ContentQuery } from "./content-repository";
import { AdminContentReviewApplicationService } from "./admin-content-review-application-service";

export class AdminReviewApiFacade {
  constructor(private readonly adminReview: AdminContentReviewApplicationService) {}

  async getDashboard<TPayload = unknown>(query?: Partial<ContentQuery> & { currentSourceVersionId?: string }) {
    return this.adminReview.getReviewDashboardData<TPayload>(query);
  }

  async getTranslations<TPayload = unknown>(query?: Partial<ContentQuery> & { currentSourceVersionId?: string }) {
    return this.adminReview.getTranslationReviewData<TPayload>(query);
  }

  async getSources<TPayload = unknown>(query?: Partial<ContentQuery>) {
    return this.adminReview.getSourceReviewData<TPayload>(query);
  }

  async getOverview<TPayload = unknown>(query?: Partial<ContentQuery> & { currentSourceVersionId?: string }) {
    return this.adminReview.getAdminReviewOverview<TPayload>(query);
  }
}
