import type { ContentRepository } from "./content-repository";
import { ContentLifecycleService } from "./content-lifecycle-service";
import { ContentResolutionService } from "./content-resolution-service";
import { ContentService } from "./content-service";
import { ContentTranslationApplicationService } from "./content-translation-application-service";
import { ContentApplicationService } from "./content-application-service";
import { ContentReviewApplicationService } from "./content-review-application-service";
import { ContentTranslationReviewService } from "./content-translation-review-service";
import { AdminContentReviewApplicationService } from "./admin-content-review-application-service";
import { AdminReviewApiFacade } from "./admin-review-api-facade";
import { AdminReviewApiAdapter } from "./admin-review-api-adapter";

export interface ContentPlatformServices {
  repository: ContentRepository;
  lifecycle: ContentLifecycleService;
  content: ContentService;
  resolution: ContentResolutionService;
  translationApp: ContentTranslationApplicationService;
  application: ContentApplicationService;
  reviewApp: ContentReviewApplicationService;
  translationReview: ContentTranslationReviewService;
  adminReview: AdminContentReviewApplicationService;
  adminApi: AdminReviewApiFacade;
  adminApiAdapter: AdminReviewApiAdapter;
}

export function createContentPlatformServices(
  repository: ContentRepository,
): ContentPlatformServices {
  const lifecycle = new ContentLifecycleService(repository);
  const content = new ContentService(repository);
  const resolution = new ContentResolutionService(repository);

  const translationApp = new ContentTranslationApplicationService(lifecycle, resolution);
  const application = new ContentApplicationService(lifecycle, content, resolution, translationApp);
  const reviewApp = new ContentReviewApplicationService(repository);
  const translationReview = new ContentTranslationReviewService(repository);
  const adminReview = new AdminContentReviewApplicationService(reviewApp, translationReview);
  const adminApi = new AdminReviewApiFacade(adminReview);
  const adminApiAdapter = new AdminReviewApiAdapter(adminApi);

  return {
    repository,
    lifecycle,
    content,
    resolution,
    translationApp,
    reviewApp,
    translationReview,
    adminReview,
    adminApi,
    adminApiAdapter,
    application,
  };
}
