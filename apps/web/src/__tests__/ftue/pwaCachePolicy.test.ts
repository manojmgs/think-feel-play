import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('PWA cache policy hard rules', () => {
  it('keeps compliance-critical routes out of the service worker cache', () => {
    const sw = readFileSync(join(process.cwd(), 'public', 'sw.js'), 'utf8');

    expect(sw).toContain("'/api/'");
    expect(sw).toContain("'/ftue'");
    expect(sw).toContain("'/auth'");
    expect(sw).toContain("'/parent'");
    expect(sw).toContain("'/admin'");
    expect(sw).toContain("'/app-version.json'");
    expect(sw).toContain("'/manifest.json'");
    expect(sw).toContain("'/embedded-games/'");
    expect(sw).toContain('networkFirstNavigation(request)');
    expect(sw).toContain("event.respondWith(fetch(request));");
    expect(sw).not.toContain("cache.put('/',");
  });

  it('publishes no-store headers for protected documents and immutable headers for assets', () => {
    const vercelConfig = JSON.parse(
      readFileSync(join(process.cwd(), '..', '..', 'vercel.json'), 'utf8'),
    ) as {
      headers?: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
    };

    expect(vercelConfig.headers).toEqual(expect.arrayContaining([
      {
        source: '/api/(.*)',
        headers: [{ key: 'Cache-Control', value: 'no-store, private' }],
      },
      {
        source: '/index.html',
        headers: [{ key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate' }],
      },
      {
        source: '/app-version.json',
        headers: [{ key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate' }],
      },
      {
        source: '/assets/(.*)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]));
  });
});
