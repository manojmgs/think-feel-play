import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { GameLoadingScreen } from '@/components/game/GameLoadingScreen';
import ThinkFeelGame from '@/components/game/ThinkFeelGame';
import TeacherEntryGuard from '@/components/auth/TeacherEntryGuard';
import { useAuth } from '@/contexts/useAuth';
import { auth, db } from '@/config/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { usePlayerProfile } from '@/hooks/usePlayerProfile';
import { FTUEFlow } from '@/components/ftue';

const Index = () => {
  const navigate = useNavigate();
  const { markUserAsParent } = useAuth();
  const { ftueRequired, createProfile, profiles } = usePlayerProfile();

  // FTUE: Render FTUEFlow directly if required
  if (ftueRequired) {
    return (
      <div className="min-h-screen bg-slate-50">
        <FTUEFlow
          onComplete={async (ftueState) => {
            // Only create profile if none exist (prevent duplicates)
            if (profiles.length === 0) {
              const name = ftueState.avatar?.name || 'Child';
              const avatar = ftueState.avatar?.emoji || '🧒';
              const age = ftueState.age || 6;
              await createProfile(name, avatar, age);
            }

            // If parent FTUE, mark user as parent in AuthContext with email
            if (ftueState.role === 'parent') {
              console.info('[Index] FTUE parent complete, marking user as parent with email:', ftueState.parentEmail);
              await markUserAsParent(ftueState.parentEmail || undefined);
            }

            navigate('/', { replace: true });
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Ensure admins are redirected to their dashboards */}
      <TeacherEntryGuard />
      {/* Main game shell (for players) */}
      <ThinkFeelGame />
    </div>
  );
};

export default Index;
