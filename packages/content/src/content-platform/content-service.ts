import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery, ContentRepository } from "./content-repository";
import type { ContentResolutionService } from "./content-resolution-service";

export class ContentService {
  constructor(private readonly repository: ContentRepository) {}

  isTranslationStale(envelope: BaseContentEnvelope, currentSourceVersionId: string): boolean {
    if (envelope.lineage.kind !== "translation") {
      return false;
    }

    return envelope.translation?.sourceVersionId !== currentSourceVersionId;
  }

  async getPublishedByRootId<TPayload = unknown>(
    rootId: string,
    locale?: string,
  ): Promise<BaseContentEnvelope<TPayload> | null> {
    const item = await this.repository.getLatestByRootId<TPayload>(rootId, locale);

    if (!item) {
      return null;
    }

    if (item.workflow.state !== "approved" || item.publication.state !== "published") {
      return null;
    }

    return item;
  }

  async findPublished<TPayload = unknown>(
    query: Omit<ContentQuery, "workflowState" | "publishedOnly">,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    return this.repository.find<TPayload>({
      ...query,
      publishedOnly: true,
    });
  }

  async findByModuleAndLocale<TPayload = unknown>(
    moduleId: string,
    locale: string,
    limit?: number,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    return this.repository.find<TPayload>({
      moduleId,
      locale,
      publishedOnly: true,
      limit,
    });
  }

  async findPublishedBySubSkill<TPayload = unknown>(
    moduleId: string,
    subSkillId: string,
    locale: string,
    limit?: number,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    return this.repository.find<TPayload>({
      moduleId,
      subSkillId,
      locale,
      publishedOnly: true,
      limit,
    });
  }

  async getPublishedByRootIdWithFallback<TPayload = unknown>(
    rootId: string,
    preferredLocales: string[],
    canonicalLocale: string,
    resolutionService: ContentResolutionService,
    currentSourceVersionId?: string,
  ): Promise<BaseContentEnvelope<TPayload> | null> {
    return resolutionService.resolvePublishedByRootIdWithCanonicalFallback<TPayload>(
      rootId,
      preferredLocales,
      canonicalLocale,
      currentSourceVersionId,
    );
  }

  async findPublishedWithCanonicalFallback<TPayload = unknown>(
    query: Omit<ContentQuery, "locale" | "workflowState" | "publishedOnly">,
    preferredLocales: string[],
    canonicalLocale: string,
    resolutionService: ContentResolutionService,
    currentSourceVersionId?: string,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    return resolutionService.findPublishedWithCanonicalFallback<TPayload>(
      query,
      preferredLocales,
      canonicalLocale,
      currentSourceVersionId,
    );
  }

  async findPublishedWithOverrideFallback<TPayload = unknown>(
    query: Omit<ContentQuery, "locale" | "workflowState" | "publishedOnly">,
    preferredLocales: string[],
    canonicalLocale: string,
    resolutionService: ContentResolutionService,
    ownerId?: string,
    currentSourceVersionId?: string,
  ): Promise<BaseContentEnvelope<TPayload> | null> {
    return resolutionService.resolvePublishedWithOverrideFallback<TPayload>(
      query,
      preferredLocales,
      canonicalLocale,
      ownerId,
      currentSourceVersionId,
    );
  }
}
