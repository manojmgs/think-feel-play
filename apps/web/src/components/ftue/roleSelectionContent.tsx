import { Baby, GraduationCap, Users } from 'lucide-react';
import type { SupportedLanguage } from '@/contexts/i18n';
import type { RoleCardConfig } from './roleSelection.types';

const FALLBACK_TEXT: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    welcome: 'Welcome to pequeMente',
    whoIsUsing: "Who's using this device?",
    imAKid: "I'm a Kid",
    letsPlayGames: "Let's play games!",
    imAParent: "I'm a Parent",
    manageChildAccount: 'Set up parent access and family controls',
    imATeacher: "I'm a Teacher",
    manageMyClass: 'Set up your class space and teacher tools',
    tryDemo: 'Show me how it works first',
    orTryDemo: 'Want a quick tour first?',
    alreadyHaveAccount: 'Already have an account?',
    signIn: 'Sign in',
  },
  es: {
    welcome: 'Bienvenido a pequeMente',
    whoIsUsing: '¿Quién está usando este dispositivo?',
    imAKid: 'Soy un Niño',
    letsPlayGames: '¡Vamos a jugar!',
    imAParent: 'Soy un Padre',
    manageChildAccount: 'Configurar acceso parental y controles familiares',
    imATeacher: 'Soy un Maestro',
    manageMyClass: 'Configurar tu clase y herramientas docentes',
    tryDemo: 'Muéstrame cómo funciona primero',
    orTryDemo: '¿Quieres ver una guía rápida primero?',
    alreadyHaveAccount: '¿Ya tienes una cuenta?',
    signIn: 'Iniciar sesión',
  },
  fr: {
    welcome: 'Bienvenue sur pequeMente',
    whoIsUsing: 'Qui utilise cet appareil ?',
    imAKid: 'Je suis un enfant',
    letsPlayGames: 'Allons jouer !',
    imAParent: 'Je suis un parent',
    manageChildAccount: 'Configurer l’accès parent et les contrôles familiaux',
    imATeacher: 'Je suis un enseignant',
    manageMyClass: 'Configurer votre classe et vos outils enseignant',
    tryDemo: 'Montrez-moi d’abord comment ça marche',
    orTryDemo: 'Vous voulez un aperçu rapide d’abord ?',
    alreadyHaveAccount: 'Vous avez déjà un compte ?',
    signIn: 'Se connecter',
  },
  ar: {
    welcome: 'مرحبًا بك في pequeMente',
    whoIsUsing: 'من يستخدم هذا الجهاز؟',
    imAKid: 'أنا طفل',
    letsPlayGames: 'هيا نلعب!',
    imAParent: 'أنا ولي أمر',
    manageChildAccount: 'إعداد وصول ولي الأمر وضوابط العائلة',
    imATeacher: 'أنا معلم',
    manageMyClass: 'إعداد صفك وأدوات المعلم',
    tryDemo: 'أرني كيف يعمل أولاً',
    orTryDemo: 'هل تريد جولة سريعة أولاً؟',
    alreadyHaveAccount: 'هل لديك حساب بالفعل؟',
    signIn: 'تسجيل الدخول',
  },
  hi: {
    welcome: 'pequeMente में आपका स्वागत है',
    whoIsUsing: 'यह डिवाइस कौन इस्तेमाल कर रहा है?',
    imAKid: 'मैं एक बच्चा हूं',
    letsPlayGames: 'चलो खेलते हैं!',
    imAParent: 'मैं एक अभिभावक हूं',
    manageChildAccount: 'अभिभावक एक्सेस और परिवार नियंत्रण सेट करें',
    imATeacher: 'मैं एक शिक्षक हूं',
    manageMyClass: 'अपनी कक्षा और शिक्षक टूल सेट करें',
    tryDemo: 'पहले मुझे दिखाइए कि यह कैसे काम करता है',
    orTryDemo: 'क्या आप पहले एक झलक देखना चाहते हैं?',
    alreadyHaveAccount: 'पहले से खाता है?',
    signIn: 'साइन इन करें',
  },
  de: {
    welcome: 'Willkommen bei pequeMente',
    whoIsUsing: 'Wer nutzt dieses Gerät?',
    imAKid: 'Ich bin ein Kind',
    letsPlayGames: 'Lass uns spielen!',
    imAParent: 'Ich bin ein Elternteil',
    manageChildAccount: 'Elternzugang und Familienregeln einrichten',
    imATeacher: 'Ich bin eine Lehrkraft',
    manageMyClass: 'Klassenraum und Lehrkräfte-Tools einrichten',
    tryDemo: 'Zeig mir zuerst, wie es funktioniert',
    orTryDemo: 'Möchtest du zuerst einen kurzen Überblick?',
    alreadyHaveAccount: 'Hast du schon ein Konto?',
    signIn: 'Anmelden',
  },
};

/** Returns translated copy for the FTUE role selection screen. */
export function getRoleSelectionText(language: SupportedLanguage, key: string): string {
  return FALLBACK_TEXT[language]?.[key] || FALLBACK_TEXT.en[key] || key;
}

/** Builds the localized role-card content shown during onboarding. */
export function getRoleCards(language: SupportedLanguage): RoleCardConfig[] {
  return [
    {
      id: 'kid',
      emoji: '👶',
      title: getRoleSelectionText(language, 'imAKid'),
      description: getRoleSelectionText(language, 'letsPlayGames'),
      icon: <Baby className="w-8 h-8" />,
      gradient: 'from-pink-400 to-orange-400',
    },
    {
      id: 'parent',
      emoji: '👨‍👩‍👧',
      title: getRoleSelectionText(language, 'imAParent'),
      description: getRoleSelectionText(language, 'manageChildAccount'),
      icon: <Users className="w-8 h-8" />,
      gradient: 'from-blue-400 to-cyan-400',
    },
    {
      id: 'teacher',
      emoji: '👩‍🏫',
      title: getRoleSelectionText(language, 'imATeacher'),
      description: getRoleSelectionText(language, 'manageMyClass'),
      icon: <GraduationCap className="w-8 h-8" />,
      gradient: 'from-green-400 to-teal-400',
    },
  ];
}

