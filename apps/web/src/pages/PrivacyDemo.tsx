/**
 * Privacy Demo Page
 *
 * Test page for privacy compliance components
 * Access at /privacy-demo
 */

import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ParentVerification,
  PrivacyPolicy,
  ConsentCheckboxes,
  ParentDataRights,
  type ConsentSettings
} from '@/components/privacy';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, FileText, CheckSquare, Database, RefreshCw } from 'lucide-react';
import DemoBanner from '@/components/demo/DemoBanner';

type DemoView =
  | 'selector'
  | 'verification'
  | 'privacy-policy'
  | 'consent'
  | 'data-rights'
  | 'full-flow';

type FlowStep = 'verification' | 'privacy' | 'consent' | 'complete';

export default function PrivacyDemo() {
  const [searchParams] = useSearchParams();
  const initialView = searchParams.get('view') === 'verification'
    ? 'verification'
    : searchParams.get('view') === 'full-flow'
      ? 'full-flow'
      : 'selector';
  const [currentView, setCurrentView] = useState<DemoView>(() => initialView as DemoView);
  const [flowStep, setFlowStep] = useState<FlowStep>('verification');
  const [parentEmail, setParentEmail] = useState('');
  const [consentSettings, setConsentSettings] = useState<ConsentSettings | null>(null);

  const resetDemo = () => {
    setCurrentView('selector');
    setFlowStep('verification');
    setParentEmail('');
    setConsentSettings(null);
    // Clear stored consent
    localStorage.removeItem('pequemente_consent_settings');
  };

  const renderFullFlow = () => {
    switch (flowStep) {
      case 'verification':
        return (
          <ParentVerification
            onVerified={(email) => {
              setParentEmail(email);
              setFlowStep('privacy');
            }}
            onBack={() => setCurrentView('selector')}
            suppressAutoComplete
          />
        );
      case 'privacy':
        return (
          <PrivacyPolicy
            onAccept={() => setFlowStep('consent')}
            onBack={() => setFlowStep('verification')}
          />
        );
      case 'consent':
        return (
          <ConsentCheckboxes
            onComplete={(settings) => {
              setConsentSettings(settings);
              setFlowStep('complete');
            }}
            onBack={() => setFlowStep('privacy')}
          />
        );
      case 'complete':
        return (
          <div className="min-h-screen flex items-center justify-center p-4">
            <Card className="max-w-md w-full text-center">
              <CardContent className="pt-6">
                <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <Shield className="w-10 h-10 text-green-600" />
                </div>
                <h1 className="text-2xl font-black text-foreground mb-2">
                  Privacy Setup Complete! ✓
                </h1>
                <p className="text-muted-foreground mb-6">
                  Parent verified: {parentEmail}<br />
                  All consents collected and stored.
                </p>

                <div className="bg-muted rounded-lg p-4 text-left mb-6">
                  <h3 className="font-bold text-sm mb-2">Consent Summary:</h3>
                  <pre className="text-xs overflow-auto">
                    {JSON.stringify(consentSettings, null, 2)}
                  </pre>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={resetDemo}
                    className="flex-1"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Restart Demo
                  </Button>
                  <Button
                    onClick={() => setCurrentView('selector')}
                    className="flex-1"
                  >
                    Back to Menu
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );
    }
  };

  if (currentView === 'verification') {
    return (
      <ParentVerification
        onVerified={(email) => {
          setParentEmail(email);
          setCurrentView('selector');
        }}
        onBack={() => setCurrentView('selector')}
        suppressAutoComplete
      />
    );
  }

  if (currentView === 'privacy-policy') {
    return (
      <PrivacyPolicy
        onAccept={() => setCurrentView('selector')}
        onBack={() => setCurrentView('selector')}
      />
    );
  }

  if (currentView === 'consent') {
    return (
      <ConsentCheckboxes
        onComplete={(settings) => {
          setConsentSettings(settings);
          setCurrentView('selector');
        }}
        onBack={() => setCurrentView('selector')}
      />
    );
  }

  if (currentView === 'data-rights') {
    return (
      <ParentDataRights
        childName="Liam"
        childAvatar="🦁"
        parentEmail={parentEmail || "parent@example.com"}
        onBack={() => setCurrentView('selector')}
        onDeleteAccount={() => {
          alert('Account deletion scheduled');
          setCurrentView('selector');
        }}
      />
    );
  }

  if (currentView === 'full-flow') {
    return renderFullFlow();
  }

  // Selector view
  return (
    <div className="min-h-screen p-4 md:p-8">
      <DemoBanner />
      <div className="max-w-2xl mx-auto">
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
            🔒 Privacy Demo
          </h1>
          <p className="text-muted-foreground mt-1">
            COPPA/GDPR/UK AADC Compliance Components
          </p>
        </div>

        {/* Full Flow Card */}
        <Card className="mb-6 border-primary border-2">
          <CardHeader className="pb-2 bg-primary/5">
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Complete Privacy Flow
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground mb-4">
              Test the full COPPA-compliant onboarding flow:
              Parent Verification → Privacy Policy → Consent Collection
            </p>
            <Button
              onClick={() => {
                setFlowStep('verification');
                setCurrentView('full-flow');
              }}
              className="w-full"
            >
              🚀 Start Complete Flow
            </Button>
          </CardContent>
        </Card>

        {/* Individual Components */}
        <h2 className="text-lg font-bold text-foreground mb-4">
          Individual Components
        </h2>

        <div className="grid gap-4">
          <Card
            className="cursor-pointer hover:border-primary transition-colors"
            onClick={() => setCurrentView('verification')}
          >
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="w-5 h-5 text-blue-500" />
                Parent Verification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Firebase email verification for parents before any child data collection.
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:border-primary transition-colors"
            onClick={() => setCurrentView('privacy-policy')}
          >
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="w-5 h-5 text-green-500" />
                Privacy Policy
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Plain-language privacy policy with scroll tracking and acknowledgment.
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:border-primary transition-colors"
            onClick={() => setCurrentView('consent')}
          >
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckSquare className="w-5 h-5 text-amber-500" />
                Consent Checkboxes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Granular consent collection for analytics, reports, school sharing, and AI.
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:border-primary transition-colors"
            onClick={() => setCurrentView('data-rights')}
          >
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Database className="w-5 h-5 text-purple-500" />
                Parent Data Rights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                View, download, and delete child's data. Privacy settings management.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Compliance Checklist */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-lg">✅ Compliance Checklist</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {[
                { done: true, text: 'Parent email verification (COPPA)' },
                { done: true, text: 'Plain language privacy policy (GDPR)' },
                { done: true, text: 'Granular consent checkboxes (GDPR)' },
                { done: true, text: 'Parent data rights: View/Download/Delete (GDPR)' },
                { done: true, text: 'Privacy settings toggles (UK AADC)' },
                { done: true, text: 'Default to most privacy-protective (UK AADC)' },
                { done: true, text: 'No cookies for tracking' },
                { done: true, text: 'First name only, age range only (minimal data)' },
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className={item.done ? 'text-green-500' : 'text-muted-foreground'}>
                    {item.done ? '✓' : '○'}
                  </span>
                  <span className={item.done ? 'text-foreground' : 'text-muted-foreground'}>
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
