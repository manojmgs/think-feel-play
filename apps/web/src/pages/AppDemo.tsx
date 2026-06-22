/**
 * Main App Demo - Complete User Flow Demo
 *
 * Demonstrates the full app architecture:
 * - Thinking Island Home Screen
 * - Game Library
 * - Parent Dashboard
 * - Teacher Dashboard
 *
 * Access at /app-demo
 */

import { useState, useEffect } from 'react';
import { ThinkingIslandHome } from '@/components/home/ThinkingIslandHome';
import { GameLibrary } from '@/components/home/GameLibrary';
import { ParentDashboard, TeacherDashboard, LibraryControl } from '@/components/dashboard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, Gamepad2, BarChart3, GraduationCap, Settings2 } from 'lucide-react';
import DemoBanner from '@/components/demo/DemoBanner';
import { remainingSeconds, canStartSession, recordSeconds } from '@/services/playtimeLimit';
import { APP_CONFIG } from '@/config/appConfig';

type DemoView = 'selector' | 'home' | 'games' | 'parent-dashboard' | 'teacher-dashboard' | 'library-control';

export default function AppDemo() {
  const [currentView, setCurrentView] = useState<DemoView>('selector');
  const navigate = useNavigate();

  useEffect(() => {
    // Strict mode: demo is disabled. Redirect away.
    if (!APP_CONFIG.DEMO_MODE) {
      navigate('/', { replace: true });
      return;
    }

    // Ensure demo verification before showing demo pages
    const verified = localStorage.getItem(APP_CONFIG.DEMO_VERIFIED_KEY);
    const policy = localStorage.getItem(APP_CONFIG.DEMO_POLICY_ACCEPTED_KEY);
    if (!verified || !policy) {
      navigate('/demo/verify');
    }
  }, [navigate]);

  // Sample user data
  const playerData = {
    name: 'Liam',
    avatar: '🦁',
    xp: 125,
    trophies: 12,
    level: 5,
  };

  const handlePlayGame = (gameId: string) => {
    console.log('Play game:', gameId);
    // Demo playtime enforcement
    try {
      const guestJson = localStorage.getItem(APP_CONFIG.GUEST_PROFILE_KEY);
      const profileId = guestJson ? JSON.parse(guestJson).id : 'guest-1';
      if (!canStartSession(profileId)) {
        const rem = remainingSeconds(profileId);
        alert(`You have ${Math.ceil(rem / 60)} minutes remaining today. Demo daily limit reached.`);
        return;
      }

      // Simulate starting a game: record 60 seconds for demo purposes
      recordSeconds(profileId, 60);
      alert(`Opening game: ${gameId} (1 minute recorded for demo)`);
    } catch (e) {
      console.warn('Demo playtime check failed', e);
      alert(`Opening game: ${gameId}`);
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return (
          <ThinkingIslandHome
            playerName={playerData.name}
            playerAvatar={playerData.avatar}
            xp={playerData.xp}
            trophies={playerData.trophies}
            currentLevel={playerData.level}
            onPlayGame={handlePlayGame}
            onOpenGameLibrary={() => setCurrentView('games')}
            onOpenProgress={() => setCurrentView('parent-dashboard')}
            onOpenFriends={() => alert('Friends coming soon!')}
            onOpenSettings={() => alert('Settings coming soon!')}
          />
        );

      case 'games':
        return (
          <GameLibrary
            onBack={() => setCurrentView('home')}
            onSelectGame={handlePlayGame}
          />
        );

      case 'parent-dashboard':
        return (
          <div className="relative">
            {/* Back button overlay */}
            <button
              onClick={() => setCurrentView('selector')}
              className="fixed top-4 left-4 z-50 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <DemoBanner />
            <ParentDashboard
              childName={playerData.name}
              childAvatar={playerData.avatar}
            />
          </div>
        );

      case 'teacher-dashboard':
        return (
          <div className="relative">
            {/* Back button overlay */}
            <button
              onClick={() => setCurrentView('selector')}
              className="fixed top-4 left-4 z-50 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <DemoBanner />
            <TeacherDashboard
              institutionName="St. Mary's School"
              className="Grade 5-B"
              teacherName="Ms. Johnson"
              onExport={() => alert('Exporting...')}
            />
          </div>
        );

      case 'library-control':
        return (
          <LibraryControl
            childName={playerData.name}
            onBack={() => setCurrentView('selector')}
            onSave={(config) => {
              console.log('Saved config:', config);
              alert('Library configuration saved!');
              setCurrentView('selector');
            }}
          />
        );

      default:
        return (
          <div className="min-h-screen p-4 md:p-8">
            <div className="max-w-2xl mx-auto">
              <DemoBanner />
              {/* Header */}
              <div className="mb-8">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Home
                </Link>

                <h1 className="text-3xl font-black text-foreground flex items-center gap-3">
                  🏝️ App Demo
                </h1>
                <p className="text-muted-foreground mt-1">
                  Explore the main app architecture components
                </p>
              </div>

              {/* Demo Cards */}
              <div className="grid gap-4">
                <Card
                  className="cursor-pointer hover:border-primary transition-colors"
                  onClick={() => setCurrentView('home')}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2">
                      <Home className="w-5 h-5 text-primary" />
                      Thinking Island Home
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Child's main home screen with game world map,
                      recommendations, habits tracker, and navigation.
                    </p>
                    <Button className="mt-4 w-full">
                      Open Home Screen →
                    </Button>
                  </CardContent>
                </Card>

                <Card
                  className="cursor-pointer hover:border-primary transition-colors"
                  onClick={() => setCurrentView('games')}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2">
                      <Gamepad2 className="w-5 h-5 text-secondary" />
                      Game Library
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Categorized game menu with filters, featured challenges,
                      and scrollable game rows.
                    </p>
                    <Button variant="secondary" className="mt-4 w-full">
                      Open Game Library →
                    </Button>
                  </CardContent>
                </Card>

                <Card
                  className="cursor-pointer hover:border-primary transition-colors"
                  onClick={() => setCurrentView('parent-dashboard')}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-accent" />
                      Parent Dashboard
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Professional analytics with cognitive development progress,
                      thinking patterns, and conversation starters.
                    </p>
                    <Button variant="outline" className="mt-4 w-full">
                      Open Parent Dashboard →
                    </Button>
                  </CardContent>
                </Card>

                <Card
                  className="cursor-pointer hover:border-primary transition-colors"
                  onClick={() => setCurrentView('teacher-dashboard')}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-green-600" />
                      Teacher Dashboard
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Class management with student grid, bulk assignments,
                      progress tracking, and group management.
                    </p>
                    <Button variant="outline" className="mt-4 w-full bg-green-50 hover:bg-green-100 border-green-200">
                      Open Teacher Dashboard →
                    </Button>
                  </CardContent>
                </Card>

                <Card
                  className="cursor-pointer hover:border-primary transition-colors"
                  onClick={() => setCurrentView('library-control')}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2">
                      <Settings2 className="w-5 h-5 text-purple-600" />
                      Library Control
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Parent game library manager with smart playlists,
                      manual overrides, and habits configuration.
                    </p>
                    <Button variant="outline" className="mt-4 w-full bg-purple-50 hover:bg-purple-100 border-purple-200">
                      Open Library Control →
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Component List */}
              <Card className="mt-8">
                <CardHeader>
                  <CardTitle className="text-lg">📦 Components Built</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <span className="text-green-500">✓</span>
                      <code className="bg-muted px-2 py-0.5 rounded">ThinkingIslandHome</code>
                      <span className="text-muted-foreground">- Main game world</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-green-500">✓</span>
                      <code className="bg-muted px-2 py-0.5 rounded">GameLibrary</code>
                      <span className="text-muted-foreground">- Categorized games</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-green-500">✓</span>
                      <code className="bg-muted px-2 py-0.5 rounded">ParentDashboard</code>
                      <span className="text-muted-foreground">- Parent analytics</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-green-500">✓</span>
                      <code className="bg-muted px-2 py-0.5 rounded">TeacherDashboard</code>
                      <span className="text-muted-foreground">- Class management</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-green-500">✓</span>
                      <code className="bg-muted px-2 py-0.5 rounded">LibraryControl</code>
                      <span className="text-muted-foreground">- Game library manager</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        );
    }
  };

  return renderView();
}
