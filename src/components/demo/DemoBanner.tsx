import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function DemoBanner() {
  const { t } = useLanguage();
  return (
    <div className="w-full bg-yellow-100 text-yellow-900 py-2 px-4 text-center rounded-b-md shadow-sm mb-4">
      <strong>{t('common.demoBannerTitle') || 'Demo Mode'}</strong>
      <div className="text-sm">{t('common.demoBanner') || 'Demo data — not live. Data may be used in anonymized form for promotion.'}</div>
    </div>
  );
}
