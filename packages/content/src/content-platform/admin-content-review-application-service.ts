import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery } from "./content-repository";
import * as reviewFacade from "./admin-content-review-facade";
import * as reviewShaping from "./admin-content-review-shaping";
import * as reviewSummary from "./admin-content-review-summary";
import { ContentReviewApplicationService } from "./content-review-application-service";
import { ContentTranslationReviewService } from "./content-translation-review-service";

export class AdminContentReviewApplicationService {
  constructor(
    private readonly reviewApp: ContentReviewApplicationService,
    private readonly translationReview: ContentTranslationReviewService,
  ) {}

  async getPendingSourceItems<TPayload = unknown>(
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    return this.reviewApp.getPendingReviewItems<TPayload>(query);
  }

  async getPendingTranslations<TPayload = unknown>(
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    return this.translationReview.getPendingTranslations<TPayload>(query);
  }

  async getPendingSourceItemsByModule<TPayload = unknown>(
    moduleId: string,
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    return this.getPendingSourceItems<TPayload>({ ...query, moduleId });
  }

  async getPendingTranslationsByModule<TPayload = unknown>(
    moduleId: string,
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    return this.getPendingTranslations<TPayload>({ ...query, moduleId });
  }

  async getApprovedPublishedTranslationsByLocale<TPayload = unknown>(
    locale: string,
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    return this.getApprovedPublishedTranslations<TPayload>({ ...query, locale });
  }

  async getApprovedPublishedTranslationsByModule<TPayload = unknown>(
    moduleId: string,
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    return this.getApprovedPublishedTranslations<TPayload>({ ...query, moduleId });
  }

  async getPendingTranslationsByOwner<TPayload = unknown>(
    ownerId: string,
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    return this.getPendingTranslations<TPayload>({ ...query, ownerId });
  }

  async getApprovedPublishedTranslations<TPayload = unknown>(
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]> {
    return this.translationReview.getApprovedTranslations<TPayload>(query);
  }

  async countPendingSourceItems(query?: Partial<ContentQuery>): Promise<number> {
    const items = await this.getPendingSourceItems(query);
    return items.length;
  }

  async countPendingTranslations(query?: Partial<ContentQuery>): Promise<number> {
    const items = await this.getPendingTranslations(query);
    return items.length;
  }

  async countApprovedPublishedTranslations(query?: Partial<ContentQuery>): Promise<number> {
    const items = await this.getApprovedPublishedTranslations(query);
    return items.length;
  }

  async getReviewDashboardData<TPayload = unknown>(
    query?: Partial<ContentQuery> & { currentSourceVersionId?: string },
  ) {
    return reviewFacade.getReviewDashboardData<TPayload>(this, query);
  }

  async getTranslationReviewData<TPayload = unknown>(
    query?: Partial<ContentQuery> & { currentSourceVersionId?: string },
  ) {
    return reviewFacade.getTranslationReviewData<TPayload>(this, query);
  }

  async getSourceReviewData<TPayload = unknown>(query?: Partial<ContentQuery>) {
    return reviewFacade.getSourceReviewData<TPayload>(this, query);
  }

  async getAdminReviewOverview<TPayload = unknown>(
    query?: Partial<ContentQuery> & { currentSourceVersionId?: string },
  ) {
    return reviewFacade.getAdminReviewOverview<TPayload>(this, query);
  }

  async approveAndPublishSource(versionId: string): Promise<void> {
    await this.reviewApp.approveForPublication(versionId);
  }

  async retireSource(versionId: string): Promise<void> {
    await this.reviewApp.retirePublishedVersion(versionId);
  }

  async approveAndPublishTranslations(versionIds: string[]): Promise<void> {
    for (const versionId of versionIds) {
      await this.approveAndPublishTranslation(versionId);
    }
  }

  async retireTranslations(versionIds: string[]): Promise<void> {
    for (const versionId of versionIds) {
      await this.retireTranslation(versionId);
    }
  }

  async approveAndPublishSources(versionIds: string[]): Promise<void> {
    for (const versionId of versionIds) {
      await this.approveAndPublishSource(versionId);
    }
  }

  async retireSources(versionIds: string[]): Promise<void> {
    for (const versionId of versionIds) {
      await this.retireSource(versionId);
    }
  }

  getStaleTranslations<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
    currentSourceVersionId?: string,
  ): BaseContentEnvelope<TPayload>[] {
    return reviewShaping.getStaleTranslations(
      items,
      (envelope, sourceVersionId) => this.translationReview.isTranslationCurrent(envelope, sourceVersionId),
      currentSourceVersionId,
    );
  }

  getCurrentTranslations<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
    currentSourceVersionId?: string,
  ): BaseContentEnvelope<TPayload>[] {
    return reviewShaping.getCurrentTranslations(
      items,
      (envelope, sourceVersionId) => this.translationReview.isTranslationCurrent(envelope, sourceVersionId),
      currentSourceVersionId,
    );
  }

  async approveAndPublishTranslation(versionId: string): Promise<void> {
    await this.translationReview.approveTranslation(versionId);
    await this.translationReview.publishTranslation(versionId);
  }

  countStaleTranslations<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
    currentSourceVersionId?: string,
  ): number {
    return reviewShaping.countStaleTranslations(
      items,
      (envelope, sourceVersionId) => this.translationReview.isTranslationCurrent(envelope, sourceVersionId),
      currentSourceVersionId,
    );
  }

  countCurrentTranslations<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
    currentSourceVersionId?: string,
  ): number {
    return reviewShaping.countCurrentTranslations(
      items,
      (envelope, sourceVersionId) => this.translationReview.isTranslationCurrent(envelope, sourceVersionId),
      currentSourceVersionId,
    );
  }

  takeFirstPendingSourceItems<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
    count: number,
  ): BaseContentEnvelope<TPayload>[] {
    return reviewShaping.takeFirstPendingSourceItems(items, count);
  }

  takeFirstPendingTranslations<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
    count: number,
  ): BaseContentEnvelope<TPayload>[] {
    return reviewShaping.takeFirstPendingTranslations(items, count);
  }

  paginateApprovedPublishedTranslations<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
    page: number,
    pageSize: number,
  ): BaseContentEnvelope<TPayload>[] {
    return reviewShaping.paginateApprovedPublishedTranslations(items, page, pageSize);
  }

  paginateStaleTranslations<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
    page: number,
    pageSize: number,
  ): BaseContentEnvelope<TPayload>[] {
    return reviewShaping.paginateStaleTranslations(items, page, pageSize);
  }

  buildPendingSourceModuleLabel(moduleId: string, count: number): string {
    return reviewSummary.buildPendingSourceModuleLabel(moduleId, count);
  }

  buildPendingTranslationLocaleLabel(locale: string, count: number): string {
    return reviewSummary.buildPendingTranslationLocaleLabel(locale, count);
  }

  buildApprovedTranslationModuleLabel(moduleId: string, count: number): string {
    return reviewSummary.buildApprovedTranslationModuleLabel(moduleId, count);
  }

  buildStaleTranslationSourceVersionLabel(sourceVersionId: string, count: number): string {
    return reviewSummary.buildStaleTranslationSourceVersionLabel(sourceVersionId, count);
  }

  buildGroupLabelsFromRecord(groups: Record<string, unknown[]>): string[] {
    return reviewSummary.buildGroupLabelsFromRecord(groups);
  }

  sortPendingSourceItemsByModuleThenId<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
  ): BaseContentEnvelope<TPayload>[] {
    return reviewShaping.sortPendingSourceItemsByModuleThenId(items);
  }

  sortPendingTranslationsByLocaleThenId<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
  ): BaseContentEnvelope<TPayload>[] {
    return reviewShaping.sortPendingTranslationsByLocaleThenId(items);
  }

  sortApprovedPublishedTranslationsByModuleThenLocale<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
  ): BaseContentEnvelope<TPayload>[] {
    return reviewShaping.sortApprovedPublishedTranslationsByModuleThenLocale(items);
  }

  sortStaleTranslationsBySourceVersionThenLocale<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
  ): BaseContentEnvelope<TPayload>[] {
    return reviewShaping.sortStaleTranslationsBySourceVersionThenLocale(items);
  }

  groupPendingSourceItemsByModule<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
  ): Record<string, BaseContentEnvelope<TPayload>[]> {
    return reviewShaping.groupPendingSourceItemsByModule(items);
  }

  groupPendingTranslationsByLocale<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
  ): Record<string, BaseContentEnvelope<TPayload>[]> {
    return reviewShaping.groupPendingTranslationsByLocale(items);
  }

  groupApprovedPublishedTranslationsByModule<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
  ): Record<string, BaseContentEnvelope<TPayload>[]> {
    return reviewShaping.groupApprovedPublishedTranslationsByModule(items);
  }

  groupStaleTranslationsBySourceVersion<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
  ): Record<string, BaseContentEnvelope<TPayload>[]> {
    return reviewShaping.groupStaleTranslationsBySourceVersion(items);
  }

  buildPendingSourceSummary<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
  ): { total: number; byModule: Record<string, number> } {
    return reviewSummary.buildPendingSourceSummary(items);
  }

  buildPendingTranslationSummary<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
  ): { total: number; byLocale: Record<string, number> } {
    return reviewSummary.buildPendingTranslationSummary(items);
  }

  buildApprovedTranslationSummary<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
  ): { total: number; byModule: Record<string, number> } {
    return reviewSummary.buildApprovedTranslationSummary(items);
  }

  buildStaleTranslationSummary<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
  ): { total: number; bySourceVersionId: Record<string, number> } {
    return reviewSummary.buildStaleTranslationSummary(items);
  }

  buildReviewDashboardSummary<TPayload = unknown>(input: {
    pendingSourceItems: BaseContentEnvelope<TPayload>[];
    pendingTranslations: BaseContentEnvelope<TPayload>[];
    approvedTranslations: BaseContentEnvelope<TPayload>[];
    staleTranslations: BaseContentEnvelope<TPayload>[];
    currentSourceVersionId?: string;
  }) {
    return reviewFacade.buildReviewDashboardSummary(this, input);
  }

  buildReviewDashboardDataBundle<TPayload = unknown>(input: {
    pendingSourceItems: BaseContentEnvelope<TPayload>[];
    pendingTranslations: BaseContentEnvelope<TPayload>[];
    approvedTranslations: BaseContentEnvelope<TPayload>[];
    staleTranslations: BaseContentEnvelope<TPayload>[];
    currentSourceVersionId?: string;
  }) {
    return reviewFacade.buildReviewDashboardDataBundle(this, input);
  }

  buildPendingSourceRows<TPayload = unknown>(items: BaseContentEnvelope<TPayload>[]) {
    return reviewShaping.buildPendingSourceRows(items);
  }

  buildPendingTranslationRows<TPayload = unknown>(items: BaseContentEnvelope<TPayload>[]) {
    return reviewShaping.buildPendingTranslationRows(items);
  }

  buildApprovedTranslationRows<TPayload = unknown>(items: BaseContentEnvelope<TPayload>[]) {
    return reviewShaping.buildApprovedTranslationRows(items);
  }

  buildStaleTranslationRows<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
    currentSourceVersionId?: string,
  ) {
    return reviewShaping.buildStaleTranslationRows(
      items,
      (envelope, sourceVersionId) => this.translationReview.isTranslationCurrent(envelope, sourceVersionId),
      currentSourceVersionId,
    );
  }

  buildApproveTranslationResult(versionId: string) {
    return { versionId, action: "approveTranslation", success: true } as const;
  }

  buildPublishTranslationResult(versionId: string) {
    return { versionId, action: "publishTranslation", success: true } as const;
  }

  buildRetireTranslationResult(versionId: string) {
    return { versionId, action: "retireTranslation", success: true } as const;
  }

  buildApproveSourceResult(versionId: string) {
    return { versionId, action: "approveSource", success: true } as const;
  }

  buildRetireSourceResult(versionId: string) {
    return { versionId, action: "retireSource", success: true } as const;
  }

  buildBulkApproveTranslationResult(versionIds: string[]) {
    return {
      total: versionIds.length,
      success: true,
      items: versionIds.map((versionId) => ({ versionId, action: "approveTranslation" })),
    } as const;
  }

  buildBulkRetireTranslationResult(versionIds: string[]) {
    return {
      total: versionIds.length,
      success: true,
      items: versionIds.map((versionId) => ({ versionId, action: "retireTranslation" })),
    } as const;
  }

  buildBulkApproveSourceResult(versionIds: string[]) {
    return {
      total: versionIds.length,
      success: true,
      items: versionIds.map((versionId) => ({ versionId, action: "approveSource" })),
    } as const;
  }

  buildBulkRetireSourceResult(versionIds: string[]) {
    return {
      total: versionIds.length,
      success: true,
      items: versionIds.map((versionId) => ({ versionId, action: "retireSource" })),
    } as const;
  }

  async retireTranslation(versionId: string): Promise<void> {
    await this.translationReview.retireTranslation(versionId);
  }
}