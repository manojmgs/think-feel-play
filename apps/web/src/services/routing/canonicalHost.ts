const CANONICAL_ORIGIN = 'https://think-feel-play.vercel.app';

const LEGACY_HOSTS = new Set([
  'think-feel-play-manojmgs-manojmgsp.vercel.app',
]);

export function getCanonicalHostRedirectUrl(location: Location): string | null {
  if (!LEGACY_HOSTS.has(location.hostname)) return null;
  return `${CANONICAL_ORIGIN}${location.pathname}${location.search}${location.hash}`;
}
