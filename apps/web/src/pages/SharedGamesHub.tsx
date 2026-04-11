import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, ExternalLink, Gamepad2, Link2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SHAREABLE_GAMES } from '@/content/shareableGames';

function buildAbsoluteLink(path: string) {
  if (typeof window === 'undefined') return path;
  return new URL(path, window.location.origin).toString();
}

export default function SharedGamesHub() {
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const handleCopy = async (path: string, slug: string) => {
    const link = buildAbsoluteLink(path);

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(link);
      } else {
        window.prompt('Copy this game link:', link);
      }
      setCopiedSlug(slug);
      window.setTimeout(() => setCopiedSlug((current) => (current === slug ? null : current)), 1600);
    } catch {
      window.prompt('Copy this game link:', link);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
                <Gamepad2 className="h-4 w-4" />
                Shareable HTML games
              </div>
              <div>
                <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Client-ready deep links for standalone games</h1>
                <p className="mt-2 max-w-3xl text-sm text-slate-300 sm:text-base">
                  These games are now exposed through app routes, so you can share a clean URL and let clients open them directly in the current codebase.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-300/20 bg-amber-300/10 px-4 py-3 text-sm text-amber-50">
              <div className="font-semibold">Architecture note</div>
              <div className="mt-1 text-amber-100/90">
                Kept outside the adaptive engine until age-band and skill-taxonomy mapping are explicitly defined.
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-2">
          {SHAREABLE_GAMES.map((game) => {
            const isCopied = copiedSlug === game.slug;

            return (
              <Card key={game.slug} className="border-white/10 bg-slate-900/80 text-slate-50 shadow-xl">
                <CardHeader className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-2xl font-black">{game.emoji} {game.title}</CardTitle>
                      <CardDescription className="mt-2 text-slate-300">{game.summary}</CardDescription>
                    </div>
                    <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-200">
                      {game.sharePath}
                    </div>
                  </div>

                  <p className="text-sm leading-6 text-slate-200">{game.description}</p>

                  <div className="flex flex-wrap gap-2">
                    {game.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-100"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-3">
                    <Button asChild className="bg-cyan-500 text-slate-950 hover:bg-cyan-400">
                      <Link to={game.sharePath}>
                        <Link2 className="mr-2 h-4 w-4" />
                        Open deep link
                      </Link>
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      className="border-white/20 bg-transparent text-slate-50 hover:bg-white/10 hover:text-slate-50"
                      onClick={() => handleCopy(game.sharePath, game.slug)}
                    >
                      {isCopied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                      {isCopied ? 'Copied' : 'Copy link'}
                    </Button>

                    <Button asChild variant="outline" className="border-white/20 bg-transparent text-slate-50 hover:bg-white/10 hover:text-slate-50">
                      <a href={game.embedPath} target="_blank" rel="noreferrer">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Raw HTML
                      </a>
                    </Button>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="mb-2 text-sm font-semibold text-slate-100">Implementation notes</div>
                    <ul className="space-y-2 text-sm text-slate-300">
                      {game.notes.map((note) => (
                        <li key={note} className="flex gap-2">
                          <span className="mt-1 text-cyan-300">•</span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </section>
      </div>
    </main>
  );
}

