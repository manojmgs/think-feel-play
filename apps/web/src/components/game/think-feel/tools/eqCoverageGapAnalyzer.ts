/**
 * EQ Content Coverage Gap Analyzer
 *
 * Scans the CONTENT_BANK in eqDimensionedQuestions to distinguish:
 *   - AUTHORED: real human/AI-authored questions with unique scenarios
 *   - STUB: auto-generated fallback template content
 *
 * Prints a full gap report showing which sub-skill × band × set combinations
 * need real authored content.
 *
 * Usage:
 *   npx tsx src/components/game/think-feel/tools/eqCoverageGapAnalyzer.ts
 *
 * Also exported as a function so tests can consume the report.
 */

import { EQ_SUB_SKILLS } from '../types/dimensions';
import type { AgeBand } from '../types/dimensions';
import { getEQQuestions } from '../data/eqDimensionedQuestions';

const ALL_BANDS: AgeBand[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];
const ALL_SET_INDICES = [0, 1, 2, 3, 4, 5] as const;

export interface GapEntry {
  subSkill: string;
  ageBand: AgeBand;
  setIndex: number;
  questionCount: number;
  /** true if the 5 questions all have the same scenario structure (fallback template) */
  isFallback: boolean;
  /** true if questions have genuine unique scenario text */
  isAuthored: boolean;
  /** Priority: HIGH = no authored content at all, MEDIUM = partial, LOW = authored */
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

/** Heuristic: if all 5 questions share the same topic prefix in the scenario, it's a fallback. */
function detectFallback(questions: ReturnType<typeof getEQQuestions>): boolean {
  if (questions.length === 0) return true;
  // Fallback questions have highly repetitive scenario stems (same template suffix)
  const scenarios = questions.map(q => q.scenario.text.en.slice(0, 30));
  const unique = new Set(scenarios);
  // If fewer than 3 unique first 30 chars, it's definitely a template
  return unique.size < 3;
}

export function generateGapReport(): GapEntry[] {
  const report: GapEntry[] = [];

  for (const subSkill of EQ_SUB_SKILLS) {
    for (const band of ALL_BANDS) {
      for (const setIndex of ALL_SET_INDICES) {
        const questions = getEQQuestions(subSkill, band, setIndex);
        const isFallback = detectFallback(questions);
        const isAuthored = !isFallback && questions.length >= 5;

        report.push({
          subSkill,
          ageBand: band,
          setIndex,
          questionCount: questions.length,
          isFallback,
          isAuthored,
          priority: isFallback ? 'HIGH' : questions.length < 5 ? 'MEDIUM' : 'LOW',
        });
      }
    }
  }

  return report;
}

export interface CoverageSummary {
  total: number;
  authored: number;
  fallback: number;
  missing: number;
  percentComplete: number;
  /** List of (subSkill, ageBand) pairs that are missing ALL authored sets */
  criticalGaps: { subSkill: string; ageBand: AgeBand; missingSets: number[] }[];
  /** Prioritised generation list for external AI */
  generationQueue: Array<{
    subSkill: string;
    ageBand: AgeBand;
    setIndex: number;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    suggestedTheme: string;
  }>;
}

/** Theme suggestions per sub-skill × band × set (0–5). */
const THEMES: Partial<Record<string, string[]>> = {
  'EQ_EMOTION_AWARENESS:3-5':    ['Friendly Faces', 'Playground Feelings', 'Animal Emotions', 'Weather Moods', 'Family Moments', 'Birthday Party'],
  'EQ_EMOTION_AWARENESS:5-7':    ['Classroom Feelings', 'Storytime Emotions', 'Sports Day', 'Rainy Day Moods', 'Art Room Feelings', 'After School Feelings'],
  'EQ_EMOTION_AWARENESS:8-10':   ['Mixed-Up Feelings', 'Two Feelings at Once', 'Reading the Room', 'Online Emotions', 'Team Project Feelings', 'Climax Challenge'],
  'EQ_EMOTION_AWARENESS:11-13':  ['Social Media Mood', 'Best-Friend Bittersweet', 'Peer Pressure Feelings', 'Nostalgia Lab', 'Emotional Mask', 'Climax Challenge'],
  'EQ_EMOTION_AWARENESS:14-17':  ['Meta-Emotion Journal', 'Cultural Emotion Map', 'Emotional Granularity', 'Collective Grief', 'Leadership Emotion', 'Climax Challenge'],

  'EQ_SELF_AWARENESS:3-5':    ['Mirror Mirror', 'I Am Special', 'My Favourite Things', 'My Brave Moments', 'My Growing Self', 'Birthday Challenge'],
  'EQ_SELF_AWARENESS:5-7':    ['Kind Inner Voice', 'My Strengths Story', 'Trying New Things', 'Checking In With Myself', 'What Makes Me Me', 'Climax Challenge'],
  'EQ_SELF_AWARENESS:8-10':   ['Good Mistakes', 'My Values in Action', 'Peer Comparison Check', 'Self-Care Day', 'Who Am I Growing Into', 'Climax Challenge'],
  'EQ_SELF_AWARENESS:11-13':  ['Identity Mosaic', 'Values Under Pressure', 'Authentic Self', 'When Others Define You', 'Self-Respect Boundary', 'Climax Challenge'],
  'EQ_SELF_AWARENESS:14-17':  ['Personal Manifesto', 'Identity in Flux', 'Self-Compassion Deep Dive', 'Growth Edge', 'Legacy Self', 'Climax Challenge'],

  'EQ_EMPATHY:3-5':     ['Sharing Tears', 'Hugging a Friend', 'When Puppy is Sad', 'Taking Care', 'Noticing Needs', 'Kind Heart Challenge'],
  'EQ_EMPATHY:5-7':     ['In Their Shoes', 'Different Families', 'When It Hurts', 'Kindness Ripples', 'Standing Up', 'Climax Challenge'],
  'EQ_EMPATHY:8-10':    ['Perspective Swap', 'Empathy vs Pity', 'Online Empathy', 'Group Empathy', 'Conflict Empathy', 'Climax Challenge'],
  'EQ_EMPATHY:11-13':   ['Compassion Fatigue', 'Empathic Leadership', 'Empathy in Conflict', 'Digital Empathy', 'Cross-Culture Empathy', 'Climax Challenge'],
  'EQ_EMPATHY:14-17':   ['Radical Empathy', 'Structural Empathy', 'Empathy and Justice', 'Empathy Limits', 'Empathic Action', 'Climax Challenge'],

  'EQ_SELF_REGULATION:3-5':  ['Traffic Light Feeling', 'Deep Breath Bear', 'Counting Calm', 'Wiggle & Settle', 'Cozy Corner', 'Calming Challenge'],
  'EQ_SELF_REGULATION:5-7':  ['Thinking Before Acting', 'Anger Volcano', 'Worry Jar', 'Body Calm Strategies', 'Pause Power', 'Climax Challenge'],
  'EQ_SELF_REGULATION:8-10': ['Trigger Mapping', 'Stress Response', 'Cool Down Tools', 'Online Impulse', 'Group Regulation', 'Climax Challenge'],
  'EQ_SELF_REGULATION:11-13':['Emotional Regulation Portfolio', 'Peer Pressure Regulation', 'Study Stress', 'Digital Overload', 'Emotional Flooding', 'Climax Challenge'],
  'EQ_SELF_REGULATION:14-17':['Advanced Regulation Strategies', 'Regulation Under Fire', 'Leadership Regulation', 'Burnout Prevention', 'Regulation as Identity', 'Climax Challenge'],

  'EQ_SOCIAL_SKILLS:3-5':    ['Saying Hello', 'Taking Turns', 'Please and Thank You', 'Joining a Game', 'Being a Good Sport', 'Friendship Challenge'],
  'EQ_SOCIAL_SKILLS:5-7':    ['Making Friends', 'Being a Good Listener', 'Kindness Words', 'Including Others', 'Apologising', 'Climax Challenge'],
  'EQ_SOCIAL_SKILLS:8-10':   ['Group Dynamics', 'Reading Social Cues', 'Online Social Rules', 'Navigating Cliques', 'Being Assertive', 'Climax Challenge'],
  'EQ_SOCIAL_SKILLS:11-13':  ['Social Capital', 'First Impressions', 'Building Trust', 'Navigating Drama', 'Digital Social Skills', 'Climax Challenge'],
  'EQ_SOCIAL_SKILLS:14-17':  ['Professional Social Skills', 'Networking', 'Influence vs Manipulation', 'Community Building', 'Social Skills as Leadership', 'Climax Challenge'],

  'EQ_CONFLICT_RESOLUTION:3-5':  ['We Both Want It', 'Using Words', 'Taking Turns to Talk', 'Get an Adult', 'Making Up After', 'Peace Challenge'],
  'EQ_CONFLICT_RESOLUTION:5-7':  ['Win-Win Ideas', 'Saying Sorry', 'Listening to Disagree', 'Fair Solutions', 'Keeping Friends', 'Climax Challenge'],
  'EQ_CONFLICT_RESOLUTION:8-10': ['Negotiation Basics', 'Conflict Escalation', 'Online Conflict', 'Group Conflict', 'Conflict and Fairness', 'Climax Challenge'],
  'EQ_CONFLICT_RESOLUTION:11-13':['Mediation Skills', 'Conflict at School', 'Digital Conflict', 'Standing Your Ground', 'Restorative Approaches', 'Climax Challenge'],
  'EQ_CONFLICT_RESOLUTION:14-17':['Advanced Negotiation', 'Conflict Leadership', 'Structural Conflict', 'Conflict and Justice', 'Peace-Building', 'Climax Challenge'],

  'EQ_RELATIONSHIPS:3-5':  ['My Best Friend', 'Family Love', 'New Baby', 'Missing Someone', 'Making a New Friend', 'Friendship Challenge'],
  'EQ_RELATIONSHIPS:5-7':  ['What Friends Do', 'Being Kind at Home', 'When Friends Fight', 'Keeping Secrets', 'Loyalty Basics', 'Climax Challenge'],
  'EQ_RELATIONSHIPS:8-10': ['Trust Building', 'Relationship Repair', 'Online Friendships', 'Family Dynamics', 'Healthy Boundaries', 'Climax Challenge'],
  'EQ_RELATIONSHIPS:11-13':['Romantic Beginnings', 'Peer Influence', 'Toxic Friendships', 'Family Conflict', 'Digital Relationships', 'Climax Challenge'],
  'EQ_RELATIONSHIPS:14-17':['Healthy vs Unhealthy', 'Intimacy and Boundaries', 'Long-Distance Connections', 'Ending Relationships', 'Relationship as Growth', 'Climax Challenge'],

  'EQ_ETHICS:3-5':  ['Fair Share', 'Telling the Truth', "It Wasn't Me", 'Saying Sorry First', 'Being Kind When Nobody Looks', 'Fairness Challenge'],
  'EQ_ETHICS:5-7':  ['White Lies', 'Being Fair in Games', 'Standing Up for Others', 'Keeping Promises', 'Why Rules Help', 'Climax Challenge'],
  'EQ_ETHICS:8-10': ['Moral Dilemmas', 'Cheating Under Pressure', 'Digital Ethics', 'Group Ethics', 'Speaking Up', 'Climax Challenge'],
  'EQ_ETHICS:11-13':['Ethical Dilemmas in Depth', 'Social Justice', 'Academic Integrity', 'Online Ethics', 'Whistle-Blowing', 'Climax Challenge'],
  'EQ_ETHICS:14-17':['Applied Ethics', 'AI and Ethics', 'Civic Ethics', 'Professional Ethics', 'Ethics as Identity', 'Climax Challenge'],

  'EQ_RESILIENCE:3-5':  ['Try Again', "It's Okay to Cry", 'Getting Back Up', 'Big Feelings Pass', 'Keep Going', 'Bounce-Back Challenge'],
  'EQ_RESILIENCE:5-7':  ['Brave Inside', 'Making Mistakes is Learning', 'Problem-Solver Hat', 'Asking for Help is Brave', 'I Can Do Hard Things', 'Climax Challenge'],
  'EQ_RESILIENCE:8-10': ['Growth Mindset in Action', 'Stress as Information', 'Recovery Strategies', 'Peer Knockout', 'Online Resilience', 'Climax Challenge'],
  'EQ_RESILIENCE:11-13':['Academic Resilience', 'Social Resilience', 'Post-Failure Analysis', 'Building Resilience Habits', 'Resilience Role Models', 'Climax Challenge'],
  'EQ_RESILIENCE:14-17':['Adversity to Advantage', 'Post-Traumatic Growth', 'Resilience Leadership', 'Life Design Resilience', 'Legacy Resilience', 'Climax Challenge'],

  'EQ_EMOTION_UNDERSTANDING:3-5':  ['Why Are They Sad?', 'Because of Me', 'She Feels Happy When…', 'What Causes Mad?', 'Actions Cause Feelings', 'Understanding Challenge'],
  'EQ_EMOTION_UNDERSTANDING:5-7':  ['Cause and Effect Feelings', 'Reading the Face Clues', 'Words That Hurt', 'Kindness Causes Joy', 'Empathy and Causes', 'Climax Challenge'],
  'EQ_EMOTION_UNDERSTANDING:8-10': ['Emotion Origins', 'Complex Causes', 'Misread Feelings', 'Group Emotion Dynamics', 'Online Emotion Dynamics', 'Climax Challenge'],
  'EQ_EMOTION_UNDERSTANDING:11-13':['Emotion Theory in Practice', 'Cognitive Emotion Appraisal', 'Emotion and Culture', 'Emotion and Memory', 'Emotion and Identity', 'Climax Challenge'],
  'EQ_EMOTION_UNDERSTANDING:14-17':['Philosophical Emotion', 'Emotion in Literature & Art', 'Emotion and Society', 'Emotional Intelligence Metrics', 'Emotion Architecture', 'Climax Challenge'],
};

function getSuggestedTheme(subSkill: string, ageBand: AgeBand, setIndex: number): string {
  const key = `${subSkill}:${ageBand}`;
  const themes = THEMES[key];
  if (themes && themes[setIndex]) return themes[setIndex];
  return `${subSkill.replace('EQ_', '')} — ${ageBand} Set ${setIndex + 1}`;
}

export function summarizeCoverage(report: GapEntry[]): CoverageSummary {
  const total = report.length; // 10 × 5 × 6 = 300
  const authored = report.filter(e => e.isAuthored).length;
  const fallback = report.filter(e => e.isFallback).length;
  const missing = fallback; // fallback = needs real content

  // Critical gaps: sub-skill × band pairs where ALL 6 sets are fallback
  const criticalMap = new Map<string, number[]>();
  for (const e of report) {
    if (!e.isAuthored) {
      const key = `${e.subSkill}:${e.ageBand}`;
      if (!criticalMap.has(key)) criticalMap.set(key, []);
      criticalMap.get(key)!.push(e.setIndex);
    }
  }

  const criticalGaps = [...criticalMap.entries()]
    .filter(([, sets]) => sets.length === 6)
    .map(([key, sets]) => {
      const [subSkill, ageBand] = key.split(':');
      return { subSkill, ageBand: ageBand as AgeBand, missingSets: sets };
    });

  // Generation queue — HIGH priority first, sorted by sub-skill then band
  const generationQueue = report
    .filter(e => !e.isAuthored)
    .map(e => ({
      subSkill: e.subSkill,
      ageBand: e.ageBand,
      setIndex: e.setIndex,
      priority: e.priority,
      suggestedTheme: getSuggestedTheme(e.subSkill, e.ageBand, e.setIndex),
    }));

  return {
    total,
    authored,
    fallback,
    missing,
    percentComplete: Math.round((authored / total) * 100),
    criticalGaps,
    generationQueue,
  };
}

// ── CLI output (run directly with tsx) ──────────────────────────────────────

if (typeof process !== 'undefined' && process.argv[1]?.includes('eqCoverageGapAnalyzer')) {
  const report = generateGapReport();
  const summary = summarizeCoverage(report);

  console.log('\n═══════════════════════════════════════════════════════════');
  console.log(' EQ CONTENT COVERAGE GAP REPORT — pequeMente Think-Feel');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`  Total sets defined:    ${summary.total} (10 sub-skills × 5 bands × 6 sets)`);
  console.log(`  ✅ Authored:           ${summary.authored}`);
  console.log(`  ⚠️  Fallback (stubs):  ${summary.fallback}`);
  console.log(`  📊 Complete:           ${summary.percentComplete}%`);
  console.log('');

  if (summary.criticalGaps.length > 0) {
    console.log(`  ❌ Critical Gaps (ALL sets are stubs) — ${summary.criticalGaps.length} combinations:`);
    for (const g of summary.criticalGaps) {
      console.log(`     ${g.subSkill.padEnd(30)} ${g.ageBand}`);
    }
    console.log('');
  }

  console.log('  📋 GENERATION QUEUE (copy these to external AI, batch of 5 sets at a time):');
  console.log('  ─────────────────────────────────────────────────────────────────────────');
  for (const item of summary.generationQueue.slice(0, 30)) {
    console.log(
      `  ${item.priority.padEnd(6)} subSkillId="${item.subSkill}", ageBand="${item.ageBand}", setIndex=${item.setIndex}, theme="${item.suggestedTheme}"`,
    );
  }

  if (summary.generationQueue.length > 30) {
    console.log(`  ... and ${summary.generationQueue.length - 30} more. See full queue in code.`);
  }

  console.log('\n  ℹ️   To generate: copy 5 items from GENERATION QUEUE,');
  console.log('       paste to external AI with doc/AI_CONTENT_GENERATION_PROMPT_TEMPLATE.md');
  console.log('       Section A, then drop output into eqDimensionedQuestions.ts CONTENT_BANK.\n');
}

