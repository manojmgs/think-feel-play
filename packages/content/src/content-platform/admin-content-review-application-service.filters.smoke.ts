import { createAdminContentReviewSmokeContext } from "./admin-content-review-application-service.smoke.shared";

const context = createAdminContentReviewSmokeContext();
const { services, receivedQueries } = context;

if (!services.adminReview) throw new Error("adminReview not exposed by services bundle");

const pendingSourceItems = await services.adminReview.getPendingSourceItems({ locale: "en" });
if (pendingSourceItems.length !== 1 || pendingSourceItems[0].id !== "s_pending") throw new Error("getPendingSourceItems did not return expected items");
const lastQuery = receivedQueries[receivedQueries.length - 1];
if (lastQuery.workflowState !== "pending_review") throw new Error("getPendingSourceItems did not delegate workflowState = 'pending_review'");
if (lastQuery.locale !== "en") throw new Error("getPendingSourceItems did not forward locale = 'en'");
const pendingSourceCount = await services.adminReview.countPendingSourceItems({ locale: "en" });
if (pendingSourceCount !== 1) throw new Error("countPendingSourceItems did not return expected count");
const pendingSourceByModule = await services.adminReview.getPendingSourceItemsByModule("logic-detectives", { locale: "en" });
if (pendingSourceByModule.length !== 1 || pendingSourceByModule[0].id !== "s_pending") throw new Error("getPendingSourceItemsByModule did not return expected items");
const lastQueryModule = receivedQueries[receivedQueries.length - 1];
if (lastQueryModule.moduleId !== "logic-detectives") throw new Error("getPendingSourceItemsByModule did not force moduleId");

const pendingTranslations = await services.adminReview.getPendingTranslations({ locale: "es" });
if (pendingTranslations.length !== 1 || pendingTranslations[0].id !== "t_pending") throw new Error("getPendingTranslations did not return expected items");
const lastQuery2 = receivedQueries[receivedQueries.length - 1];
if (lastQuery2.workflowState !== "pending_review") throw new Error("getPendingTranslations did not delegate workflowState = 'pending_review'");
if (lastQuery2.locale !== "es") throw new Error("getPendingTranslations did not forward locale = 'es'");
const pendingTranslationCount = await services.adminReview.countPendingTranslations({ locale: "es" });
if (pendingTranslationCount !== 1) throw new Error("countPendingTranslations did not return expected count");
const pendingTranslationsByModule = await services.adminReview.getPendingTranslationsByModule("logic-detectives", { locale: "es" });
if (pendingTranslationsByModule.length !== 1 || pendingTranslationsByModule[0].id !== "t_pending") throw new Error("getPendingTranslationsByModule did not return expected items");
const lastQueryModule2 = receivedQueries[receivedQueries.length - 1];
if (lastQueryModule2.moduleId !== "logic-detectives") throw new Error("getPendingTranslationsByModule did not force moduleId");

const approvedTranslations = await services.adminReview.getApprovedPublishedTranslations({ locale: "es" });
if (approvedTranslations.length !== 1 || approvedTranslations[0].id !== "t_approved") throw new Error("getApprovedPublishedTranslations did not return expected items");
const lastQuery3 = receivedQueries[receivedQueries.length - 1];
if (!lastQuery3.publishedOnly) throw new Error("getApprovedPublishedTranslations did not delegate publishedOnly = true");
if (lastQuery3.locale !== "es") throw new Error("getApprovedPublishedTranslations did not forward locale = 'es'");
const approvedTranslationCount = await services.adminReview.countApprovedPublishedTranslations({ locale: "es" });
if (approvedTranslationCount !== 1) throw new Error("countApprovedPublishedTranslations did not return expected count");
const approvedTranslationsByLocale = await services.adminReview.getApprovedPublishedTranslationsByLocale("es", { moduleId: "other-module" });
if (approvedTranslationsByLocale.length !== 1 || approvedTranslationsByLocale[0].id !== "t_approved") throw new Error("getApprovedPublishedTranslationsByLocale did not return expected items");
const lastQuery4 = receivedQueries[receivedQueries.length - 1];
if (lastQuery4.locale !== "es") throw new Error("getApprovedPublishedTranslationsByLocale did not force locale");
const approvedTranslationsByModule = await services.adminReview.getApprovedPublishedTranslationsByModule("logic-detectives", { locale: "es" });
if (approvedTranslationsByModule.length !== 1 || approvedTranslationsByModule[0].id !== "t_approved") throw new Error("getApprovedPublishedTranslationsByModule did not return expected items");
const lastQuery5 = receivedQueries[receivedQueries.length - 1];
if (lastQuery5.moduleId !== "logic-detectives") throw new Error("getApprovedPublishedTranslationsByModule did not force moduleId");

const pendingTranslationsByOwner = await services.adminReview.getPendingTranslationsByOwner("owner-1", { locale: "es" });
if (pendingTranslationsByOwner.length !== 1 || pendingTranslationsByOwner[0].id !== "t_pending") throw new Error("getPendingTranslationsByOwner did not return expected items");
const lastQuery6 = receivedQueries[receivedQueries.length - 1];
if (lastQuery6.ownerId !== "owner-1") throw new Error("getPendingTranslationsByOwner did not force ownerId");

void services;