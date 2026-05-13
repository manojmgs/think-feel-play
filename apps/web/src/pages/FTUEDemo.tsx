/**
 * FTUE Demo Page
 * 
 * Test page for the First-Time User Experience flow.
 * Access at /ftue-demo
 */

import { useState } from 'react';
import { FTUEFlow, resetFTUE, isFTUECompleted, type FTUEState } from '@/components/ftue';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw, CheckCircle } from 'lucide-react';
import DemoBanner from '@/components/demo/DemoBanner';

export default function FTUEDemo() {
  const [showFTUE, setShowFTUE] = useState(false);
  const [completedState, setCompletedState] = useState<FTUEState | null>(null);
  const [isCompleted, setIsCompleted] = useState(isFTUECompleted());

  const handleReset = () => {
    resetFTUE();
    setIsCompleted(false);
    setCompletedState(null);
  };

  const handleStartFTUE = () => {
    setShowFTUE(true);
  };

  const handleFTUEComplete = (state: FTUEState) => {
    setCompletedState(state);
    setShowFTUE(false);
    setIsCompleted(!state.isDemoFlow);
  };

  if (showFTUE) {
    return <FTUEFlow onComplete={handleFTUEComplete} />;
  }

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
            🎉 FTUE Demo
          </h1>
          <p className="text-muted-foreground mt-1">
            First-Time User Experience Flow Testing
          </p>
        </div>

        {/* Status Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {isCompleted ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  FTUE Completed
                </>
              ) : (
                <>
                  <span className="text-xl">📋</span>
                  FTUE Status
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isCompleted ? (
              <p className="text-sm text-muted-foreground">
                The onboarding flow has been completed. New users won't see it again.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                The onboarding flow has not been completed yet.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <Button
            onClick={handleStartFTUE}
            size="lg"
            className="flex-1"
          >
            🚀 Start FTUE Flow
          </Button>
          
          <Button
            onClick={handleReset}
            variant="outline"
            size="lg"
            className="flex-1"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Reset FTUE State
          </Button>
        </div>

        {/* FTUE Flow Overview */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>📱 FTUE Flow Screens</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {[
                { step: 1, name: 'Splash Screen', desc: 'Magical entry animation (2-3 seconds)', emoji: '✨' },
                { step: 2, name: 'Role Selection', desc: 'Kid / Parent / Teacher', emoji: '👤' },
                { step: 3, name: 'Language Selection', desc: 'Choose language with flags', emoji: '🌍' },
                { step: 4, name: 'Age Selection', desc: 'Age slider + parent verification', emoji: '🎂' },
                { step: 5, name: 'Avatar Creation', desc: 'Character customization', emoji: '🎨' },
                { step: 6, name: 'Parent Setup', desc: 'Screen time, content filters (optional)', emoji: '👨‍👩‍👧' },
                { step: 7, name: 'Tutorial Island', desc: 'Interactive game tutorial', emoji: '🏝️' },
              ].map((item) => (
                <li key={item.step} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center">
                    {item.step}
                  </span>
                  <div>
                    <span className="font-bold text-foreground">
                      {item.emoji} {item.name}
                    </span>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {/* Completed State Display */}
        {completedState && (
          <Card>
            <CardHeader>
              <CardTitle>✅ Completed State</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-xs bg-muted p-4 rounded-lg overflow-auto max-h-60">
                {JSON.stringify(completedState, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
