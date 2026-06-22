import type { GameModuleProps } from '../../_platform/registry/ModuleManifest';
import ClockMaster from '../../clock-master';

export default function HoraEspanolaAlias(props: GameModuleProps) {
  return <ClockMaster {...props} forcedLocale="es" />;
}
