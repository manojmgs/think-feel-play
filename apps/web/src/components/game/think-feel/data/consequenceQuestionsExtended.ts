import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import { consequenceQuestionsAges3to7Easy } from './consequenceQuestionsAges3to7Easy';

function ensureLS(v: any) {
	return typeof v === 'string' ? { en: v } : v;
}

export const additionalConsequenceQuestions: ConsequenceQuestion[] = consequenceQuestionsAges3to7Easy.map((q) => ({
	...q,
	scenario: {
		...q.scenario,
		setup: ensureLS((q as any).scenario?.setup),
	},
	challenge: ensureLS((q as any).challenge),
	choices: (q.choices || []).map(c => ({
		...c,
		action: ensureLS((c as any).action),
		consequence: {
			...c.consequence,
			immediate: ensureLS((c.consequence as any)?.immediate),
			longTermHint: (c.consequence as any)?.longTermHint ? ensureLS((c.consequence as any).longTermHint) : (c.consequence as any).longTermHint,
		}
	})),
	reflection: q.reflection ? {
		...q.reflection,
		prompt: ensureLS((q.reflection as any).prompt),
		insightToReveal: ensureLS((q.reflection as any).insightToReveal),
	} : q.reflection,
} as ConsequenceQuestion));

export default additionalConsequenceQuestions;
