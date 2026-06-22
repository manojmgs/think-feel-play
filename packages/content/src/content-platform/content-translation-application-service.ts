import type { BaseContentEnvelope } from "./content-envelope";
import { ContentLifecycleService } from "./content-lifecycle-service";
import { ContentResolutionService } from "./content-resolution-service";

export class ContentTranslationApplicationService {
  constructor(
    private readonly lifecycle: ContentLifecycleService,
    private readonly resolution: ContentResolutionService,
  ) {}

  async submitTranslation<TPayload>(
    envelope: BaseContentEnvelope<TPayload>,
  ): Promise<void> {
    if (envelope.lineage.kind !== "translation") {
      throw new Error("Translation submission requires lineage.kind = 'translation'.");
    }

    if (!envelope.lineage.sourceVersionId) {
      throw new Error("Translation submission requires lineage.sourceVersionId.");
    }

    if (!envelope.translation?.sourceVersionId) {
      throw new Error("Translation submission requires translation.sourceVersionId.");
    }

    if (envelope.lineage.sourceVersionId !== envelope.translation.sourceVersionId) {
      throw new Error("Translation sourceVersionId mismatch between lineage and translation metadata.");
    }

    await this.lifecycle.createTranslation(envelope);
  }

  async resolvePublishedTranslation<TPayload>(
    rootId: string,
    preferredLocales: string[],
  ): Promise<BaseContentEnvelope<TPayload> | null> {
    return this.resolution.resolvePublishedByRootId<TPayload>(rootId, preferredLocales);
  }
}
