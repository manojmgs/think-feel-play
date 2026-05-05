/**
 * LocalizedStringField — three-tab textarea (en / hi / es).
 *
 * Guards:
 *  - Shows a ✅/❌ badge per locale so author never forgets hi or es.
 *  - NEVER accepts plain string: always outputs LocalizedString { en, hi, es }.
 *
 * @module admin/eq-question-upload
 */

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import { isLocalizationComplete } from '@pequemente/shared/types/localizedString';

export interface LocalizedStringFieldProps {
  label: string;
  value: Partial<LocalizedString>;
  onChange: (val: LocalizedString) => void;
  rows?: number;
  disabled?: boolean;
  required?: boolean;
  /** Shown below the textarea as helper guidance */
  hint?: string;
}

const LOCALES: { key: keyof LocalizedString; flag: string; label: string }[] = [
  { key: 'en', flag: '🇬🇧', label: 'English' },
  { key: 'hi', flag: '🇮🇳', label: 'Hindi' },
  { key: 'es', flag: '🇪🇸', label: 'Español' },
];

export function LocalizedStringField({
  label,
  value,
  onChange,
  rows = 3,
  disabled = false,
  required = false,
  hint,
}: LocalizedStringFieldProps) {
  const [active, setActive] = useState<string>('en');

  const isComplete = isLocalizationComplete({
    en: value.en ?? '',
    hi: value.hi ?? '',
    es: value.es ?? '',
  });

  const handleChange = (locale: keyof LocalizedString, text: string) => {
    onChange({
      en: value.en ?? '',
      hi: value.hi ?? '',
      es: value.es ?? '',
      ...value,
      [locale]: text,
    } as LocalizedString);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <Label className="text-sm font-semibold">
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </Label>
        <Badge
          variant={isComplete ? 'default' : 'destructive'}
          className="text-xs"
        >
          {isComplete ? '✅ All locales' : '⚠️ Incomplete'}
        </Badge>
      </div>

      <Tabs value={active} onValueChange={setActive}>
        <TabsList className="h-auto flex flex-wrap">
          {LOCALES.map(({ key, flag, label: lbl }) => {
            const filled = !!value[key]?.trim();
            return (
              <TabsTrigger key={key} value={key} className="gap-1 text-xs h-7 flex-1 min-w-[96px]">
                {flag} {lbl}
                <span className={filled ? 'text-emerald-500' : 'text-orange-400'}>
                  {filled ? '●' : '○'}
                </span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {LOCALES.map(({ key }) => (
          <TabsContent key={key} value={key}>
            <Textarea
              value={value[key] ?? ''}
              onChange={(e) => handleChange(key, e.target.value)}
              rows={rows}
              disabled={disabled}
              placeholder={`Enter ${key === 'en' ? 'English' : key === 'hi' ? 'Hindi (हिंदी)' : 'Spanish (Español)'} text…`}
              className="font-mono text-sm resize-y"
            />
          </TabsContent>
        ))}
      </Tabs>

      {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
    </div>
  );
}

