import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Copy, ExternalLink, MonitorPlay } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getShareableGameBySlug } from '@/content/shareableGames';

function buildAbsoluteLink(path: string) {
  if (typeof window === 'undefined') return path;
  return new URL(path, window.location.origin).toString();
}

export default function SharedGamePage() {
  const { slug } = useParams();
  const game = getShareableGameBySlug(slug);
  const [copied, setCopied] = useState(false);

  if (!game) {
    return (
      <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-50 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          <Card className="border-white/10 bg-slate-900/80 text-slate-50">
            <CardHeader>
              <CardTitle className="text-2xl font-black">Game link not found</CardTitle>
              <CardDescription className="text-slate-300">
                This share route does not match any imported standalone HTML game.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link to="/play">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to shared games
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  const shareUrl = buildAbsoluteLink(game.sharePath);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        window.prompt('Copy this game link:', shareUrl);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.prompt('Copy this game link:', shareUrl);
    }
  };

  return (
    <>
      <Helmet>
        <title>{game.title} | PequeMente Share Link</title>
        <meta name="description" content={game.description} />
      </Helmet>

      <main className="min-h-screen bg-slate-950 text-slate-50">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
          <section className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-3">
                <Button asChild variant="ghost" className="-ml-3 w-fit text-slate-200 hover:bg-white/10 hover:text-white">
                  <Link to="/play">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    All shared games
                  </Link>
                </Button>

                <div>
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-100">
                    <MonitorPlay className="h-4 w-4" />
                    Deep-link game route
                  </div>
                  <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{game.emoji} {game.title}</h1>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300 sm:text-base">{game.description}</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 lg:min-w-[280px]">
                <Button type="button" onClick={handleCopy} className="bg-cyan-500 text-slate-950 hover:bg-cyan-400">
                  {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                  {copied ? 'Deep link copied' : 'Copy deep link'}
                </Button>

                <Button asChild variant="outline" className="border-white/20 bg-transparent text-slate-50 hover:bg-white/10 hover:text-slate-50">
                  <a href={game.embedPath} target="_blank" rel="noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Open raw HTML in new tab
                  </a>
                </Button>

                <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-xs text-slate-300">
                  <div className="font-semibold text-slate-100">Share route</div>
                  <div className="mt-1 break-all">{shareUrl}</div>
                </div>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/80 shadow-2xl">
            <iframe
              key={game.slug}
              title={game.title}
              src={game.embedPath}
              className="h-[78vh] min-h-[640px] w-full bg-white"
              allow="clipboard-write; fullscreen"
            />
          </section>

          <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <Card className="border-white/10 bg-slate-900/80 text-slate-50">
              <CardHeader>
                <CardTitle className="text-lg font-black">What this route gives you</CardTitle>
                <CardDescription className="text-slate-300">
                  A clean app URL for clients, without forcing them to know the static asset path.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li className="flex gap-2"><span className="mt-1 text-cyan-300">•</span><span>Direct load and refresh-safe via the existing SPA redirect configuration.</span></li>
                  <li className="flex gap-2"><span className="mt-1 text-cyan-300">•</span><span>HTML game remains isolated, so its CSS and JavaScript do not interfere with the React app.</span></li>
                  <li className="flex gap-2"><span className="mt-1 text-cyan-300">•</span><span>You can still open the raw HTML file directly when you want the asset URL itself.</span></li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-white/10 bg-slate-900/80 text-slate-50">
              <CardHeader>
                <CardTitle className="text-lg font-black">Current integration boundary</CardTitle>
                <CardDescription className="text-slate-300">
                  These imports are intentionally kept separate from the pedagogy-locked runtime for now.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm text-slate-300">
                  {game.notes.map((note) => (
                    <li key={note} className="flex gap-2">
                      <span className="mt-1 text-amber-300">•</span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>
    </>
  );
}

