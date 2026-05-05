// Primary intent: this package is consumed mostly via subpath imports like
// `@pequemente/shared/types/question`.
//
// Keep this index minimal to avoid name collisions across many type modules.

export type * from './types/question';

// JSON schemas (importable as `@pequemente/shared/schemas/questionSchema.json`)
export { default as questionSchema } from './schemas/questionSchema.json';

// EQ Upload schema (importable as `@pequemente/shared/schemas/eqUploadSchema`)
export { validateEQUpload, EQUploadPayloadSchema, EQ_SUB_SKILLS, DIFFICULTY_LEVELS } from './schemas/eqUploadSchema';
export type { EQUploadPayload, EQSubSkill, AgeBand, DifficultyLevel } from './schemas/eqUploadSchema';

// Smart Approval Engine (importable as `@pequemente/shared/schemas/smartApprovalEngine`)
export { runSmartApproval, EQ_VALIDATION_CONFIG } from './schemas/smartApprovalEngine';
export type { ModuleValidationConfig, AutoReviewResult } from './schemas/smartApprovalEngine';
