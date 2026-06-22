/**
 * Dev-only visual QA harness for reviewing the premium theme picker across all age bands.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AGE_BANDS, type AgeBand } from '@/config/ageBands';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { ThemeProvider, useTheme } from './ThemeContext';
import ThemeSwitcherFloat from './ThemeSwitcherFloat';
import { getAgeExperience } from './ageExperience';
import { getAppropriateThemesForAge, getThemeForAgeBand } from './kidThemes';

const AGE_BAND_SEQUENCE: AgeBand[] = [AGE_BANDS.TINY_EXPLORERS, AGE_BANDS.EARLY_EXPLORERS, AGE_BANDS.YOUNG_THINKERS, AGE_BANDS.PRETEENS, AGE_BANDS.TEENS];

interface StorageBridge {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

type PreviewSummary = {
  ageBand: AgeBand;
  ageLabel: string;
  title: string;
  defaultTheme: string;
  defaultEmoji: string;
  recommendedThemes: string[];
  ageExperience: ReturnType<typeof getAgeExperience>;
};

function useMemoryStorageBridge(): { ready: boolean; clearPreviewStorage: () => void } {
  const storeRef = useRef(new Map<string, string>());
  const [ready, setReady] = useState(false);

  useEffect(() => {
	const bridge = browserStorage as unknown as StorageBridge;
	const original: StorageBridge = {
	  getItem: bridge.getItem.bind(browserStorage),
	  setItem: bridge.setItem.bind(browserStorage),
	  removeItem: bridge.removeItem.bind(browserStorage),
	};

	bridge.getItem = (key) => storeRef.current.get(key) ?? null;
	bridge.setItem = (key, value) => {
	  storeRef.current.set(key, value);
	};
	bridge.removeItem = (key) => {
	  storeRef.current.delete(key);
	};

	setReady(true);

	return () => {
	  bridge.getItem = original.getItem;
	  bridge.setItem = original.setItem;
	  bridge.removeItem = original.removeItem;
	};
  }, []);

  const clearPreviewStorage = useCallback(() => {
	storeRef.current.clear();
  }, []);

  return { ready, clearPreviewStorage };
}

function buildSummary(ageBand: AgeBand): PreviewSummary {
  const ageExperience = getAgeExperience(ageBand);
  const defaultTheme = getThemeForAgeBand(ageBand);
  const recommendedThemes = getAppropriateThemesForAge(ageBand);

  return {
	ageBand,
	ageLabel: ageExperience.label,
	title: ageExperience.themePickerTitle,
	defaultTheme: defaultTheme.name,
	defaultEmoji: defaultTheme.emoji,
	recommendedThemes: recommendedThemes.map((theme) => theme.name),
	ageExperience,
  };
}

function Flag({ label, value }: { label: string; value: string }) {
  return (
	<span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-200">
	  <span className="uppercase tracking-[0.14em] text-slate-400">{label}</span>
	  <span className="font-medium text-white">{value}</span>
	</span>
  );
}

function SummaryCard({ summary, active, onSelect }: { summary: PreviewSummary; active: boolean; onSelect: () => void }) {
  return (
	<button
	  type="button"
	  onClick={onSelect}
	  className={`w-full rounded-3xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${active ? 'border-cyan-300/60 bg-cyan-400/10' : 'border-white/10 bg-white/5'}`}
	>
	  <div className="flex items-start justify-between gap-3">
		<div>
		  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/90">{summary.ageLabel}</p>
		  <h3 className="mt-1 text-lg font-bold text-white">{summary.title}</h3>
		</div>
		<span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold text-white">{summary.ageBand}</span>
	  </div>

	  <div className="mt-3 rounded-2xl border border-white/10 bg-slate-950/40 p-3 text-sm text-slate-200">
		<div className="flex items-center gap-2">
		  <span className="text-xl">{summary.defaultEmoji}</span>
		  <span className="font-semibold">Default theme:</span>
		  <span>{summary.defaultTheme}</span>
		</div>
		<p className="mt-2 text-slate-300">Recommended themes ({summary.recommendedThemes.length}): {summary.recommendedThemes.join(' • ')}</p>
	  </div>

	  <div className="mt-3 flex flex-wrap gap-2">
		<Flag label="Density" value={summary.ageExperience.uiDensity} />
		<Flag label="Motion" value={summary.ageExperience.motionLevel} />
		<Flag label="Rewards" value={summary.ageExperience.rewardStyle} />
		<Flag label="Tone" value={summary.ageExperience.languageTone} />
		<Flag label="Card" value={summary.ageExperience.preferredCardSize} />
		<Flag label="Details" value={summary.ageExperience.showDetailedDescriptions ? 'on' : 'off'} />
		<Flag label="Mascot" value={summary.ageExperience.showMascotGreeting ? 'on' : 'off'} />
	  </div>
	</button>
  );
}

function PreviewSurface({ selectedAgeBand }: { selectedAgeBand: AgeBand }) {
  const { activeTheme, ageExperience } = useTheme();
  const selected = useMemo(() => buildSummary(selectedAgeBand), [selectedAgeBand]);

  return (
	<div className="relative min-h-[640px] overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/80 shadow-2xl">
	  <div className="absolute inset-0 opacity-60" style={{ background: activeTheme.colors.gradient }} />
	  <div className="absolute inset-0 bg-gradient-to-br from-slate-950/30 via-slate-950/55 to-slate-950/80" />

	  <div className="relative flex h-full flex-col p-5 sm:p-6">
		<div className="flex flex-wrap items-start justify-between gap-3">
		  <div>
			<p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/75">Live preview</p>
			<h4 className="mt-1 text-2xl font-black text-white">{selected.ageLabel}</h4>
			<p className="mt-1 max-w-xl text-sm leading-6 text-white/80">Click the floating button to review the picker exactly as kids would experience it.</p>
		  </div>
		  <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-2 text-right text-xs text-white/85 backdrop-blur-sm">
			<div className="font-semibold">Active theme</div>
			<div className="mt-1 flex items-center gap-2 text-sm font-bold text-white"><span>{activeTheme.emoji}</span><span>{activeTheme.name}</span></div>
		  </div>
		</div>

		<div className="mt-4 flex flex-wrap gap-2">
		  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/90">Picker title: {ageExperience.themePickerTitle}</span>
		  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/90">Default theme: {selected.defaultTheme}</span>
		  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/90">Recommended: {selected.recommendedThemes.length}</span>
		</div>

		<div className="mt-6 flex-1 rounded-[1.75rem] border border-white/10 bg-slate-950/35 p-4 shadow-inner backdrop-blur-sm sm:p-5">
		  <div className="flex h-full min-h-[480px] flex-col justify-between rounded-[1.5rem] border border-white/5 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.08),_transparent_55%)] p-4 sm:p-6">
			<div className="max-w-xl">
			  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cyan-200/90">Dev-only review surface</p>
			  <p className="mt-3 text-lg font-semibold text-white">The floating switcher below is live and age-aware.</p>
			  <p className="mt-2 max-w-lg text-sm leading-6 text-slate-200/90">Preview storage is kept in memory only. Switching age bands resets the preview state so each review starts from the age default.</p>
			</div>

			<div className="self-start rounded-3xl border border-white/10 bg-white/8 px-4 py-3 text-sm text-white/90 backdrop-blur-sm">{selected.ageExperience.showMascotGreeting ? 'Mascot greeting enabled for this age band.' : 'Mascot greeting hidden for this age band.'}</div>
		  </div>
		</div>

		<ThemeSwitcherFloat position="bottom-left" />
	  </div>
	</div>
  );
}

export default function ThemeExperiencePreview() {
  const [selectedAgeBand, setSelectedAgeBand] = useState<AgeBand>(AGE_BANDS.EARLY_EXPLORERS);
  const { ready, clearPreviewStorage } = useMemoryStorageBridge();
  const summaries = useMemo(() => AGE_BAND_SEQUENCE.map((ageBand) => buildSummary(ageBand)), []);
  const selectedSummary = buildSummary(selectedAgeBand);

  const handleSelect = useCallback((ageBand: AgeBand) => {
	clearPreviewStorage();
	setSelectedAgeBand(ageBand);
  }, [clearPreviewStorage]);

  if (!ready) {
	return (
	  <div className="min-h-screen bg-slate-950 px-4 py-10 text-white sm:px-6 lg:px-8">
		<div className="mx-auto max-w-6xl rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
		  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/90">Theme Experience Preview</p>
		  <h1 className="mt-3 text-3xl font-black">Preparing preview bridge…</h1>
		  <p className="mt-2 text-sm text-slate-300">Initializing the in-memory storage bridge so the review surface stays dev-only.</p>
		</div>
	  </div>
	);
  }

  return (
	<div className="min-h-screen bg-slate-950 px-4 py-6 text-white sm:px-6 lg:px-8 lg:py-8">
	  <div className="mx-auto max-w-7xl space-y-6">
		<header className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-sm">
		  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200/90">Dev-only</p>
		  <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
			<div>
			  <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Theme Experience Preview</h1>
			  <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300 sm:text-base">Review the premium theme picker across all five age bands. The live preview is isolated to in-memory storage for this session.</p>
			</div>
			<div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 px-4 py-3 text-sm text-cyan-50">Selected age band: <span className="font-bold">{selectedSummary.ageLabel}</span></div>
		  </div>
		</header>

		<section className="grid gap-4 lg:grid-cols-2">
		  {summaries.map((summary) => (
			<SummaryCard key={summary.ageBand} summary={summary} active={summary.ageBand === selectedAgeBand} onSelect={() => handleSelect(summary.ageBand)} />
		  ))}
		</section>

		<section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
		  <ThemeProvider key={selectedAgeBand} initialAgeGroup={selectedAgeBand}>
			<PreviewSurface selectedAgeBand={selectedAgeBand} />
		  </ThemeProvider>

		  <aside className="space-y-4 rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur-sm">
			<div>
			  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/90">Selected configuration</p>
			  <h2 className="mt-2 text-2xl font-black text-white">{selectedSummary.ageLabel}</h2>
			</div>

			<div className="rounded-3xl border border-white/10 bg-slate-950/55 p-4">
			  <dl className="space-y-3 text-sm text-slate-200">
				<div className="flex items-center justify-between gap-3"><dt className="text-slate-400">Picker title</dt><dd className="font-semibold text-right text-white">{selectedSummary.title}</dd></div>
				<div className="flex items-center justify-between gap-3"><dt className="text-slate-400">Default theme</dt><dd className="font-semibold text-right text-white">{selectedSummary.defaultTheme}</dd></div>
				<div className="flex items-center justify-between gap-3"><dt className="text-slate-400">Recommended themes</dt><dd className="font-semibold text-right text-white">{selectedSummary.recommendedThemes.length}</dd></div>
				<div className="flex items-center justify-between gap-3"><dt className="text-slate-400">Card size</dt><dd className="font-semibold text-right text-white">{selectedSummary.ageExperience.preferredCardSize}</dd></div>
			  </dl>
			</div>

			<div className="rounded-3xl border border-white/10 bg-slate-950/55 p-4">
			  <p className="text-sm font-semibold text-white">Recommended worlds</p>
			  <ul className="mt-3 space-y-2 text-sm text-slate-300">
				{getAppropriateThemesForAge(selectedAgeBand).map((theme) => (
				  <li key={theme.id} className="flex items-center gap-2 rounded-2xl border border-white/5 bg-white/5 px-3 py-2"><span className="text-lg">{theme.emoji}</span><span className="font-medium text-white">{theme.name}</span></li>
				))}
			  </ul>
			</div>

			<div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/10 p-4 text-sm leading-6 text-cyan-50">
			  <p className="font-semibold">Storage note</p>
			  <p className="mt-1">This preview uses an in-memory storage bridge, so theme selection and reset actions do not write to persistent browser storage.</p>
			</div>
		  </aside>
		</section>
	  </div>
	</div>
  );
}


