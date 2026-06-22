// @vitest-environment jsdom

import * as React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { LanguageProvider, useLanguage } from '../LanguageContext';

function SetAr() {
  const { setLanguage } = useLanguage();
  React.useEffect(() => {
    setLanguage('ar');
  }, [setLanguage]);
  return null;
}

describe('LanguageContext RTL behavior', () => {
  it('sets document.dir=rtl and adds font-arabic class for `ar`', async () => {
    render(
      <LanguageProvider>
        <SetAr />
      </LanguageProvider>,
    );

    // effect runs synchronously in jsdom for this small test
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.classList.contains('font-arabic')).toBe(true);
  });
});
