import { SessionEngine, type IContentProvider, type IEventSink, type IMasteryStore } from '@pequemente/pedagogy';
import type { SkillMastery } from '@pequemente/pedagogy';
import type { AgeGroup, DemoQuestionAnswer } from '@/services/storage/demoKidStore';
import { browserStorageAdapter } from '@pequemente/shared/infra/BrowserStorageAdapter';
import { getDemoKidQuestions, type SimpleDemoQuestion } from './demoKidQuestions';

const DEMO_MASTERY_KEY_PREFIX = 'pequemente_demo_mastery';
const DEMO_EVENT_LOG_KEY_PREFIX = 'pequemente_demo_events';
const DEMO_MODULE_ID = 'demo-kid';

interface DemoQuestionMetadata {
  prompt: string;
  purpose: SimpleDemoQuestion['purpose'];
  bloomLevel: SimpleDemoQuestion['bloomLevel'];
  emotionalProximity: SimpleDemoQuestion['emotionalProximity'];
  maxChoices: SimpleDemoQuestion['maxChoices'];
  choices: SimpleDemoQuestion['choices'];
  reflection: string;
}

/** Convert the curated demo question bank into engine-ready content. */
function toQuestionContent(question: SimpleDemoQuestion) {
  return {
    id: question.id,
    scenario: {
      title: question.scenario,
      description: question.scenario,
    },
    choices: question.choices.map((choice) => ({
      id: choice.id,
      action: choice.label,
      consequence: {
        immediate: choice.label,
        longTermHint: question.reflection,
      },
    })),
    reflection: { prompt: question.reflection },
    metadata: {
      prompt: question.prompt,
      purpose: question.purpose,
      bloomLevel: question.bloomLevel,
      emotionalProximity: question.emotionalProximity,
      maxChoices: question.maxChoices,
      choices: question.choices,
      reflection: question.reflection,
    } satisfies DemoQuestionMetadata,
  };
}

class DemoSequenceContentProvider implements IContentProvider {
  constructor(private readonly questions: readonly SimpleDemoQuestion[]) {}

  getQuestion(_subSkillId: string, _difficulty: string, _questionType: string, excludeIds: readonly string[]) {
    const nextQuestion = this.questions.find((question) => !excludeIds.includes(question.id));
    return nextQuestion ? toQuestionContent(nextQuestion) : null;
  }
}

class DemoLocalMasteryStore implements IMasteryStore {
  constructor(private readonly profileId: string) {}

  async getSkillMastery(profileId: string, subSkillId: string): Promise<SkillMastery | null> {
    return readMasteryMap(profileId ?? this.profileId).get(subSkillId) ?? null;
  }

  async updateSkillMastery(profileId: string, subSkillId: string, update: Partial<SkillMastery>): Promise<void> {
    const map = readMasteryMap(profileId ?? this.profileId);
    const current = map.get(subSkillId) ?? {
      skillId: subSkillId,
      subSkillId,
      mastery: 'novice' as const,
      accuracy: 0,
      totalAttempts: 0,
      consecutiveCorrect: 0,
      lastPracticedAt: Date.now(),
      lastDifficulty: 'easy' as const,
    };

    map.set(subSkillId, {
      ...current,
      ...update,
      skillId: update.skillId ?? current.skillId,
      subSkillId,
    });

    writeJson(masteryStorageKey(profileId ?? this.profileId), mapToJson(map));
  }

  async getWeakSkills(profileId: string, threshold: number): Promise<string[]> {
    const map = readMasteryMap(profileId ?? this.profileId);
    return Array.from(map.values())
      .filter((mastery) => mastery.accuracy < threshold)
      .map((mastery) => mastery.subSkillId);
  }

  async getAllMastery(profileId: string): Promise<Map<string, SkillMastery>> {
    return readMasteryMap(profileId ?? this.profileId);
  }
}

class DemoEventSink implements IEventSink {
  constructor(private readonly profileId: string) {}

  publish(event: string, payload?: Record<string, unknown>): void {
    const key = eventLogStorageKey(this.profileId);
    const current = readJson<Record<string, unknown>[]>(key, []);
    current.push({ event, payload, at: new Date().toISOString() });
    writeJson(key, current);
  }
}

/** Create a real SessionEngine configured for the demo kid flow. */
export function createDemoKidSessionEngine(profileId: string, ageGroup: AgeGroup): SessionEngine {
  const questions = getDemoKidQuestions(ageGroup).slice(1);
  return new SessionEngine(
    new DemoSequenceContentProvider(questions),
    new DemoLocalMasteryStore(profileId),
    new DemoEventSink(profileId),
  );
}

/** Build the local demo answer record from the selected question choice. */
export function buildDemoQuestionAnswer(
  questionId: string,
  choice: SimpleDemoQuestion['choices'][number],
  bloomLevel: SimpleDemoQuestion['bloomLevel'],
  emotionalProximity: SimpleDemoQuestion['emotionalProximity'],
  responseTimeMs: number,
): DemoQuestionAnswer {
  return {
    questionId,
    choiceId: choice.id,
    helpfulness: choice.helpfulness,
    timeSpentMs: responseTimeMs,
    bloomLevel,
    emotionalProximity,
    thinkingPattern: choice.thinkingPattern,
  };
}

/** Read the demo insight metadata stored in a SessionEngine question. */
export function readDemoQuestionMetadata(content: unknown): DemoQuestionMetadata | null {
  if (!isRecord(content)) return null;
  const metadata = content.metadata;
  if (!isRecord(metadata)) return null;
  const choices = Array.isArray(metadata.choices) ? metadata.choices : null;
  if (!choices) return null;

  return {
    prompt: String(metadata.prompt ?? ''),
    purpose: metadata.purpose as SimpleDemoQuestion['purpose'],
    bloomLevel: metadata.bloomLevel as SimpleDemoQuestion['bloomLevel'],
    emotionalProximity: metadata.emotionalProximity as SimpleDemoQuestion['emotionalProximity'],
    maxChoices: metadata.maxChoices as SimpleDemoQuestion['maxChoices'],
    choices: choices as SimpleDemoQuestion['choices'],
    reflection: String(metadata.reflection ?? ''),
  };
}

/** Return the curated demo questions for the current age band excluding regulation. */
export function getDemoSessionQuestions(ageGroup: AgeGroup): readonly SimpleDemoQuestion[] {
  return getDemoKidQuestions(ageGroup).slice(1);
}

function readMasteryMap(profileId: string): Map<string, SkillMastery> {
  return new Map(readJson<Array<[string, SkillMastery]>>(masteryStorageKey(profileId), []));
}

function mapToJson(map: Map<string, SkillMastery>): Array<[string, SkillMastery]> {
  return Array.from(map.entries());
}

function masteryStorageKey(profileId: string): string {
  return `${DEMO_MASTERY_KEY_PREFIX}:${profileId}`;
}

function eventLogStorageKey(profileId: string): string {
  return `${DEMO_EVENT_LOG_KEY_PREFIX}:${profileId}`;
}

function readJson<T>(key: string, fallback: T): T {
  const raw = browserStorageAdapter.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  browserStorageAdapter.setItem(key, JSON.stringify(value));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}


