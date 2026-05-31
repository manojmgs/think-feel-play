import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery, ContentRepository } from "./content-repository";

export class ContentResolutionService {
  constructor(private readonly repository: ContentRepository) {}

  private isStaleTranslation<TPayload = unknown>(
    item: BaseContentEnvelope<TPayload>,
    currentSourceVersionId?: string,
  ): boolean {
    if (!currentSourceVersionId || item.lineage.kind !== "translation") {
      return false;
    }

    return item.translation?.sourceVersionId !== currentSourceVersionId;
  }

  async resolvePublishedByRootId<TPayload = unknown>(
    rootId: string,
    preferredLocales: string[],
  ): Promise<BaseContentEnvelope<TPayload> | null> {
    for (const locale of preferredLocales) {
      const item = await this.repository.getLatestByRootId<TPayload>(rootId, locale);

      if (!item) {
        continue;
      }

      if (item.workflow.state === "approved" && item.publication.state === "published") {
        return item;
      }
    }

    return null;
  }

  async resolvePublishedByRootIdWithCanonicalFallback<TPayload = unknown>(
    rootId: string,
    preferredLocales: string[],
    canonicalLocale: string,
    currentSourceVersionId?: string,
  ): Promise<BaseContentEnvelope<TPayload> | null> {
    const tried = new Set<string>();

    for (const locale of preferredLocales) {
      if (tried.has(locale)) continue;
      tried.add(locale);

      const item = await this.repository.getLatestByRootId<TPayload>(rootId, locale);

      if (!item) {
        continue;
      }

      if (this.isStaleTranslation(item, currentSourceVersionId)) {
        continue;
      }

      if (item.workflow.state === "approved" && item.publication.state === "published") {
        return item;
      }
    }

    if (!tried.has(canonicalLocale)) {
      const item = await this.repository.getLatestByRootId<TPayload>(rootId, canonicalLocale);

      if (
        item &&
        !this.isStaleTranslation(item, currentSourceVersionId) &&
        item.workflow.state === "approved" &&
        item.publication.state === "published"
      ) {
        return item;
      }
    }

    return null;
  }

  async findPublishedWithFallback<TPayload = unknown>(
    query: Omit<ContentQuery, "locale" | "workflowState" | "publishedOnly">,
    preferredLocales: string[],
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    for (const locale of preferredLocales) {
      const items = await this.repository.find<TPayload>({
        ...query,
        locale,
        publishedOnly: true,
      });

      if (items.length > 0) {
        return items;
      }
    }

    return [];
  }

  async findPublishedWithCanonicalFallback<TPayload = unknown>(
    query: Omit<ContentQuery, "locale" | "workflowState" | "publishedOnly">,
    preferredLocales: string[],
    canonicalLocale: string,
    currentSourceVersionId?: string,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    const tried = new Set<string>();

    for (const locale of preferredLocales) {
      if (tried.has(locale)) {
        continue;
      }

      tried.add(locale);

      const items = await this.repository.find<TPayload>({
        ...query,
        locale,
        publishedOnly: true,
      });

      const filteredItems = this.filterOutStaleTranslations(items, currentSourceVersionId);

      if (filteredItems.length > 0) {
        return filteredItems;
      }
    }

    if (!tried.has(canonicalLocale)) {
      const items = await this.repository.find<TPayload>({
        ...query,
        locale: canonicalLocale,
        publishedOnly: true,
      });

      const filteredItems = this.filterOutStaleTranslations(items, currentSourceVersionId);

      if (filteredItems.length > 0) {
        return filteredItems;
      }
    }

    return [];
  }

  filterOutStaleTranslations<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
    currentSourceVersionId?: string,
  ): BaseContentEnvelope<TPayload>[] {
    if (!currentSourceVersionId) {
      return items;
    }

    return items.filter(
      (item) =>
        item.lineage.kind !== "translation" ||
        item.translation?.sourceVersionId === currentSourceVersionId,
    );
  }

  async resolvePublishedWithOverrideFallback<TPayload = unknown>(
    query: Omit<ContentQuery, "locale" | "workflowState" | "publishedOnly">,
    preferredLocales: string[],
    canonicalLocale: string,
    ownerId?: string,
    currentSourceVersionId?: string,
  ): Promise<BaseContentEnvelope<TPayload> | null> {
    const attemptLayer = async (
      queryInput: Omit<ContentQuery, "locale" | "workflowState" | "publishedOnly">,
    ): Promise<BaseContentEnvelope<TPayload> | null> => {
      const tried = new Set<string>();

      for (const locale of [...preferredLocales, canonicalLocale]) {
        if (tried.has(locale)) {
          continue;
        }

        tried.add(locale);

        const items = await this.repository.find<TPayload>({
          ...queryInput,
          locale,
          publishedOnly: true,
        });

        const filteredItems = this.filterOutStaleTranslations(items, currentSourceVersionId);

        if (filteredItems.length > 0) {
          return filteredItems[0];
        }
      }

      return null;
    };

    if (ownerId) {
      const ownerItem = await attemptLayer({
        ...query,
        ownerId,
      });

      if (ownerItem) {
        return ownerItem;
      }
    }

    const platformItem = await attemptLayer({
      ...query,
      ownerId: undefined,
      visibility: "public",
    });

    return platformItem;
  }
}
