import React, { useEffect, useRef, useState } from 'react';

type LyricLine = { start: number; text: string };

function parseTimestamp(ts: string) {
  const parts = ts.split(':').map(Number);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

function parseLyrics(raw: string, durationSec?: number): LyricLine[] {
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const timestamped: LyricLine[] = [];
  for (const l of lines) {
    const m = l.match(/^\s*\[?(\d{1,2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?)\]?\s*(.*)$/);
    if (m) {
      timestamped.push({ start: parseTimestamp(m[1]), text: m[2] || '' });
    } else {
      timestamped.push({ start: -1, text: l });
    }
  }
  const anyTimestamps = timestamped.some(x => x.start >= 0);
  if (anyTimestamps) {
    let last = 0;
    return timestamped.map(ln => {
      if (ln.start >= 0) { last = ln.start; return ln; }
      return { start: last, text: ln.text };
    });
  }
  const count = timestamped.length;
  const per = (durationSec && durationSec > 0) ? durationSec / Math.max(1, count) : 0;
  return timestamped.map((ln, i) => ({ start: per * i, text: ln.text }));
}

export default function MediaPresenter({
  src,
  lyricsPath,
}: {
  src: string;
  lyricsPath?: string;
}) {
  const elRef = useRef<HTMLVideoElement | null>(null);
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [duration, setDuration] = useState<number | undefined>(undefined);

  // Verification state
  const [verifying, setVerifying] = useState(false);
  const [isReachable, setIsReachable] = useState<boolean | null>(null);
  const [contentType, setContentType] = useState<string | null>(null);
  const [contentLength, setContentLength] = useState<number | null>(null);
  const [lyricsAvailable, setLyricsAvailable] = useState<boolean | null>(null);
  const [lyricsParseError, setLyricsParseError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function verifyMedia() {
      setVerifying(true);
      setIsReachable(null);
      setContentType(null);
      setContentLength(null);
      setLyricsAvailable(null);
      setLyricsParseError(null);

      // Try HEAD first. Some servers block HEAD; fallback to GET with range.
      try {
        const headResp = await fetch(src, { method: 'HEAD' });
        if (!mounted) return;
        if (headResp.ok) {
          setIsReachable(true);
          const ct = headResp.headers.get('content-type');
          const cl = headResp.headers.get('content-length');
          if (ct) setContentType(ct);
          if (cl) setContentLength(parseInt(cl, 10));
        } else {
          // fallback to small range GET
          const rangeResp = await fetch(src, { method: 'GET', headers: { Range: 'bytes=0-0' } });
          if (!mounted) return;
          setIsReachable(rangeResp.ok);
          const ct = rangeResp.headers.get('content-type');
          const cl = rangeResp.headers.get('content-length') || rangeResp.headers.get('content-range');
          if (ct) setContentType(ct);
          if (cl) {
            const m = cl.match(/(\d+)$/);
            if (m) setContentLength(parseInt(m[1], 10));
          }
        }
      } catch (e) {
        // network or CORS error
        console.warn('Media HEAD verification failed, will attempt GET on load', e);
        setIsReachable(false);
      }

      // Verify lyrics file if provided
      if (lyricsPath) {
        try {
          const r = await fetch(lyricsPath, { method: 'GET' });
          if (!mounted) return;
          if (!r.ok) {
            setLyricsAvailable(false);
            setLyricsParseError(`Lyrics fetch returned ${r.status}`);
          } else {
            const raw = await r.text();
            // attempt parse
            try {
              const parsed = parseLyrics(raw, duration);
              if (parsed.length === 0) {
                setLyricsAvailable(false);
                setLyricsParseError('Lyrics file empty or unparseable');
              } else {
                setLyricsAvailable(true);
                setLyrics(parsed);
              }
            } catch (pe) {
              setLyricsAvailable(false);
              setLyricsParseError(String(pe));
            }
          }
        } catch (e) {
          console.warn('Failed to fetch lyrics', e);
          setLyricsAvailable(false);
          setLyricsParseError('Network/CORS error while fetching lyrics');
        }
      }

      setVerifying(false);
    }

    verifyMedia();

    return () => { mounted = false; };
  }, [src, lyricsPath, duration]);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    function onTime() {
      const t = el.currentTime;
      let idx = 0;
      for (let i = 0; i < lyrics.length; i++) {
        if (lyrics[i].start <= t) idx = i;
        else break;
      }
      setCurrentIndex(idx);
    }
    function onLoadedMeta() {
      const d = el.duration;
      if (!isNaN(d)) setDuration(d);
      if (lyrics.length && lyrics[0]?.start === -1) {
        // reparse if needed
        fetch(lyricsPath || '')
          .then(r => r.text())
          .then(raw => setLyrics(parseLyrics(raw, el.duration)))
          .catch(() => {});
      }
    }
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('loadedmetadata', onLoadedMeta);
    return () => {
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('loadedmetadata', onLoadedMeta);
    };
  }, [lyrics, lyricsPath]);

  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <div style={{ width: 480 }}>
        {/* Verification summary above the player */}
        <div style={{ marginBottom: 8, padding: 8, border: '1px solid #eee', borderRadius: 8, background: '#fafafa' }}>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>Media verification</div>
          <div style={{ fontSize: 13 }}>
            <div>Source: <span style={{ fontFamily: 'monospace' }}>{src}</span></div>
            <div>Status: {verifying ? 'Checking…' : (isReachable ? 'Reachable' : 'Not reachable')}</div>
            <div>Type: {contentType || 'unknown'}</div>
            <div>Size: {contentLength ? `${contentLength} bytes` : 'unknown'}</div>
            {lyricsPath && (
              <div>
                Lyrics: {lyricsAvailable === null ? 'Checking…' : lyricsAvailable ? 'Available' : `Missing (${lyricsParseError || 'parse error'})`}
              </div>
            )}
          </div>
        </div>

        <video ref={elRef as React.RefObject<HTMLVideoElement>} src={src} controls style={{ width: '100%', background: '#000' }} />
      </div>
      <div style={{ flex: 1, maxHeight: 360, overflowY: 'auto', padding: 12, border: '1px solid #eee', borderRadius: 8 }}>
        <div style={{ marginBottom: 8, fontWeight: 600 }}>Lyrics</div>
        {lyrics.length === 0 && <div style={{ color: '#666' }}>No lyrics available.</div>}
        {lyrics.map((ln, i) => {
          const isActive = i === currentIndex;
          return (
            <div key={i} style={{ padding: '6px 8px', marginBottom: 4, background: isActive ? '#fff8c6' : 'transparent', borderRadius: 6, color: isActive ? '#2a2a2a' : '#444', fontWeight: isActive ? 700 : 400 }}>
              {ln.text}
            </div>
          );
        })}
      </div>
    </div>
  );
}
