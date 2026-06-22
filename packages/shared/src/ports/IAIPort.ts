// packages/shared/src/ports/IAIPort.ts
// Port: AI Integration — Strategy pattern
// Concrete adapters: AnthropicAIAdapter (via Express proxy)
// Per ARCHITECT.md §5: AI is optional, rule engine always runs first

export interface SuggestionInput {
  readonly childProfileId: string;
  readonly childAge: number;
  readonly recentSessionSummary: string;
  readonly skillPillar: string;
  readonly subSkillId: string;
}

export interface SuggestionOutput {
  readonly message: string;
  readonly confidence: number;
  readonly type: 'next-challenge' | 'remedial-focus' | 'real-world-activity' | 'conversation-starter';
  readonly generatedBy: 'rule-engine' | 'ai';
}

export interface IAIPort {
  /** Generate a suggestion. Returns null if AI is unavailable or confidence < 0.6. */
  generateSuggestion(input: SuggestionInput): Promise<SuggestionOutput | null>;

  /** Filter AI output for child safety. Must be called before any display. */
  filterForChildSafety(rawOutput: string): string;

  /** Is the AI service available? */
  isAvailable(): Promise<boolean>;
}

