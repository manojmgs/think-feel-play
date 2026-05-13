import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DemoMigrationService,
  type ReengagementPrompt,
} from '@/services/demo/DemoMigrationService';
import { loadDemoKidSession, incrementConversionAttempts } from '@/services/storage/demoKidStore';

interface DemoConversionBannerProps {
  lang?: string;
  onDismiss?: () => void;
}

function bannerStyle(type: 'day3' | 'day6'): string {
  return type === 'day6'
    ? 'bg-amber-50 border-amber-300'
    : 'bg-emerald-50 border-emerald-300';
}

function ExpiryNote({ daysRemaining }: { daysRemaining: number }) {
  if (daysRemaining > 1) return null;
  return (
    <p className="text-xs text-amber-700 mt-1">
      {daysRemaining === 0 ? 'Data clears today' : '1 day remaining'}
    </p>
  );
}

const DemoConversionBanner: React.FC<DemoConversionBannerProps> = ({ lang = 'en', onDismiss }) => {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState<ReengagementPrompt | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadDemoKidSession().then(session => {
      if (!session || cancelled) return;
      const p = DemoMigrationService.getReengagementPrompt(session, lang);
      if (!cancelled) setPrompt(p);
    });
    return () => { cancelled = true; };
  }, [lang]);

  if (!prompt || dismissed) return null;

  const handleCta = async () => { await incrementConversionAttempts(); navigate('/ftue'); };
  const handleDismiss = () => { setDismissed(true); onDismiss?.(); };

  return (
    <div role="alert" aria-live="polite" data-testid="demo-conversion-banner"
      className={`fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 border rounded-xl p-4 shadow-lg z-50 ${bannerStyle(prompt.type!)}`}
    >
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <p className="font-semibold text-gray-900 text-sm">{prompt.headline}</p>
          <p className="text-gray-600 text-xs mt-1">{prompt.body}</p>
          <ExpiryNote daysRemaining={prompt.daysRemaining} />
        </div>
        <button aria-label="Dismiss" onClick={handleDismiss} className="text-gray-400 hover:text-gray-600 text-lg leading-none">×</button>
      </div>
      <button onClick={handleCta} data-testid="demo-conversion-cta"
        className="mt-3 w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors">
        {prompt.cta}
      </button>
    </div>
  );
};

export default DemoConversionBanner;

