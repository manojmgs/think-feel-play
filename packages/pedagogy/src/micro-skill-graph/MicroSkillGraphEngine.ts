/**
 * Micro-Skill Graph — Engine
 *
 * Builds and queries the micro-skill dependency graph.
 * Enables elite diagnosis: pinpoints exactly WHICH atomic capability
 * the child needs to develop.
 *
 * Pure logic — no I/O, no side effects.
 */

import type {
  MicroSkill,
  MicroSkillNode,
  MicroSkillGraph,
  MicroSkillMastery,
  MicroSkillDiagnosis,
} from './types';

/** Mastery threshold below which a micro-skill is "weak" */
const WEAK_THRESHOLD = 0.6;
/** Mastery threshold above which a micro-skill is "mastered" */
const MASTERY_THRESHOLD = 0.85;

export class MicroSkillGraphEngine {
  /**
   * Build a graph from a flat list of micro-skills.
   * Links prerequisites → dependents automatically.
   */
  buildGraph(parentSubSkillId: string, microSkills: readonly MicroSkill[]): MicroSkillGraph {
    const nodes = new Map<string, MicroSkillNode>();

    // First pass: create nodes
    for (const skill of microSkills) {
      nodes.set(skill.id, {
        skill,
        dependents: [],
        prerequisites: [...skill.prerequisites],
      });
    }

    // Second pass: wire dependents
    for (const skill of microSkills) {
      for (const prereqId of skill.prerequisites) {
        const prereqNode = nodes.get(prereqId);
        if (prereqNode) {
          nodes.set(prereqId, {
            ...prereqNode,
            dependents: [...prereqNode.dependents, skill.id],
          });
        }
      }
    }

    return { nodes, parentSubSkillId, size: nodes.size };
  }

  /**
   * Diagnose which micro-skills need attention.
   */
  diagnose(
    graph: MicroSkillGraph,
    masteryMap: ReadonlyMap<string, MicroSkillMastery>,
  ): MicroSkillDiagnosis {
    const weak: MicroSkillNode[] = [];
    const mastered: MicroSkillNode[] = [];
    const readyToUnlock: MicroSkillNode[] = [];

    for (const [id, node] of graph.nodes) {
      const mastery = masteryMap.get(id);
      const accuracy = mastery?.accuracy ?? 0;

      if (accuracy >= MASTERY_THRESHOLD) {
        mastered.push(node);
      } else if (accuracy < WEAK_THRESHOLD) {
        weak.push(node);
      }
    }

    // Ready to unlock: prerequisites all mastered, but this one not yet attempted
    for (const [id, node] of graph.nodes) {
      const mastery = masteryMap.get(id);
      if (mastery && mastery.totalAttempts > 0) continue;

      const allPrereqsMet = node.prerequisites.every((prereqId) => {
        const prereqMastery = masteryMap.get(prereqId);
        return prereqMastery && prereqMastery.accuracy >= MASTERY_THRESHOLD;
      });

      if (allPrereqsMet && node.prerequisites.length > 0) {
        readyToUnlock.push(node);
      }
    }

    const summary = this.buildSummary(weak, mastered, readyToUnlock, graph.size);
    return { weakMicroSkills: weak, readyToUnlock, mastered, summary };
  }

  /**
   * Get the next micro-skills to focus on (weak + unlockable).
   */
  getNextFocus(
    graph: MicroSkillGraph,
    masteryMap: ReadonlyMap<string, MicroSkillMastery>,
    maxResults: number = 3,
  ): readonly MicroSkillNode[] {
    const diagnosis = this.diagnose(graph, masteryMap);
    // Prioritize: ready-to-unlock first (fresh challenge), then weak
    const candidates = [...diagnosis.readyToUnlock, ...diagnosis.weakMicroSkills];
    return candidates.slice(0, maxResults);
  }

  /**
   * Check if all prerequisites for a micro-skill are satisfied.
   */
  arePrerequisitesMet(
    graph: MicroSkillGraph,
    microSkillId: string,
    masteryMap: ReadonlyMap<string, MicroSkillMastery>,
  ): boolean {
    const node = graph.nodes.get(microSkillId);
    if (!node) return false;
    return node.prerequisites.every((prereqId) => {
      const m = masteryMap.get(prereqId);
      return m && m.accuracy >= MASTERY_THRESHOLD;
    });
  }

  // ── Private ──

  private buildSummary(
    weak: readonly MicroSkillNode[],
    mastered: readonly MicroSkillNode[],
    ready: readonly MicroSkillNode[],
    total: number,
  ): string {
    const pct = total > 0 ? Math.round((mastered.length / total) * 100) : 0;
    if (weak.length === 0) return `All micro-skills progressing well (${pct}% mastered).`;
    const weakNames = weak.slice(0, 3).map((n) => n.skill.label).join(', ');
    return `${pct}% mastered. Focus areas: ${weakNames}.${ready.length > 0 ? ` ${ready.length} new skill(s) ready to unlock.` : ''}`;
  }
}

