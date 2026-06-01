import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery, ContentRepository } from "./content-repository";

export class ContentReviewApplicationService {
  constructor(private readonly repository: ContentRepository) {}

  async getPendingReviewItems<TPayload = unknown>(
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    const q = { ...(query as ContentQuery), workflowState: "pending_review" } as ContentQuery;
    const items = await this.repository.find<TPayload>(q);
    return items.filter((it) => it.workflow.state === "pending_review");
  }

  async getApprovedPublishedItems<TPayload = unknown>(
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    const q = { ...(query as ContentQuery), publishedOnly: true } as ContentQuery;
    const items = await this.repository.find<TPayload>(q);
    return items;
  }

  async approveForPublication(versionId: string): Promise<void> {
    await this.repository.markVersionApproved(versionId);
    await this.repository.markVersionPublished(versionId);
  }

  async retirePublishedVersion(versionId: string): Promise<void> {
    await this.repository.markVersionRetired(versionId);
  }
}
