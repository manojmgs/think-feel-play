// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import OllamaArchitectPage from '../OllamaArchitectPage';

function createMockApiFetch() {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith('/api/tags')) {
      return {
        ok: true,
        status: 200,
        statusText: 'OK',
        text: async () =>
          JSON.stringify({
            models: [{ name: 'gemma3:4b', model: 'gemma3:4b', size: 3350272403 }],
          }),
      };
    }
    if (url.startsWith('/__architect/context')) {
      return {
        ok: true,
        json: async () => ({
          repoSummary: 'Workspace packages: shared, pedagogy',
          matchedFiles: [{ path: 'doc/ARCHITECT.md', score: 8, excerpt: 'Hexagonal architecture' }],
        }),
      };
    }
    return {
      ok: true,
      json: async () => ({
        message: { content: 'In Java terms, IStoragePort maps to a Spring repository port interface.' },
        eval_count: 25,
        eval_duration: 1_000_000_000,
      }),
    };
  });
}

describe('OllamaArchitectPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('loads /api/tags on mount and answers an architect question via /api/chat', async () => {
    vi.stubGlobal('fetch', createMockApiFetch());
    render(<OllamaArchitectPage />);

    await waitFor(() => {
      expect(screen.getAllByText('gemma3:4b').length).toBeGreaterThan(0);
    });

    fireEvent.change(screen.getByLabelText('Architectural question'), {
      target: { value: 'How does IStoragePort compare to Java?' },
    });
    fireEvent.click(screen.getByTestId('ask-architect-btn'));

    await waitFor(() => {
      expect(
        screen.getByText('In Java terms, IStoragePort maps to a Spring repository port interface.'),
      ).toBeInTheDocument();
    });
    expect(screen.getByText('doc/ARCHITECT.md')).toBeInTheDocument();
  });
});
