import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery } from "./content-repository";
import { ContentLifecycleService } from "./content-lifecycle-service";
import { ContentService } from "./content-service";
import { ContentResolutionService } from "./content-resolution-service";
import { ContentTranslationApplicationService } from "./content-translation-application-service";

export class ContentApplicationService {
  constructor(
    private readonly lifecycle: ContentLifecycleService,
    private readonly content: ContentService,
    private readonly resolution: ContentResolutionService,
    private readonly translationApp: ContentTranslationApplicationService,
  ) {}

  async createSourceContent<TPayload>(envelope: BaseContentEnvelope<TPayload>): Promise<void> {
    return this.lifecycle.createSource(envelope);
  }

  async createTranslationContent<TPayload>(envelope: BaseContentEnvelope<TPayload>): Promise<void> {
    return this.translationApp.submitTranslation(envelope);
  }

  async createOverrideContent<TPayload>(envelope: BaseContentEnvelope<TPayload>): Promise<void> {
    return this.lifecycle.createOverride(envelope);
  }

  async getPublishedByRootId<TPayload = unknown>(
    rootId: string,
    locale?: string,
  ): Promise<BaseContentEnvelope<TPayload> | null> {
    return this.content.getPublishedByRootId(rootId, locale);
  }

  async getPublishedByRootIdWithFallback<TPayload = unknown>(
    rootId: string,
    preferredLocales: string[],
    canonicalLocale: string,
    currentSourceVersionId?: string,
  ): Promise<BaseContentEnvelope<TPayload> | null> {
    return this.content.getPublishedByRootIdWithFallback<TPayload>(
      rootId,
      preferredLocales,
      canonicalLocale,
      this.resolution,
      currentSourceVersionId,
    );
  }

  async findPublishedWithCanonicalFallback<TPayload = unknown>(
    query: Omit<ContentQuery, "locale" | "workflowState" | "publishedOnly">,
    preferredLocales: string[],
    canonicalLocale: string,
    currentSourceVersionId?: string,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    return this.content.findPublishedWithCanonicalFallback<TPayload>(
      query,
      preferredLocales,
      canonicalLocale,
      this.resolution,
      currentSourceVersionId,
    );
  }

  async findPublishedWithOverrideFallback<TPayload = unknown>(
    query: Omit<ContentQuery, "locale" | "workflowState" | "publishedOnly">,
    preferredLocales: string[],
    canonicalLocale: string,
    ownerId?: string,
    currentSourceVersionId?: string,
  ): Promise<BaseContentEnvelope<TPayload> | null> {
    return this.content.findPublishedWithOverrideFallback<TPayload>(
      query,
      preferredLocales,
      canonicalLocale,
      this.resolution,
      ownerId,
      currentSourceVersionId,
    );
  }
}
