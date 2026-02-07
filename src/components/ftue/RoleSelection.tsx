/**
 * RoleSelection - Who's using this device?
 *
 * FTUE Flow B Screen 1: Let user choose their role
 *
 * Options:
 * - 👶 I'm a Kid - Let's play games!
 * - 👨‍👩‍👧 I'm a Parent - Manage my child's account
 * - 👩‍🏫 I'm a Teacher - Manage my class
 *
 * Part of FTUE (First-Time User Experience)
 */

import { motion } from 'framer-motion';
import { Baby, Users, GraduationCap } from 'lucide-react';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { useLanguage } from '@/contexts/LanguageContext';

export type UserRole = 'kid' | 'parent' | 'teacher';

interface RoleSelectionProps {
  onRoleSelect: (role: UserRole) => void;
  onTryDemo?: () => void; // Optional demo button callback
  onSignIn?: () => void; // Optional sign-in callback for existing users
}

const roles: {
  id: UserRole;
  emoji: string;
  titleKey: string;
  descKey: string;
  icon: React.ReactNode;
  gradient: string;
}[] = [
  {
    id: 'kid',
    emoji: '👶',
    titleKey: 'imAKid',
    descKey: 'letsPlayGames',
    icon: <Baby className="w-8 h-8" />,
    gradient: 'from-pink-400 to-orange-400',
  },
  {
    id: 'parent',
    emoji: '👨‍👩‍👧',
    titleKey: 'imAParent',
    descKey: 'manageChildAccount',
    icon: <Users className="w-8 h-8" />,
    gradient: 'from-blue-400 to-cyan-400',
  },
  {
    id: 'teacher',
    emoji: '👩‍🏫',
    titleKey: 'imATeacher',
    descKey: 'manageMyClass',
    icon: <GraduationCap className="w-8 h-8" />,
    gradient: 'from-green-400 to-teal-400',
  },
];

// Fallback translations
const fallbackText: Record<string, Record<string, string>> = {
  en: {
    welcome: 'Welcome to pequeMente',
    whoIsUsing: "Who's using this device?",
    imAKid: "I'm a Kid",
    letsPlayGames: "Let's play games!",
    imAParent: "I'm a Parent",
    manageChildAccount: "Manage my child's account",
    imATeacher: "I'm a Teacher",
    manageMyClass: "Manage my class",
    tryDemo: "🎮 Try Demo - No account needed",
    orTryDemo: "or try our demo first",
    alreadyHaveAccount: "Already have an account?",
    signIn: "Sign in",
  },
  es: {
    welcome: 'Bienvenido a pequeMente',
    whoIsUsing: '¿Quién está usando este dispositivo?',
    imAKid: 'Soy un Niño',
    letsPlayGames: '¡Vamos a jugar!',
    imAParent: 'Soy un Padre',
    manageChildAccount: 'Gestionar la cuenta de mi hijo',
    imATeacher: 'Soy un Maestro',
    manageMyClass: 'Gestionar mi clase',
    tryDemo: "🎮 Probar Demo - Sin cuenta necesaria",
    orTryDemo: "o prueba nuestra demo primero",
    alreadyHaveAccount: "¿Ya tienes una cuenta?",
    signIn: "Iniciar sesión",
  },
  hi: {
    welcome: 'pequeMente में आपका स्वागत है',
    whoIsUsing: 'यह डिवाइस कौन इस्तेमाल कर रहा है?',
    imAKid: 'मैं एक बच्चा हूं',
    letsPlayGames: 'चलो खेलते हैं!',
    imAParent: 'मैं एक अभिभावक हूं',
    manageChildAccount: 'मेरे बच्चे का खाता प्रबंधित करें',
    imATeacher: 'मैं एक शिक्षक हूं',
    manageMyClass: 'मेरी कक्षा प्रबंधित करें',
    tryDemo: "🎮 डेमो आज़माएं - कोई खाता नहीं चाहिए",
    orTryDemo: "या पहले हमारा डेमो आज़माएं",
    alreadyHaveAccount: "पहले से खाता है?",
    signIn: "साइन इन करें",
  },
};

export function RoleSelection({ onRoleSelect, onTryDemo, onSignIn }: RoleSelectionProps) {
  const { feedbackClick } = useDeviceFeedback();
  const { language } = useLanguage();

  const getText = (key: string) => {
    return fallbackText[language]?.[key] || fallbackText.en[key] || key;
  };

  const handleSelect = (role: UserRole) => {
    feedbackClick();
    onRoleSelect(role);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 safe-area-inset">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        <motion.span
          className="text-5xl mb-4 block"
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
        >
          👋
        </motion.span>
        <h1 className="text-3xl sm:text-4xl font-black text-foreground mb-2">
          {getText('welcome')}
        </h1>
        <p className="text-lg text-muted-foreground">
          {getText('whoIsUsing')}
        </p>
      </motion.div>

      {/* Role Cards */}
      <div className="w-full max-w-md space-y-4">
        {roles.map((role, index) => (
          <motion.button
            key={role.id}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
            whileHover={{ scale: 1.02, x: 5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleSelect(role.id)}
            className="w-full flex items-center gap-4 p-5 rounded-2xl bg-card border-2 border-border
                       shadow-kid hover:shadow-kid-lg transition-all duration-200 text-left group"
          >
            {/* Icon with gradient background */}
            <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${role.gradient} 
                            flex items-center justify-center text-3xl shadow-md
                            group-hover:scale-110 transition-transform`}>
              {role.emoji}
            </div>

            {/* Text */}
            <div className="flex-1">
              <h2 className="text-xl font-bold text-foreground">
                {getText(role.titleKey)}
              </h2>
              <p className="text-sm text-muted-foreground">
                {getText(role.descKey)}
              </p>
            </div>

            {/* Arrow */}
            <motion.span
              className="text-2xl text-muted-foreground group-hover:text-primary transition-colors"
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              →
            </motion.span>
          </motion.button>
        ))}
      </div>

      {/* Try Demo Button */}
      {onTryDemo && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="w-full max-w-md mt-6"
        >
          <div className="text-center mb-3">
            <span className="text-sm text-muted-foreground">{getText('orTryDemo')}</span>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              feedbackClick();
              onTryDemo();
            }}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500
                       text-white font-bold text-lg shadow-lg hover:shadow-xl
                       transition-all duration-200 flex items-center justify-center gap-2"
          >
            {getText('tryDemo')}
          </motion.button>
        </motion.div>
      )}

      {/* Already have an account? Sign in */}
      {onSignIn && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="w-full max-w-md mt-4"
        >
          <p className="text-sm text-center text-muted-foreground">
            {getText('alreadyHaveAccount')}{' '}
            <button
              type="button"
              className="text-primary hover:underline font-semibold"
              onClick={() => {
                feedbackClick();
                onSignIn();
              }}
            >
              {getText('signIn')}
            </button>
          </p>
        </motion.div>
      )}

      {/* Footer decoration */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-12 text-center"
      >
        <p className="text-xs text-muted-foreground/60">
          pequeMente • Little Mind, Big Potential
        </p>
      </motion.div>
    </div>
  );
}

export default RoleSelection;
