import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentRepository } from "./content-repository";

export class ContentLifecycleService {
  constructor(private readonly repository: ContentRepository) {}

  async createSource<TPayload>(envelope: BaseContentEnvelope<TPayload>): Promise<void> {
    if (envelope.lineage.kind !== "source") {
      throw new Error("Source content must use lineage.kind = 'source'.");
    }

    if (envelope.locale !== envelope.canonicalLocale) {
      throw new Error("Source content locale must equal canonicalLocale.");
    }

    await this.repository.createRootAndVersion(envelope);
  }

  async createTranslation<TPayload>(envelope: BaseContentEnvelope<TPayload>): Promise<void> {
    if (envelope.lineage.kind !== "translation") {
      throw new Error("Translation content must use lineage.kind = 'translation'.");
    }

    if (!envelope.lineage.sourceVersionId) {
      throw new Error("Translation content requires lineage.sourceVersionId.");
    }

    if (!envelope.translation?.completeness) {
      throw new Error("Translation content requires translation.completeness.");
    }

    if (envelope.locale === envelope.canonicalLocale) {
      throw new Error("Translation locale must differ from canonicalLocale.");
    }

    await this.repository.createVersion(envelope);
  }

  async createOverride<TPayload>(envelope: BaseContentEnvelope<TPayload>): Promise<void> {
    if (envelope.lineage.kind !== "override") {
      throw new Error("Override content must use lineage.kind = 'override'.");
    }

    if (!envelope.baseRootId) {
      throw new Error("Override content requires baseRootId.");
    }

    if (!envelope.lineage.overrideOfVersionId) {
      throw new Error("Override content requires lineage.overrideOfVersionId.");
    }

    if (envelope.rootId === envelope.baseRootId) {
      throw new Error("Override content must use a new rootId different from baseRootId.");
    }

    await this.repository.createRootAndVersion(envelope);
  }

  async createRevision<TPayload>(envelope: BaseContentEnvelope<TPayload>): Promise<void> {
    if (envelope.lineage.kind !== "revision") {
      throw new Error("Revision content must use lineage.kind = 'revision'.");
    }

    if (!envelope.lineage.parentVersionId) {
      throw new Error("Revision content requires lineage.parentVersionId.");
    }

    await this.repository.createVersion(envelope);
  }
}
