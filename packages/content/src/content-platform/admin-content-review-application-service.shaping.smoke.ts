import { assertSequence, createAdminContentReviewSmokeContext, createEnvelope } from "./admin-content-review-application-service.smoke.shared";

const context = createAdminContentReviewSmokeContext();
const { services } = context;

const currentSourceVersionId = "source-v1";
const currentTranslation = createEnvelope("tr_current", true, currentSourceVersionId, "approved", "published");
const staleTranslation = createEnvelope("tr_stale", true, "source-v0", "approved", "published");
const sourceItem = createEnvelope("src_1", false, undefined, "approved", "published");

const staleTranslations = services.adminReview.getStaleTranslations(
  [currentTranslation, staleTranslation, sourceItem],
  currentSourceVersionId,
);
if (staleTranslations.length !== 1 || staleTranslations[0].id !== "tr_stale") {
  throw new Error("getStaleTranslations did not filter stale translations correctly");
}

const currentTranslations = services.adminReview.getCurrentTranslations(
  [currentTranslation, staleTranslation, sourceItem],
  currentSourceVersionId,
);
if (currentTranslations.length !== 1 || currentTranslations[0].id !== "tr_current") {
  throw new Error("getCurrentTranslations did not filter current translations correctly");
}
const staleTranslationCount = await services.adminReview.countStaleTranslations(
  [currentTranslation, staleTranslation, sourceItem],
  currentSourceVersionId,
);
if (staleTranslationCount !== 1) throw new Error("countStaleTranslations did not return expected count");
const currentTranslationCount = await services.adminReview.countCurrentTranslations(
  [currentTranslation, staleTranslation, sourceItem],
  currentSourceVersionId,
);
if (currentTranslationCount !== 1) throw new Error("countCurrentTranslations did not return expected count");

const pendingSourceSortInput = [
  { ...createEnvelope("s2", false), moduleId: "module-b" },
  { ...createEnvelope("s3", false), moduleId: "module-a" },
  { ...createEnvelope("s1", false), moduleId: "module-a" },
];
const pendingSourceSortSnapshot = pendingSourceSortInput.map((item) => item.id);
const pendingSourceSortResult = services.adminReview.sortPendingSourceItemsByModuleThenId(pendingSourceSortInput);
if (pendingSourceSortResult === pendingSourceSortInput) throw new Error("sortPendingSourceItemsByModuleThenId mutated input reference");
assertSequence(pendingSourceSortInput.map((item) => item.id), pendingSourceSortSnapshot, "sortPendingSourceItemsByModuleThenId mutated input order");
assertSequence(pendingSourceSortResult.map((item) => item.id), ["s1", "s3", "s2"], "sortPendingSourceItemsByModuleThenId did not sort deterministically");

const pendingTranslationSortInput = [
  { ...createEnvelope("t2", true, "source-v1"), locale: "en" },
  { ...createEnvelope("t1", true, "source-v1"), locale: "es" },
  { ...createEnvelope("t3", true, "source-v1"), locale: "en" },
];
const pendingTranslationSortSnapshot = pendingTranslationSortInput.map((item) => item.id);
const pendingTranslationSortResult = services.adminReview.sortPendingTranslationsByLocaleThenId(pendingTranslationSortInput);
if (pendingTranslationSortResult === pendingTranslationSortInput) throw new Error("sortPendingTranslationsByLocaleThenId mutated input reference");
assertSequence(pendingTranslationSortInput.map((item) => item.id), pendingTranslationSortSnapshot, "sortPendingTranslationsByLocaleThenId mutated input order");
assertSequence(pendingTranslationSortResult.map((item) => item.id), ["t2", "t3", "t1"], "sortPendingTranslationsByLocaleThenId did not sort deterministically");

const approvedPublishedSortInput = [
  { ...createEnvelope("a3", true, "source-v1", "approved", "published"), moduleId: "module-b", locale: "en" },
  { ...createEnvelope("a2", true, "source-v1", "approved", "published"), moduleId: "module-a", locale: "es" },
  { ...createEnvelope("a1", true, "source-v1", "approved", "published"), moduleId: "module-a", locale: "en" },
];
const approvedPublishedSortSnapshot = approvedPublishedSortInput.map((item) => item.id);
const approvedPublishedSortResult = services.adminReview.sortApprovedPublishedTranslationsByModuleThenLocale(approvedPublishedSortInput);
if (approvedPublishedSortResult === approvedPublishedSortInput) throw new Error("sortApprovedPublishedTranslationsByModuleThenLocale mutated input reference");
assertSequence(approvedPublishedSortInput.map((item) => item.id), approvedPublishedSortSnapshot, "sortApprovedPublishedTranslationsByModuleThenLocale mutated input order");
assertSequence(approvedPublishedSortResult.map((item) => item.id), ["a1", "a2", "a3"], "sortApprovedPublishedTranslationsByModuleThenLocale did not sort deterministically");

const staleSortInput = [
  { ...createEnvelope("st4", false), moduleId: "module-z" },
  { ...createEnvelope("st2", true, "source-a", "approved", "published"), locale: "en" },
  { ...createEnvelope("st1", true, "source-b", "approved", "published"), locale: "es" },
  { ...createEnvelope("st3", true, "source-a", "approved", "published"), locale: "es" },
  { ...createEnvelope("st5", true, "source-b", "approved", "published"), locale: "en" },
];
const staleSortSnapshot = staleSortInput.map((item) => item.id);
const staleSortResult = services.adminReview.sortStaleTranslationsBySourceVersionThenLocale(staleSortInput);
if (staleSortResult === staleSortInput) throw new Error("sortStaleTranslationsBySourceVersionThenLocale mutated input reference");
assertSequence(staleSortInput.map((item) => item.id), staleSortSnapshot, "sortStaleTranslationsBySourceVersionThenLocale mutated input order");
if (staleSortResult.some((item) => item.id === "st4")) throw new Error("sortStaleTranslationsBySourceVersionThenLocale did not ignore non-translation items");
assertSequence(staleSortResult.map((item) => item.id), ["st2", "st3", "st5", "st1"], "sortStaleTranslationsBySourceVersionThenLocale did not sort deterministically");

const pendingSourceGroups = services.adminReview.groupPendingSourceItemsByModule([
  { ...createEnvelope("ps1", false), moduleId: "module-a" },
  { ...createEnvelope("ps2", false), moduleId: "module-b" },
  { ...createEnvelope("ps3", false), moduleId: "module-a" },
  { ...createEnvelope("ps4", false), moduleId: "" },
]);
if (Object.keys(pendingSourceGroups).length !== 2) throw new Error("groupPendingSourceItemsByModule did not group by module");
assertSequence(pendingSourceGroups["module-a"].map((item) => item.id), ["ps1", "ps3"], "groupPendingSourceItemsByModule did not preserve order");
assertSequence(pendingSourceGroups["module-b"].map((item) => item.id), ["ps2"], "groupPendingSourceItemsByModule did not group module-b correctly");

const pendingTranslationGroups = services.adminReview.groupPendingTranslationsByLocale([
  { ...createEnvelope("pt1", true, "source-v1"), locale: "es" },
  { ...createEnvelope("pt2", true, "source-v1"), locale: "en" },
  { ...createEnvelope("pt3", true, "source-v1"), locale: "es" },
]);
assertSequence(pendingTranslationGroups["es"].map((item) => item.id), ["pt1", "pt3"], "groupPendingTranslationsByLocale did not preserve order");
assertSequence(pendingTranslationGroups["en"].map((item) => item.id), ["pt2"], "groupPendingTranslationsByLocale did not group en correctly");

const approvedTranslationGroups = services.adminReview.groupApprovedPublishedTranslationsByModule([
  { ...createEnvelope("ap1", true, "source-v1", "approved", "published"), moduleId: "module-a" },
  { ...createEnvelope("ap2", true, "source-v1", "approved", "published"), moduleId: "module-b" },
  { ...createEnvelope("ap3", true, "source-v1", "approved", "published"), moduleId: "module-a" },
]);
assertSequence(approvedTranslationGroups["module-a"].map((item) => item.id), ["ap1", "ap3"], "groupApprovedPublishedTranslationsByModule did not preserve order");
assertSequence(approvedTranslationGroups["module-b"].map((item) => item.id), ["ap2"], "groupApprovedPublishedTranslationsByModule did not group module-b correctly");

const staleTranslationGroups = services.adminReview.groupStaleTranslationsBySourceVersion([
  { ...createEnvelope("st1", true, "source-a", "approved", "published") },
  { ...createEnvelope("st2", true, "source-b", "approved", "published") },
  { ...createEnvelope("st3", true, "source-a", "approved", "published") },
  { ...createEnvelope("st4", false), translation: undefined },
  { ...createEnvelope("st5", true, undefined, "approved", "published"), translation: undefined },
]);
assertSequence(staleTranslationGroups["source-a"].map((item) => item.id), ["st1", "st3"], "groupStaleTranslationsBySourceVersion did not preserve order");
assertSequence(staleTranslationGroups["source-b"].map((item) => item.id), ["st2"], "groupStaleTranslationsBySourceVersion did not group source-b correctly");

const pendingSourcePageInput = [
  createEnvelope("ps1", false),
  createEnvelope("ps2", false),
  createEnvelope("ps3", false),
];
const pendingSourcePageSnapshot = pendingSourcePageInput.map((item) => item.id);
const pendingSourceFirstTwo = services.adminReview.takeFirstPendingSourceItems(pendingSourcePageInput, 2);
assertSequence(pendingSourcePageInput.map((item) => item.id), pendingSourcePageSnapshot, "takeFirstPendingSourceItems mutated input order");
assertSequence(pendingSourceFirstTwo.map((item) => item.id), ["ps1", "ps2"], "takeFirstPendingSourceItems did not return first items");
if (services.adminReview.takeFirstPendingSourceItems(pendingSourcePageInput, 0).length !== 0) throw new Error("takeFirstPendingSourceItems did not return [] for count <= 0");

const pendingTranslationPageInput = [
  createEnvelope("pt1", true, "source-v1"),
  createEnvelope("pt2", true, "source-v1"),
  createEnvelope("pt3", true, "source-v1"),
];
const pendingTranslationPageSnapshot = pendingTranslationPageInput.map((item) => item.id);
const pendingTranslationFirstTwo = services.adminReview.takeFirstPendingTranslations(pendingTranslationPageInput, 2);
assertSequence(pendingTranslationPageInput.map((item) => item.id), pendingTranslationPageSnapshot, "takeFirstPendingTranslations mutated input order");
assertSequence(pendingTranslationFirstTwo.map((item) => item.id), ["pt1", "pt2"], "takeFirstPendingTranslations did not return first items");
if (services.adminReview.takeFirstPendingTranslations(pendingTranslationPageInput, -1).length !== 0) throw new Error("takeFirstPendingTranslations did not return [] for count <= 0");

const approvedPublishedPageInput = [
  { ...createEnvelope("ap1", true, "source-v1", "approved", "published"), moduleId: "module-a", locale: "en" },
  { ...createEnvelope("ap2", true, "source-v1", "approved", "published"), moduleId: "module-a", locale: "es" },
  { ...createEnvelope("ap3", true, "source-v1", "approved", "published"), moduleId: "module-b", locale: "en" },
  { ...createEnvelope("ap4", true, "source-v1", "approved", "published"), moduleId: "module-b", locale: "es" },
];
const approvedPublishedPageSnapshot = approvedPublishedPageInput.map((item) => item.id);
const approvedPublishedPage = services.adminReview.paginateApprovedPublishedTranslations(approvedPublishedPageInput, 2, 2);
assertSequence(approvedPublishedPageInput.map((item) => item.id), approvedPublishedPageSnapshot, "paginateApprovedPublishedTranslations mutated input order");
assertSequence(approvedPublishedPage.map((item) => item.id), ["ap3", "ap4"], "paginateApprovedPublishedTranslations did not return the expected page");
if (services.adminReview.paginateApprovedPublishedTranslations(approvedPublishedPageInput, 0, 2).length !== 0) throw new Error("paginateApprovedPublishedTranslations did not return [] for invalid page");

const stalePageInput = [
  { ...createEnvelope("st1", true, "source-a", "approved", "published"), locale: "es" },
  { ...createEnvelope("st2", true, "source-b", "approved", "published"), locale: "en" },
  { ...createEnvelope("st3", true, "source-c", "approved", "published"), locale: "es" },
  { ...createEnvelope("st4", true, "source-d", "approved", "published"), locale: "en" },
  { ...createEnvelope("st5", true, "source-e", "approved", "published"), locale: "es" },
];
const stalePageSnapshot = stalePageInput.map((item) => item.id);
const stalePage = services.adminReview.paginateStaleTranslations(stalePageInput, 2, 2);
assertSequence(stalePageInput.map((item) => item.id), stalePageSnapshot, "paginateStaleTranslations mutated input order");
assertSequence(stalePage.map((item) => item.id), ["st3", "st4"], "paginateStaleTranslations did not return the expected page");
if (services.adminReview.paginateStaleTranslations(stalePageInput, 1, 0).length !== 0) throw new Error("paginateStaleTranslations did not return [] for invalid pageSize");

const pendingSourceRowsInput = [
  { ...createEnvelope("rps1", false, undefined, "pending_review", "unpublished"), moduleId: "rm-a", ownerId: "owner-1", locale: "en" },
];
const pendingSourceRows = services.adminReview.buildPendingSourceRows(pendingSourceRowsInput);
if (pendingSourceRows.length !== 1) throw new Error("buildPendingSourceRows returned unexpected length");
const psr = pendingSourceRows[0];
if (psr.id !== "rps1" || psr.moduleId !== "rm-a" || psr.locale !== "en" || psr.ownerId !== "owner-1" || psr.workflowState !== "pending_review" || psr.publicationState !== "unpublished") throw new Error("buildPendingSourceRows did not map fields correctly");

const pendingTranslationRowsInput = [
  { ...createEnvelope("rpt1", true, "src-v1", "pending_review", "unpublished"), moduleId: "rm-t", ownerId: "owner-2", locale: "es" },
];
const pendingTranslationRows = services.adminReview.buildPendingTranslationRows(pendingTranslationRowsInput);
if (pendingTranslationRows.length !== 1) throw new Error("buildPendingTranslationRows returned unexpected length");
const ptr = pendingTranslationRows[0];
if (ptr.id !== "rpt1" || ptr.moduleId !== "rm-t" || ptr.locale !== "es" || ptr.sourceVersionId !== "src-v1" || ptr.ownerId !== "owner-2" || ptr.workflowState !== "pending_review" || ptr.publicationState !== "unpublished") throw new Error("buildPendingTranslationRows did not map fields correctly");

const approvedTranslationRowsInput = [
  { ...createEnvelope("rap1", true, "src-v1", "approved", "published"), moduleId: "mod-approved", ownerId: "owner-3", locale: "es" },
];
const approvedTranslationRows = services.adminReview.buildApprovedTranslationRows(approvedTranslationRowsInput);
if (approvedTranslationRows.length !== 1) throw new Error("buildApprovedTranslationRows returned unexpected length");
const apr = approvedTranslationRows[0];
if (apr.id !== "rap1" || apr.moduleId !== "mod-approved" || apr.locale !== "es" || apr.sourceVersionId !== "src-v1" || apr.ownerId !== "owner-3" || apr.publicationState !== "published") throw new Error("buildApprovedTranslationRows did not map fields correctly");

const staleRowsInput = [
  createEnvelope("rst1", true, "current-src", "approved", "published"),
  createEnvelope("rst2", true, "stale-src", "approved", "published"),
  createEnvelope("rst3", false),
];
const staleRows = services.adminReview.buildStaleTranslationRows(staleRowsInput, "current-src");
if (staleRows.length !== 1) throw new Error("buildStaleTranslationRows did not filter to stale translations only");
if (staleRows[0].id !== "rst2" || staleRows[0].sourceVersionId !== "stale-src") throw new Error("buildStaleTranslationRows returned incorrect row");

void services;