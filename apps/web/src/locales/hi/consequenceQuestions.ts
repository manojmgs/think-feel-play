/**
 * Hindi Translations for Consequence-Based Questions
 * Phase 6: Multi-language Translation per MASTER_DESIGN_FRAMEWORK
 */

// Wrapper to expose generated placeholders as the Hindi consequenceQuestions export
import { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import generated from './consequenceQuestions.generated';

// Cast to Partial so consumers can safely use it; entries are draft placeholders and should be reviewed.
export const consequenceQuestionsHI: Partial<Record<string, Partial<ConsequenceQuestion>>> = generated as any;

export default consequenceQuestionsHI;
