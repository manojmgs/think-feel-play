import { assertCall, assertSequence, createAdminContentReviewSmokeContext } from "./admin-content-review-application-service.smoke.shared";

const context = createAdminContentReviewSmokeContext();
const { services, lifecycleCalls } = context;

await services.adminReview.approveAndPublishSource("src-v1");
await services.adminReview.retireSource("src-v2");
assertCall(lifecycleCalls[0], "approved:src-v1", "approveAndPublishSource did not delegate to reviewApp.approveForPublication");
assertCall(lifecycleCalls[1], "published:src-v1", "approveAndPublishSource did not delegate to reviewApp.approveForPublication");
assertCall(lifecycleCalls[2], "retired:src-v2", "retireSource did not delegate to reviewApp.retirePublishedVersion");
lifecycleCalls.length = 0;

await services.adminReview.approveAndPublishTranslation("v1");
assertCall(lifecycleCalls[0], "approved:v1", "approveAndPublishTranslation did not call approve then publish in order");
assertCall(lifecycleCalls[1], "published:v1", "approveAndPublishTranslation did not call approve then publish in order");

await services.adminReview.retireTranslation("v2");
assertCall(lifecycleCalls[2], "retired:v2", "retireTranslation did not delegate to repository");
lifecycleCalls.length = 0;

await services.adminReview.approveAndPublishTranslations(["tv1", "tv2"]);
assertSequence(
  lifecycleCalls,
  ["approved:tv1", "published:tv1", "approved:tv2", "published:tv2"],
  "approveAndPublishTranslations did not run in order",
);

lifecycleCalls.length = 0;

await services.adminReview.retireTranslations(["tr1", "tr2"]);
assertSequence(lifecycleCalls, ["retired:tr1", "retired:tr2"], "retireTranslations did not run in order");

lifecycleCalls.length = 0;

await services.adminReview.approveAndPublishSources(["sv1", "sv2"]);
assertSequence(
  lifecycleCalls,
  ["approved:sv1", "published:sv1", "approved:sv2", "published:sv2"],
  "approveAndPublishSources did not run in order",
);

lifecycleCalls.length = 0;

await services.adminReview.retireSources(["sr1", "sr2"]);
assertSequence(lifecycleCalls, ["retired:sr1", "retired:sr2"], "retireSources did not run in order");

const approveRes = services.adminReview.buildApproveTranslationResult("v-approve");
if (approveRes.versionId !== "v-approve" || approveRes.action !== "approveTranslation" || approveRes.success !== true) throw new Error("buildApproveTranslationResult returned unexpected result");

const publishRes = services.adminReview.buildPublishTranslationResult("v-pub");
if (publishRes.versionId !== "v-pub" || publishRes.action !== "publishTranslation" || publishRes.success !== true) throw new Error("buildPublishTranslationResult returned unexpected result");

const retireTrRes = services.adminReview.buildRetireTranslationResult("v-retire");
if (retireTrRes.versionId !== "v-retire" || retireTrRes.action !== "retireTranslation" || retireTrRes.success !== true) throw new Error("buildRetireTranslationResult returned unexpected result");

const approveSrcRes = services.adminReview.buildApproveSourceResult("s-approve");
if (approveSrcRes.versionId !== "s-approve" || approveSrcRes.action !== "approveSource" || approveSrcRes.success !== true) throw new Error("buildApproveSourceResult returned unexpected result");

const retireSrcRes = services.adminReview.buildRetireSourceResult("s-retire");
if (retireSrcRes.versionId !== "s-retire" || retireSrcRes.action !== "retireSource" || retireSrcRes.success !== true) throw new Error("buildRetireSourceResult returned unexpected result");

const bulkApproveTr = services.adminReview.buildBulkApproveTranslationResult(["bv1", "bv2"]);
if (bulkApproveTr.total !== 2 || bulkApproveTr.success !== true || bulkApproveTr.items.length !== 2) throw new Error("buildBulkApproveTranslationResult returned unexpected summary");
if (bulkApproveTr.items[0].action !== "approveTranslation") throw new Error("buildBulkApproveTranslationResult item action incorrect");

const bulkRetireTr = services.adminReview.buildBulkRetireTranslationResult(["rv1"]);
if (bulkRetireTr.total !== 1 || bulkRetireTr.success !== true || bulkRetireTr.items.length !== 1) throw new Error("buildBulkRetireTranslationResult returned unexpected summary");
if (bulkRetireTr.items[0].action !== "retireTranslation") throw new Error("buildBulkRetireTranslationResult item action incorrect");

const bulkApproveSrc = services.adminReview.buildBulkApproveSourceResult(["sv1", "sv2", "sv3"]);
if (bulkApproveSrc.total !== 3 || bulkApproveSrc.success !== true || bulkApproveSrc.items.length !== 3) throw new Error("buildBulkApproveSourceResult returned unexpected summary");
if (bulkApproveSrc.items[0].action !== "approveSource") throw new Error("buildBulkApproveSourceResult item action incorrect");

const bulkRetireSrc = services.adminReview.buildBulkRetireSourceResult(["sr1"]);
if (bulkRetireSrc.total !== 1 || bulkRetireSrc.success !== true || bulkRetireSrc.items.length !== 1) throw new Error("buildBulkRetireSourceResult returned unexpected summary");
if (bulkRetireSrc.items[0].action !== "retireSource") throw new Error("buildBulkRetireSourceResult item action incorrect");

void services;