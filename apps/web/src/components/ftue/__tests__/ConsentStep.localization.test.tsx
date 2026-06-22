// @vitest-environment jsdom

import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ConsentStep } from '../steps/ConsentStep';
const testMocks = vi.hoisted(() => ({
  fetchMock: vi.fn(),
  consentStoreSaveMock: vi.fn(),
}));

vi.mock('@/services/storage/consentStore', () => ({
  consentStore: {
    save: testMocks.consentStoreSaveMock,
  },
  CURRENT_CONSENT_VERSION: '2026-05-10-v1',
}));

const fetchMock = testMocks.fetchMock;
const consentStoreSaveMock = testMocks.consentStoreSaveMock;

describe('ConsentStep localization', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    consentStoreSaveMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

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

  it('advances only after the dual-gate save succeeds', async () => {
    const onComplete = vi.fn();
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200 });
    consentStoreSaveMock.mockResolvedValueOnce(undefined);

    render(
      <ConsentStep
        language="hi"
        childName="आरव"
        onComplete={onComplete}
        onBack={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'सहमति सहेजें' }));

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(consentStoreSaveMock).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith(expect.objectContaining({ locale: 'hi', acceptedAt: expect.any(String) }));
  });

  it('shows the localized cloud error and blocks progression', async () => {
    const onComplete = vi.fn();
    fetchMock.mockResolvedValue({ ok: false, status: 503 });

    render(
      <ConsentStep
        language="hi"
        childName="आरव"
        onComplete={onComplete}
        onBack={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'सहमति सहेजें' }));

    expect(await screen.findByText('हम अभी आपकी सहमति सहेज नहीं सके। कृपया अपना कनेक्शन जांचें और फिर से कोशिश करें।')).toBeTruthy();
    expect(onComplete).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('shows the localized storage error and blocks progression', async () => {
    const onComplete = vi.fn();
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200 });
    consentStoreSaveMock.mockRejectedValueOnce(new Error('QuotaExceededError'));

    render(
      <ConsentStep
        language="hi"
        childName="आरव"
        onComplete={onComplete}
        onBack={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'सहमति सहेजें' }));

    expect(await screen.findByText('स्टोरेज उपलब्ध नहीं है — कृपया अपने ब्राउज़र सेटिंग्स जांचें।')).toBeTruthy();
    expect(onComplete).not.toHaveBeenCalled();
  });
});
