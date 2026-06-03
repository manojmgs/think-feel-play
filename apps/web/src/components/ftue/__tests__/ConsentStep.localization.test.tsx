// @vitest-environment jsdom

import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ConsentStep } from '../steps/ConsentStep';

describe('ConsentStep localization', () => {
  it('renders the Hindi consent copy without English labels', () => {
    render(
      <ConsentStep
        language="hi"
        childName="आरव"
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    expect(screen.getByText('आरव के लिए सहमति')).toBeTruthy();
    expect(screen.getByText('थिंकिंग सत्रों के दौरान हम क्या सहेज सकते हैं और कैसे उपयोग कर सकते हैं, चुनें।')).toBeTruthy();
    expect(screen.getByText('आवश्यक — इस डिवाइस पर प्रगति सहेजें')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'सहमति सहेजें' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'वापस' })).toBeTruthy();
  });
});
