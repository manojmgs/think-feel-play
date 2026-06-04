import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AuthDialogShell } from './AuthDialogShell';
import { AuthMethodSwitcher } from './AuthMethodSwitcher';
import { GoogleAuthButton } from './GoogleAuthButton';
import { EmailSignInForm } from './forms/EmailSignInForm';
import { MagicLinkForm } from './forms/MagicLinkForm';
import { AUTH_MODAL_TEXT } from './auth-modal.constants';
import { useAuthModalController } from './useAuthModalController';
import type { AuthModalProps } from './auth-modal.types';

/**
 * Sign-in modal composed from feature-specific auth parts.
 */
export function AuthModal({ isOpen, onClose, initialTab = 'signin', initialEmail = '' }: AuthModalProps) {
  const controller = useAuthModalController({ initialTab, initialEmail, onClose });

  return (
    <AuthDialogShell
      isOpen={isOpen}
      onClose={onClose}
      title={controller.title}
      description={controller.description}
    >
      <Tabs
        value={controller.tab}
        onValueChange={() => controller.setTab('signin')}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-1">
          <TabsTrigger value="signin">Sign In</TabsTrigger>
        </TabsList>

        <TabsContent value="signin" className="space-y-4 mt-4">
          <GoogleAuthButton
            loading={controller.isSubmitting && controller.authMethod === 'google'}
            mode="signin"
            onClick={controller.handleGoogleSignIn}
          />

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">{AUTH_MODAL_TEXT.signin.dividerLabel}</span>
            </div>
          </div>

          <AuthMethodSwitcher
            method={controller.authMethod}
            onChange={(method) => {
              controller.setAuthMethod(method);
              controller.resetFlowFlags();
            }}
          />

          {controller.authMethod === 'email' ? (
            <EmailSignInForm
              initialEmail={controller.initialEmail}
              loading={controller.isSubmitting}
              banner={controller.authBanner}
              onSubmit={controller.handleEmailSignIn}
              onContinueWithGoogle={controller.handleGoogleSignIn}
              onSendMagicLink={controller.handleSendMagicLink}
              onForgotPassword={controller.handleForgotPassword}
              onStartOnboarding={controller.handleStartOnboarding}
              onClearStatus={controller.resetFlowFlags}
            />
          ) : null}

          {controller.authMethod === 'magic' ? (
            <MagicLinkForm
              initialEmail={controller.initialEmail}
              loading={controller.isSubmitting}
              sent={controller.magicLinkSent}
              onSubmit={controller.handleSendMagicLink}
            />
          ) : null}
        </TabsContent>
      </Tabs>
    </AuthDialogShell>
  );
}

