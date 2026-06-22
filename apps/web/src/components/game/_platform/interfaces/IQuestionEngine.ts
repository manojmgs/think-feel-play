import type { EvaluationResult } from '../types/evaluationResult';

/**
 * Strategy: Question Engine
 *
 * Each module implements its own question generation strategy.
 * The platform never calls this directly — only the module's own
 * orchestrator uses it.
 *
 * Generic parameters let each module define its own Question and Config shapes.
 */
export interface IQuestionEngine<TQuestion = unknown, TConfig = unknown> {
  /** Generate a set of questions for the given config. */
  generate(config: TConfig): TQuestion[];
}

/**
 * Strategy: Answer Evaluator
 *
 * Each module evaluates answers differently (time-based, choice-based, drag, etc.)
 * but produces a common EvaluationResult the platform can read.
 */
export interface IEvaluator<TQuestion = unknown, TAnswer = unknown> {
  /** Evaluate a child's answer against the expected question. */
  evaluate(question: TQuestion, answer: TAnswer): EvaluationResult;
}

