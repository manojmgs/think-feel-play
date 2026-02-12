/**
 * Child Profile Menu
 *
 * Main menu for a child profile with:
 * - Game selection (filtered by permissions)
 * - Tutorials access
 * - Achievements
 * - Leaderboard (if enabled)
 * - Parent button for access
 * - Fullscreen game mode
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Gamepad2,
  Trophy,
  TrendingUp,
  BookOpen,
  Lock,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GameControls } from '@/components/game/GameControls';
import { ParentAccessDialog } from '@/components/dashboard/parent/ParentAccessDialog';
import type { ChildProfile } from '@pequemente/shared/types/parentQuestions';
import { CATEGORY_DISPLAY_NAMES } from '@/config/questionConfig';

interface ChildProfileMenuProps {
  childProfile: ChildProfile;
  onUpdateProfile: (updates: Partial<ChildProfile>) => void;
  onSelectGame: (category: string) => void;
  onTutorial: () => void;
  onAchievements: () => void;
  onLeaderboard: () => void;
  onExitToParent: () => void;
}

export function ChildProfileMenu({
  childProfile,
  onUpdateProfile,
  onSelectGame,
  onTutorial,
  onAchievements,
  onLeaderboard,
  onExitToParent,
}: ChildProfileMenuProps) {
  const [showParentAccess, setShowParentAccess] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    // Auto-enter fullscreen on mobile
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }

    // Listen for fullscreen changes
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const menuItems = [
    {
      id: 'games',
      title: 'Play Games',
      icon: Gamepad2,
      color: 'bg-gradient-to-br from-blue-500 to-purple-500',
      onClick: () => onSelectGame('choose'),
      enabled: childProfile.allowedMenuItems.games,
    },
    {
      id: 'tutorials',
      title: 'Tutorial Island',
      icon: BookOpen,
      color: 'bg-gradient-to-br from-green-500 to-teal-500',
      onClick: onTutorial,
      enabled: childProfile.allowedMenuItems.tutorials,
    },
    {
      id: 'achievements',
      title: 'Achievements',
      icon: Trophy,
      color: 'bg-gradient-to-br from-yellow-500 to-orange-500',
      onClick: onAchievements,
      enabled: childProfile.allowedMenuItems.achievements,
    },
    {
      id: 'leaderboard',
      title: 'Leaderboard',
      icon: TrendingUp,
      color: 'bg-gradient-to-br from-pink-500 to-red-500',
      onClick: onLeaderboard,
      enabled: childProfile.allowedMenuItems.leaderboard,
    },
  ];

  const enabledItems = menuItems.filter(item => item.enabled);

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-purple-400 via-pink-400 to-blue-400">
      {/* Game Controls with Parent Button */}
      <GameControls
        onBack={onExitToParent}
        onParentAccess={() => setShowParentAccess(true)}
        showBack={true}
        showQuit={false}
        showLanguage={true}
        showVoice={true}
        showFullscreen={true}
        showParent={true}
        position="top-right"
        variant="game"
      />

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4 safe-area-inset">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <motion.span
            className="text-6xl block mb-4"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {childProfile.avatar}
          </motion.span>
          <h1 className="text-3xl font-black text-white drop-shadow-lg">
            Welcome, {childProfile.name}!
          </h1>
          <p className="text-white/80 mt-2">
            What would you like to do today?
          </p>
        </motion.div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl w-full">
          {enabledItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className={`${item.color} border-0 cursor-pointer hover:scale-105 transition-transform`}
                onClick={item.onClick}
              >
                <CardContent className="p-6 text-center text-white">
                  <item.icon className="w-12 h-12 mx-auto mb-3" />
                  <h3 className="text-xl font-bold">{item.title}</h3>
                </CardContent>
              </Card>
            </motion.div>
          ))}

          {/* Show locked items */}
          {menuItems.filter(item => !item.enabled).map((item, index) => (
            <motion.div
              key={`locked-${item.id}`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: (enabledItems.length + index) * 0.1 }}
            >
              <Card className="border-0 cursor-not-allowed opacity-50 bg-gray-400">
                <CardContent className="p-6 text-center text-white relative">
                  <Lock className="absolute top-2 right-2 w-5 h-5" />
                  <item.icon className="w-12 h-12 mx-auto mb-3" />
                  <h3 className="text-xl font-bold">{item.title}</h3>
                  <p className="text-xs mt-2">Ask parent to unlock</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Stats Footer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 flex gap-6 text-white/90 text-sm"
        >
          <div className="text-center">
            <p className="font-bold text-2xl">{childProfile.totalQuestionsCompleted}</p>
            <p>Questions</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-2xl">{childProfile.currentStreak}</p>
            <p>Day Streak 🔥</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-2xl">{childProfile.ageGroup}</p>
            <p>Age Group</p>
          </div>
        </motion.div>
      </div>

      {/* Parent Access Dialog */}
      <ParentAccessDialog
        open={showParentAccess}
        onOpenChange={setShowParentAccess}
        childProfile={childProfile}
        onUpdateProfile={onUpdateProfile}
        onExitToParent={onExitToParent}
      />
    </div>
  );
}

export default ChildProfileMenu;
