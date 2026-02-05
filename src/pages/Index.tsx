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

const Index = () => {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();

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
