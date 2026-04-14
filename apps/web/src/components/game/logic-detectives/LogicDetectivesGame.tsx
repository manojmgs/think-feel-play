/**
 * Logic Detectives — Root Game Component
 *
 * Entry point registered in the module registry.
 * Delegates to LogicDetectivesShell which drives the full FSM.
 */
import type { GameModuleProps } from '../_platform/registry/ModuleManifest';
import LogicDetectivesShell from './ui/LogicDetectivesShell';

export default function LogicDetectivesGame(props: GameModuleProps) {
  return <LogicDetectivesShell {...props} />;
}
