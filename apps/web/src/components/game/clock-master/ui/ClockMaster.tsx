import type { GameModuleProps } from '../../_platform/registry/ModuleManifest';
import HoraEspanola from '../../hora-espanola/ui/HoraEspanola';

export interface ClockMasterProps extends GameModuleProps {
  readonly locale?: string;
  readonly forcedLocale?: string;
}

export default function ClockMaster({ locale, forcedLocale, ...props }: ClockMasterProps) {
  return <HoraEspanola {...props} forcedLocale={forcedLocale ?? locale} />;
}
