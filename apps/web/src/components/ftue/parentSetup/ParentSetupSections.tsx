/**
 * ParentSetupSections - presentational subsections for the parent setup card.
 */

import { motion } from 'framer-motion';
import { Mail, Clock, Shield, CalendarDays } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  type ParentSetupCopy,
  formatFtueComplianceText,
} from '../ftueComplianceCopy';
import { type ParentSettings, buildScreenTimeOptions, parseParentAge } from './parentSetup.domain';
import { type ParentSetupTheme } from './parentSetupTheme';

interface SectionProps {
  copy: ParentSetupCopy;
  theme: ParentSetupTheme;
  settings: ParentSettings;
  displayChildName: string;
  onUpdate: <K extends keyof ParentSettings>(key: K, value: ParentSettings[K]) => void;
}

interface NumberedHeaderProps {
  index: number;
  badgeClass: string;
  icon: React.ReactNode;
  title: string;
  titleClass: string;
  suffix?: React.ReactNode;
}

function NumberedHeader({ index, badgeClass, icon, title, titleClass, suffix }: NumberedHeaderProps) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${badgeClass}`}>
        <span className="text-sm font-bold text-white">{index}</span>
      </div>
      <Label className={`text-base font-bold flex items-center gap-2 ${titleClass}`}>
        {icon}
        {title}
        {suffix}
      </Label>
    </div>
  );
}

export function EmailSection({ copy, theme, settings, displayChildName, onUpdate }: SectionProps) {
  return (
    <div className={`rounded-xl p-4 border ${theme.sections.email}`}>
      <NumberedHeader
        index={1}
        badgeClass="bg-blue-500"
        icon={<Mail className="w-4 h-4" />}
        title={copy.weeklyReportsTitle}
        titleClass={theme.text.sectionTitle}
      />
      <Input
        type="email"
        value={settings.email}
        onChange={(e) => onUpdate('email', e.target.value)}
        placeholder="parent@example.com"
        className={`h-12 ${theme.isDark ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-500' : 'border-blue-200'}`}
      />
      <p className={`text-xs mt-2 ml-1 flex items-center gap-1 ${theme.text.hint}`}>
        📧 {formatFtueComplianceText(copy.weeklyReportsDescription, { childName: displayChildName })}
      </p>
    </div>
  );
}

export function ScreenTimeSection({ copy, theme, settings, onUpdate }: SectionProps) {
  const options = buildScreenTimeOptions(copy.screenTimeOptions);
  return (
    <div className={`rounded-xl p-4 border ${theme.sections.screenTime}`}>
      <NumberedHeader
        index={2}
        badgeClass="bg-amber-500"
        icon={<Clock className="w-4 h-4" />}
        title={copy.screenTimeLimitTitle}
        titleClass={theme.text.sectionTitle}
      />
      <div className="grid grid-cols-2 gap-2">
        {options.map((limit) => {
          const selected = settings.screenTimeLimit === limit.value;
          return (
            <motion.button
              key={limit.value}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onUpdate('screenTimeLimit', limit.value)}
              className={`p-3 rounded-xl text-left transition-all border-2 ${
                selected
                  ? theme.isDark
                    ? 'border-amber-400 bg-amber-500/20 shadow-lg shadow-amber-500/20'
                    : 'border-amber-500 bg-amber-100 shadow-md'
                  : theme.isDark
                    ? 'border-gray-600 bg-gray-800/50 hover:border-amber-500/50'
                    : 'border-amber-200 bg-white hover:border-amber-400'
              }`}
            >
              <div className={`font-bold text-sm ${selected ? (theme.isDark ? 'text-amber-300' : 'text-amber-800') : theme.text.label}`}>
                {limit.label}
              </div>
              <div className={`text-[10px] ${theme.isDark ? 'text-gray-400' : 'text-amber-600'}`}>{limit.description}</div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

interface FilterRowProps {
  id: string;
  checked: boolean;
  onToggle: (checked: boolean) => void;
  label: string;
  description: string;
  activeClass: string;
  checkboxClass: string;
  labelClass: string;
  descClass: string;
  isDark: boolean;
}

function FilterRow({ id, checked, onToggle, label, description, activeClass, checkboxClass, labelClass, descClass, isDark }: FilterRowProps) {
  const inactive = isDark ? 'bg-gray-800/50 border-gray-600' : 'bg-white border-gray-200';
  return (
    <div className={`flex items-center space-x-3 p-3 rounded-xl border-2 transition-all ${checked ? activeClass : inactive}`}>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(value) => onToggle(value as boolean)}
        className={checkboxClass}
      />
      <div className="flex-1">
        <Label htmlFor={id} className={`cursor-pointer ${labelClass}`}>{label}</Label>
        <p className={`text-xs ${descClass}`}>{description}</p>
      </div>
    </div>
  );
}

export function FiltersSection({ copy, theme, settings, displayChildName, onUpdate }: SectionProps) {
  return (
    <div className={`rounded-xl p-4 border ${theme.sections.filters}`}>
      <NumberedHeader
        index={3}
        badgeClass="bg-green-500"
        icon={<Shield className="w-4 h-4" />}
        title={copy.contentFiltersTitle}
        titleClass={theme.text.sectionTitle}
      />
      <div className="space-y-2">
        <FilterRow
          id="age-appropriate"
          checked={settings.ageAppropriateOnly}
          onToggle={(value) => onUpdate('ageAppropriateOnly', value)}
          label={copy.ageAppropriateOnlyLabel}
          description={formatFtueComplianceText(copy.ageAppropriateOnlyDescription, { childName: displayChildName })}
          activeClass={theme.isDark ? 'bg-green-500/20 border-green-400' : 'bg-green-100 border-green-400'}
          checkboxClass="data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
          labelClass={`font-bold ${theme.isDark ? 'text-green-300' : 'text-green-800'}`}
          descClass={theme.isDark ? 'text-gray-400' : 'text-green-600'}
          isDark={theme.isDark}
        />
        <FilterRow
          id="competitive"
          checked={settings.allowCompetitive}
          onToggle={(value) => onUpdate('allowCompetitive', value)}
          label={copy.competitiveGamesLabel}
          description={copy.competitiveGamesDescription}
          activeClass={theme.isDark ? 'bg-amber-500/20 border-amber-400' : 'bg-amber-50 border-amber-300'}
          checkboxClass="data-[state=checked]:bg-amber-500 data-[state=checked]:border-amber-500"
          labelClass={`font-medium ${theme.text.label}`}
          descClass={theme.text.hint}
          isDark={theme.isDark}
        />
        <FilterRow
          id="social"
          checked={settings.allowSocial}
          onToggle={(value) => onUpdate('allowSocial', value)}
          label={copy.socialFeaturesLabel}
          description={copy.socialFeaturesDescription}
          activeClass={theme.isDark ? 'bg-purple-500/20 border-purple-400' : 'bg-purple-50 border-purple-300'}
          checkboxClass="data-[state=checked]:bg-purple-500 data-[state=checked]:border-purple-500"
          labelClass={`font-medium ${theme.text.label}`}
          descClass={theme.text.hint}
          isDark={theme.isDark}
        />
      </div>
    </div>
  );
}

export function ParentAgeSection({ copy, theme, settings, onUpdate }: SectionProps) {
  return (
    <div className={`rounded-xl p-4 border ${theme.sections.optional}`}>
      <NumberedHeader
        index={4}
        badgeClass={theme.isDark ? 'bg-gray-600' : 'bg-gray-400'}
        icon={<CalendarDays className="w-4 h-4" />}
        title={copy.parentAgeTitle}
        titleClass={theme.text.sectionTitle}
        suffix={<span className="text-xs font-normal opacity-70">{copy.parentAgeOptionalLabel}</span>}
      />
      <Input
        type="number"
        value={settings.parentAge ?? ''}
        onChange={(e) => onUpdate('parentAge', parseParentAge(e.target.value))}
        placeholder={copy.parentAgePlaceholder}
        className={`h-12 ${theme.isDark ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-500' : 'border-gray-200'}`}
      />
      <p className={`text-xs mt-2 ml-1 ${theme.text.hint}`}>
        💡 {copy.parentAgeHint}
      </p>
    </div>
  );
}

export function ChildScopeNote({ copy, theme, displayChildName }: SectionProps) {
  return (
    <div className={`rounded-lg p-3 border ${theme.isDark ? 'bg-blue-900/20 border-blue-500/30' : 'bg-blue-50/50 border-blue-100'}`}>
      <p className={`text-xs flex items-start gap-2 ${theme.isDark ? 'text-blue-300' : 'text-blue-700'}`}>
        <span className="text-base">👶</span>
        <span>{formatFtueComplianceText(copy.childScopeNote, { childName: displayChildName })}</span>
      </p>
    </div>
  );
}
