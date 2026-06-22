import type { ReactNode } from 'react';
import type { FtueRoleValue } from './ftue.constants';

/** Supported personas for onboarding and demo entry. */
export type UserRole = FtueRoleValue;

/** Public props for the FTUE role selection screen. */
export interface RoleSelectionProps {
  onRoleSelect: (role: UserRole) => void;
  onTryDemo?: () => void;
  onSignIn?: () => void;
}

/** Declarative content for a single role card. */
export interface RoleCardConfig {
  id: UserRole;
  emoji: string;
  title: string;
  description: string;
  gradient: string;
  icon: ReactNode;
}

