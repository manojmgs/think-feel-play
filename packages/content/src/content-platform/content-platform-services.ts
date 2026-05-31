import type { ContentRepository } from "./content-repository";
import { ContentLifecycleService } from "./content-lifecycle-service";
import { ContentResolutionService } from "./content-resolution-service";
import { ContentService } from "./content-service";

export interface ContentPlatformServices {
  repository: ContentRepository;
  lifecycle: ContentLifecycleService;
  content: ContentService;
  resolution: ContentResolutionService;
}

export function createContentPlatformServices(
  repository: ContentRepository,
): ContentPlatformServices {
  return {
    repository,
    lifecycle: new ContentLifecycleService(repository),
    content: new ContentService(repository),
    resolution: new ContentResolutionService(repository),
  };
}
