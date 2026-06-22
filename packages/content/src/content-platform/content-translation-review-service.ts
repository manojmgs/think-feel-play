import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery, ContentRepository } from "./content-repository";

export class ContentTranslationReviewService {
  constructor(private readonly repository: ContentRepository) {}

  async getPendingTranslations<TPayload = unknown>(
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    const q = { ...(query as ContentQuery), workflowState: "pending_review" } as ContentQuery;
    return this.repository.find<TPayload>(q);
  }

  async getApprovedTranslations<TPayload = unknown>(
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    const q = { ...(query as ContentQuery), publishedOnly: true } as ContentQuery;
    return this.repository.find<TPayload>(q);
  }

  isTranslationCurrent<TPayload = unknown>(
    envelope: BaseContentEnvelope<TPayload>,
    currentSourceVersionId?: string,
  ): boolean {
    if (envelope.lineage.kind !== "translation") return true;
    if (!currentSourceVersionId) return true;
    return envelope.translation?.sourceVersionId === currentSourceVersionId;
  }

  isTranslationStale<TPayload = unknown>(
    envelope: BaseContentEnvelope<TPayload>,
    currentSourceVersionId?: string,
  ): boolean {
    return !this.isTranslationCurrent(envelope, currentSourceVersionId);
  }

  async approveTranslation(versionId: string): Promise<void> {
    await this.repository.markVersionApproved(versionId);
  }

  async publishTranslation(versionId: string): Promise<void> {
    await this.repository.markVersionPublished(versionId);
  }

  async retireTranslation(versionId: string): Promise<void> {
    await this.repository.markVersionRetired(versionId);
  }
}
