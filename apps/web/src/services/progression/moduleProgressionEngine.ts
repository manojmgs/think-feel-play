/**
 * Module Progression Engine (local-first)
 *
 * Goal:
 * - Provide a configurable, reusable unlocking mechanism for any module/game.
 * - Keep logic explicit and easy to audit.
 * - Avoid coupling to React/UI.
 */

export type ProgressionUnlockPolicy = 'all' | 'any';

export interface KeyValueStoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface ModuleProgressionConfig<Stage extends string, Activity extends string> {
  moduleId: string;
  version: number;
  stagesOrder: readonly Stage[];
  defaultUnlockedStages: readonly Stage[];
  requirementsByStage: Record<Stage, readonly Activity[]>;
  unlockPercentThreshold: number; // typically 80
  unlockPolicy: ProgressionUnlockPolicy;
}

export interface ModuleProgressionState<Stage extends string, Activity extends string> {
  version: number;
  profileId: string;
  moduleId: string;
  unlockedStages: Stage[];
  bestScoreByStageAndActivity: Partial<Record<Stage, Partial<Record<Activity, number>>>>;
  updatedAtIso: string;
}

export function defaultModuleProgressionState<Stage extends string, Activity extends string>(
  config: ModuleProgressionConfig<Stage, Activity>,
  profileId: string
): ModuleProgressionState<Stage, Activity> {
  return {
    version: config.version,
    profileId,
    moduleId: config.moduleId,
    unlockedStages: [...config.defaultUnlockedStages],
    bestScoreByStageAndActivity: {},
    updatedAtIso: new Date().toISOString(),
  };
}

function storageKey(moduleId: string, version: number, profileId: string): string {
  return `module_progress_v${version}:${moduleId}:${profileId}`;
}

export function loadModuleProgressionState<Stage extends string, Activity extends string>(
  storage: KeyValueStoragePort,
  config: ModuleProgressionConfig<Stage, Activity>,
  profileId: string
): ModuleProgressionState<Stage, Activity> {
  const raw = storage.getItem(storageKey(config.moduleId, config.version, profileId));
  if (!raw) return defaultModuleProgressionState(config, profileId);

  try {
    const parsed = JSON.parse(raw) as Partial<ModuleProgressionState<Stage, Activity>> | null;
    if (!parsed || parsed.version !== config.version || parsed.profileId !== profileId || parsed.moduleId !== config.moduleId) {
      return defaultModuleProgressionState(config, profileId);
    }

    const unlockedStages = Array.isArray(parsed.unlockedStages)
      ? (parsed.unlockedStages as Stage[])
      : [...config.defaultUnlockedStages];

    return {
      ...defaultModuleProgressionState(config, profileId),
      ...parsed,
      unlockedStages: unlockedStages.length ? unlockedStages : [...config.defaultUnlockedStages],
      updatedAtIso: new Date().toISOString(),
    };
  } catch {
    return defaultModuleProgressionState(config, profileId);
  }
}

export function persistModuleProgressionState<Stage extends string, Activity extends string>(
  storage: KeyValueStoragePort,
  config: ModuleProgressionConfig<Stage, Activity>,
  state: ModuleProgressionState<Stage, Activity>
): void {
  storage.setItem(
    storageKey(config.moduleId, config.version, state.profileId),
    JSON.stringify({ ...state, updatedAtIso: new Date().toISOString() })
  );
}

export function getHighestUnlockedStage<Stage extends string, Activity extends string>(
  config: ModuleProgressionConfig<Stage, Activity>,
  state: ModuleProgressionState<Stage, Activity>
): Stage {
  let highest = config.stagesOrder[0];
  for (const stage of config.stagesOrder) {
    if (state.unlockedStages.includes(stage)) highest = stage;
  }
  return highest;
}

export function getNextStage<Stage extends string, Activity extends string>(
  config: ModuleProgressionConfig<Stage, Activity>,
  current: Stage
): Stage | null {
  const idx = config.stagesOrder.indexOf(current);
  if (idx < 0) return null;
  return (config.stagesOrder[idx + 1] ?? null) as Stage | null;
}

export function recordActivityResultAndMaybeUnlock<Stage extends string, Activity extends string>(
  storage: KeyValueStoragePort,
  config: ModuleProgressionConfig<Stage, Activity>,
  state: ModuleProgressionState<Stage, Activity>,
  params: {
    playedStage: Stage;
    activity: Activity;
    scorePercent: number;
  }
): ModuleProgressionState<Stage, Activity> {
  const bestByStage: Partial<Record<Stage, Partial<Record<Activity, number>>>> = {
    ...(state.bestScoreByStageAndActivity ?? {}),
  };
  const prevStageRecord: Partial<Record<Activity, number>> = bestByStage[params.playedStage] ?? {};
  const prevBest = prevStageRecord[params.activity] ?? 0;
  const nextBest = Math.max(prevBest, Math.round(params.scorePercent));

  bestByStage[params.playedStage] = { ...prevStageRecord, [params.activity]: nextBest };

  const nextStage = getNextStage(config, params.playedStage);
  const requirements = config.requirementsByStage[params.playedStage] ?? [];

  let unlockedStages = [...state.unlockedStages];

  if (nextStage && !unlockedStages.includes(nextStage)) {
    const recordForStage: Partial<Record<Activity, number>> = bestByStage[params.playedStage] ?? {};
    const threshold = config.unlockPercentThreshold;

    const passedCount = requirements.filter((act) => (recordForStage[act] ?? 0) >= threshold).length;

    const shouldUnlock = config.unlockPolicy === 'all'
      ? requirements.length > 0 && passedCount === requirements.length
      : requirements.length > 0 && passedCount >= 1;

    if (shouldUnlock) {
      unlockedStages = [...unlockedStages, nextStage];
    }
  }

  const nextState: ModuleProgressionState<Stage, Activity> = {
    ...state,
    bestScoreByStageAndActivity: bestByStage,
    unlockedStages,
    updatedAtIso: new Date().toISOString(),
  };

  persistModuleProgressionState(storage, config, nextState);
  return nextState;
}
