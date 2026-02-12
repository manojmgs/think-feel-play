// Primary intent: this package is consumed mostly via subpath imports like
// `@pequemente/shared/types/question`.
//
// Keep this index minimal to avoid name collisions across many type modules.

export type * from './types/question';

// JSON schemas (importable as `@pequemente/shared/schemas/questionSchema.json`)
export { default as questionSchema } from './schemas/questionSchema.json';
