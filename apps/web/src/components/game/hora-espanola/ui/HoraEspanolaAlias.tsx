import type { GameModuleProps } from '../../_platform/registry/ModuleManifest';
import ClockMaster from '../../clock-master';

export default function HoraEspanolaAlias(props: GameModuleProps) {
  // Locale is no longer forced to Spanish — the module follows the global app
  // language (changed via the floating language switcher), matching other modules.
  return <ClockMaster {...props} />;
}
