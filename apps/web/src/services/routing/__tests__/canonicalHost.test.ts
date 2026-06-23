import { describe, expect, it } from 'vitest';
import { getCanonicalHostRedirectUrl } from '../canonicalHost';

function asLocation(url: string): Location {
  return new URL(url) as unknown as Location;
}

describe('getCanonicalHostRedirectUrl', () => {
  it('redirects the legacy Vercel alias to the canonical production host', () => {
    expect(getCanonicalHostRedirectUrl(asLocation('https://think-feel-play-manojmgs-manojmgsp.vercel.app/auth/callback?code=abc#token')))
      .toBe('https://think-feel-play.vercel.app/auth/callback?code=abc#token');
  });

  it('does not redirect the canonical production host', () => {
    expect(getCanonicalHostRedirectUrl(asLocation('https://think-feel-play.vercel.app/ftue'))).toBeNull();
  });
});
