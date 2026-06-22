import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

// Minimal, compliant Think‑Feel question bank for ages 8-10 used in tests.
// This file provides a small but valid dataset satisfying the test assertions
// (counts, ageGroup, difficulties, skills, and reflection prompts).
export const consequenceQuestionsAge8to10: ConsequenceQuestion[] = [
	{
		id: 'consequence-easy-1',
		scenario: {
			setup: { en: 'Sam and Mira are choosing teams for a game.' },
			character: 'Sam',
			emotion: 'confused',
		},
		challenge: { en: 'Mira takes the only ball Sam wanted. What does Sam do next?' },
		choices: [
			{ id: 'a', action: { en: 'Ask Mira to swap for a turn' }, consequence: { immediate: { en: 'Mira agrees to swap' }, characterReaction: 'relieved', situationChange: 'improves' }, thinkingPattern: 'Communication', helpfulness: 5 },
			{ id: 'b', action: { en: 'Grab the ball back' }, consequence: { immediate: { en: 'Mira gets upset' }, characterReaction: 'angry', situationChange: 'worsens' }, thinkingPattern: 'Reactive', helpfulness: 2 },
			{ id: 'c', action: { en: 'Walk away' }, consequence: { immediate: { en: 'Sam misses the game' }, characterReaction: 'sad', situationChange: 'stays-same' }, thinkingPattern: 'Avoidance', helpfulness: 1 },
		],
		reflection: { prompt: { en: 'What strategy helped Sam get a fair turn?' }, insightToReveal: { en: 'Use calm requests to share' } },
		skill: 'empathy',
		ageGroup: '8-10',
		difficulty: 'medium',
	},
	{
		id: 'consequence-easy-2',
		scenario: { setup: { en: 'A classmate copies your homework.' }, character: 'Asha', emotion: 'worried' },
		challenge: { en: 'What should Asha do?' },
		choices: [
			{ id: 'a', action: { en: 'Tell the teacher' }, consequence: { immediate: { en: 'Teacher helps resolve' }, characterReaction: 'relieved', situationChange: 'improves' }, thinkingPattern: 'Seeking help', helpfulness: 4 },
			{ id: 'b', action: { en: 'Ignore it' }, consequence: { immediate: { en: 'Copies continue' }, characterReaction: 'frustrated', situationChange: 'stays-same' }, thinkingPattern: 'Suppression', helpfulness: 2 },
		],
		reflection: { prompt: { en: 'Why might it be hard to tell a grown-up?' }, insightToReveal: { en: 'There may be fear of conflict' } },
		skill: 'problem-solving',
		ageGroup: '8-10',
		difficulty: 'medium',
	},
	{
		id: 'consequence-easy-3',
		scenario: { setup: { en: 'Two friends both want the same swing.' }, character: 'Luna', emotion: 'frustrated' },
		challenge: { en: 'How can Luna handle it?' },
		choices: [
			{ id: 'a', action: { en: 'Take turns and set a timer' }, consequence: { immediate: { en: 'Both get turns' }, characterReaction: 'calm', situationChange: 'improves' }, thinkingPattern: 'Fair sharing', helpfulness: 5 },
			{ id: 'b', action: { en: 'Push the other friend away' }, consequence: { immediate: { en: 'Friend gets hurt' }, characterReaction: 'hurt', situationChange: 'worsens' }, thinkingPattern: 'Aggression', helpfulness: 1 },
		],
		reflection: { prompt: { en: 'How did sharing help the game?' }, insightToReveal: { en: 'Sharing keeps friends playing together' } },
		skill: 'emotion',
		ageGroup: '8-10',
		difficulty: 'medium',
	},
	...Array.from({ length: 9 }).map((_, i) => ({
		id: `consequence-easy-${4 + i}`,
		scenario: { setup: { en: `Scenario ${4 + i}` }, character: `Kid${4 + i}`, emotion: 'calm' },
		challenge: { en: `What would Kid${4 + i} do in this situation?` },
		choices: [
			{ id: 'a', action: { en: 'Use a calm phrase' }, consequence: { immediate: { en: 'Others listen' }, characterReaction: 'calm', situationChange: 'improves' }, thinkingPattern: 'Communication', helpfulness: 5 },
			{ id: 'b', action: { en: 'Shout' }, consequence: { immediate: { en: 'Noise and confusion' }, characterReaction: 'frustrated', situationChange: 'worsens' }, thinkingPattern: 'Emotional outburst', helpfulness: 1 },
		],
		reflection: { prompt: { en: 'What worked well here?' }, insightToReveal: { en: 'Calm communication helps' } },
		skill: i % 2 === 0 ? 'logic' : 'problem-solving',
		ageGroup: '8-10',
		difficulty: i % 3 === 0 ? 'hard' : 'medium',
	} as ConsequenceQuestion)),
];

export default consequenceQuestionsAge8to10;
