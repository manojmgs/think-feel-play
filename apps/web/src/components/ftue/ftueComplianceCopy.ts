export type FtueComplianceLanguage = 'en' | 'es' | 'fr' | 'de' | 'ar' | 'hi';

export interface ParentVerificationCopy {
  title: string;
  subtitle: string;
  whyNeedTitle: string;
  whyNeedBody: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  sendVerification: string;
  back: string;
  checkEmailTitle: string;
  verificationSentIntro: string;
  nextStepsTitle: string;
  step1: string;
  step2: string;
  step3: string;
  verifiedButton: string;
  resendEmail: string;
  resendIn: string;
  tryAgainIn: string;
  usingLocalAuthTitle: string;
  usingLocalAuthBody: string;
  localAuthLink: string;
  skipVerification: string;
  fullNameRequired: string;
  emailRequired: string;
  invalidEmail: string;
  tooManyAttempts: string;
  otpRateLimit: string;
  failedSend: string;
  clickLinkFirst: string;
  localAuthMode: string;
  welcomeBackTitle: string;
  welcomeBackDescription: string;
  loadingProfileTitle: string;
  loadingProfileDescription: string;
  signInTitle: string;
  signInDescription: string;
}

export interface ParentAccountCopy {
  title: string;
  subtitle: string;
  whyNeedTitle: string;
  whyNeedBody: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  confirmPasswordLabel: string;
  confirmPasswordPlaceholder: string;
  googleButton: string;
  emailPasswordHeading: string;
  createAccountButton: string;
  signInButton: string;
  magicLinkHeading: string;
  magicLinkButton: string;
  magicLinkHint: string;
  alreadySignedUpPrompt: string;
  createNewAccountPrompt: string;
  accountExistsMessage: string;
  forgotPasswordLink: string;
  passwordMismatchMessage: string;
  passwordFailureMessage: string;
  googleFailureMessage: string;
  magicLinkFailureMessage: string;
  passwordResetFailureMessage: string;
  magicLinkSentTitle: string;
  magicLinkSentBody: string;
  accountCreatedTitle: string;
  accountCreatedBody: string;
  passwordResetSentBody: string;
  fullNameRequired: string;
  emailRequired: string;
  invalidEmail: string;
  passwordRequired: string;
  confirmPasswordRequired: string;
  passwordTooShort: string;
  back: string;
}

export interface ConsentStepCopy {
  title: string;
  subtitle: string;
  essential: string;
  analytics: string;
  aiInsights: string;
  marketingEmail: string;
  saveConsent: string;
  back: string;
  required: string;
  on: string;
  off: string;
  essentialRequiredError: string;
  cloudUnavailableError: string;
  storageUnavailableError: string;
}

export interface ParentSetupOptionCopy {
  label: string;
  description: string;
}

export interface ParentSetupCopy {
  weeklyReportsTitle: string;
  weeklyReportsDescription: string;
  screenTimeLimitTitle: string;
  screenTimeOptions: ParentSetupOptionCopy[];
  contentFiltersTitle: string;
  ageAppropriateOnlyLabel: string;
  ageAppropriateOnlyDescription: string;
  competitiveGamesLabel: string;
  competitiveGamesDescription: string;
  socialFeaturesLabel: string;
  socialFeaturesDescription: string;
  parentAgeTitle: string;
  parentAgeOptionalLabel: string;
  parentAgePlaceholder: string;
  parentAgeHint: string;
  childScopeNote: string;
}

export interface ParentPinSetupCopy {
  optionalRecoveryNote: string;
  loading: string;
  pinMatches: string;
  pinDoesNotMatch: string;
  optionalSuffix: string;
}

export interface FtueComplianceCopy {
  parentVerification: ParentVerificationCopy;
  parentAccount: ParentAccountCopy;
  consentStep: ConsentStepCopy;
  parentSetup: ParentSetupCopy;
  parentPinSetup: ParentPinSetupCopy;
}

const FTUE_COMPLIANCE_COPY: Record<FtueComplianceLanguage, FtueComplianceCopy> = {
  en: {
    parentVerification: {
      title: 'Parent Verification',
      subtitle: "To protect your child's privacy, we need to verify you're a parent or guardian.",
      whyNeedTitle: 'Why we need this:',
      whyNeedBody: 'We comply with child-privacy rules to protect children\'s privacy. Parental consent is required before collecting any child data.',
      fullNameLabel: 'Full Name (required)',
      fullNamePlaceholder: 'John Doe',
      emailLabel: 'Parent/Guardian Email (required)',
      emailPlaceholder: 'parent@example.com',
      sendVerification: 'Send Verification',
      back: 'Back',
      checkEmailTitle: 'Check Your Email',
      verificationSentIntro: 'We sent a verification link to:',
      nextStepsTitle: 'Next steps:',
      step1: 'Open the email from pequeMente',
      step2: 'Click the verification link',
      step3: 'Return here and click "I\'ve Verified"',
      verifiedButton: "I've Verified My Email",
      resendEmail: 'Resend Email',
      resendIn: 'Resend in {seconds}s',
      tryAgainIn: 'Try again in {seconds}s',
      usingLocalAuthTitle: 'Using the local auth emulator?',
      usingLocalAuthBody: 'Open the Local Auth Emulator UI to find the sign-in link, or use Skip below.',
      localAuthLink: 'Local Auth Emulator UI',
      skipVerification: 'Skip Verification',
      fullNameRequired: 'Full Name is required for parent verification',
      emailRequired: 'Email is required for parent verification',
      invalidEmail: 'Please enter a valid email address',
      tooManyAttempts: 'Too many verification attempts. Please wait {seconds}s before retrying.',
      otpRateLimit: 'Too many verification attempts. Please wait {seconds} seconds, then try again.',
      failedSend: 'Failed to send verification email. Please try again.',
      clickLinkFirst: 'Please click the verification link in your email first, then try again.',
      localAuthMode: 'Using local auth mode? Complete the Supabase magic link from your inbox or use the Skip button below.',
      welcomeBackTitle: 'Welcome back! 👋',
      welcomeBackDescription: 'This email is already registered. Please sign in to continue.',
      loadingProfileTitle: 'Welcome back!',
      loadingProfileDescription: 'Loading your profile from the cloud...',
      signInTitle: 'Sign in',
      signInDescription: 'Welcome back — linking consent...',
    },
    parentAccount: {
      title: 'Create the parent account',
      subtitle: 'One parent account unlocks consent, PIN setup, and child profiles for both parent and kid FTUE.',
      whyNeedTitle: 'Why this step comes first:',
      whyNeedBody: 'We need a real Supabase account before consent, PIN setup, and child profile creation.',
      fullNameLabel: 'Full name',
      fullNamePlaceholder: 'Parent name',
      emailLabel: 'Parent email',
      emailPlaceholder: 'parent@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Create a password',
      confirmPasswordLabel: 'Confirm password',
      confirmPasswordPlaceholder: 'Repeat your password',
      googleButton: 'Continue with Google',
      emailPasswordHeading: 'Email + Password',
      createAccountButton: 'Create account',
      signInButton: 'Sign in',
      magicLinkHeading: 'Magic Link',
      magicLinkButton: 'Send magic link',
      magicLinkHint: 'Use the same email you entered above.',
      alreadySignedUpPrompt: 'Already signed up?',
      createNewAccountPrompt: 'Need a new account?',
      accountExistsMessage: 'This email already has an account. Sign in to continue.',
      forgotPasswordLink: 'Forgot password?',
      passwordMismatchMessage: 'Passwords do not match.',
      passwordFailureMessage: 'This email/password did not work. If this account was created with Google or Magic Link, use that method instead.',
      googleFailureMessage: 'Google sign-in could not start. Please try again.',
      magicLinkFailureMessage: 'Magic link could not be sent. Please try again.',
      passwordResetFailureMessage: 'We could not send the password reset email. Please try again.',
      magicLinkSentTitle: 'Check your inbox',
      magicLinkSentBody: 'We sent a sign-in link to {email}. Open it on this device to continue.',
      accountCreatedTitle: 'Check your inbox',
      accountCreatedBody: 'We created the account for {email}. Click the confirmation link to continue.',
      passwordResetSentBody: 'Check your email for a password reset link.',
      fullNameRequired: 'Full name is required',
      emailRequired: 'Email is required',
      invalidEmail: 'Please enter a valid email address',
      passwordRequired: 'Password is required',
      confirmPasswordRequired: 'Please confirm your password',
      passwordTooShort: 'Password must be at least 6 characters',
      back: 'Back',
    },
    consentStep: {
      title: 'Consent for {childName}',
      subtitle: 'Choose what we can store and use during thinking sessions.',
      essential: 'Essential — save progress on this device',
      analytics: 'Analytics — help improve the app',
      aiInsights: 'AI insights — generate parent observations',
      marketingEmail: 'Marketing email — send product tips and updates',
      saveConsent: 'Save consent',
      back: 'Back',
      required: 'Required',
      on: 'On',
      off: 'Off',
      essentialRequiredError: 'Essential consent is required to use the app.',
      cloudUnavailableError: 'We could not save your consent right now. Please check your connection and try again.',
      storageUnavailableError: 'Storage unavailable — check your browser settings.',
    },
    parentSetup: {
      weeklyReportsTitle: 'Weekly Progress Reports',
      weeklyReportsDescription: "Get updates on {childName}'s learning journey",
      screenTimeLimitTitle: 'Screen Time Limit',
      screenTimeOptions: [
        { label: '30 min/day', description: 'Recommended for ages 3-5' },
        { label: '1 hour/day', description: 'Recommended for ages 6-9' },
        { label: '2 hours/day', description: 'Recommended for ages 10+' },
        { label: 'Unlimited', description: 'No daily limit' },
      ],
      contentFiltersTitle: 'Content Filters',
      ageAppropriateOnlyLabel: 'Age-appropriate only ✓',
      ageAppropriateOnlyDescription: "Only show content for {childName}'s age",
      competitiveGamesLabel: 'Competitive games',
      competitiveGamesDescription: 'Allow leaderboards and rankings',
      socialFeaturesLabel: 'Social features',
      socialFeaturesDescription: 'Allow sharing and friends',
      parentAgeTitle: 'Parent Age',
      parentAgeOptionalLabel: '(optional)',
      parentAgePlaceholder: 'e.g. 35',
      parentAgeHint: 'Helps us personalize tips and notifications for you',
      childScopeNote: 'These settings are for {childName} only. You can set different limits for each child from the Parent Dashboard.',
    },
    parentPinSetup: {
      optionalRecoveryNote: 'Optional — helps recover your PIN if forgotten',
      loading: 'Loading…',
      pinMatches: '✓ PIN matches',
      pinDoesNotMatch: '✗ PIN does not match',
      optionalSuffix: '(optional)',
    },
  },

  es: {
    parentVerification: {
      title: 'Verificación de padre, madre o tutor',
      subtitle: 'Para proteger la privacidad de tu hijo, necesitamos verificar que eres su padre, madre o tutor.',
      whyNeedTitle: 'Por qué necesitamos esto:',
      whyNeedBody: 'Cumplimos las normas de privacidad infantil para proteger los datos de los niños. Se requiere el consentimiento del padre, madre o tutor antes de recopilar cualquier dato relacionado con un menor.',
      fullNameLabel: 'Nombre completo (obligatorio)',
      fullNamePlaceholder: 'Nombre Apellido',
      emailLabel: 'Correo electrónico del padre, madre o tutor (obligatorio)',
      emailPlaceholder: 'padre@ejemplo.com',
      sendVerification: 'Enviar verificación',
      back: 'Volver',
      checkEmailTitle: 'Revisa tu correo',
      verificationSentIntro: 'Hemos enviado un enlace de verificación a:',
      nextStepsTitle: 'Próximos pasos:',
      step1: 'Abre el correo de pequeMente',
      step2: 'Haz clic en el enlace de verificación',
      step3: 'Vuelve aquí y haz clic en "He verificado"',
      verifiedButton: 'He verificado mi correo',
      resendEmail: 'Reenviar correo',
      resendIn: 'Reenviar en {seconds}s',
      tryAgainIn: 'Intentar de nuevo en {seconds}s',
      usingLocalAuthTitle: '¿Usando el emulador de autenticación local?',
      usingLocalAuthBody: 'Abre la UI del emulador para encontrar el enlace de inicio de sesión, o usa Saltar abajo.',
      localAuthLink: 'Local Auth Emulator UI',
      skipVerification: 'Saltar verificación',
      fullNameRequired: 'El nombre completo es obligatorio para la verificación',
      emailRequired: 'El correo electrónico es obligatorio para la verificación',
      invalidEmail: 'Por favor ingresa una dirección de correo válida',
      tooManyAttempts: 'Demasiados intentos de verificación. Por favor espera {seconds}s antes de reintentar.',
      otpRateLimit: 'Demasiados intentos de verificación. Por favor espera {seconds} segundos e inténtalo de nuevo.',
      failedSend: 'Error al enviar el correo de verificación. Intenta de nuevo.',
      clickLinkFirst: 'Por favor haz clic primero en el enlace de verificación en tu correo, luego intenta de nuevo.',
      localAuthMode: '¿Usando modo de autenticación local? Completa el enlace mágico de Supabase desde tu bandeja de entrada o usa Saltar.',
      welcomeBackTitle: '¡Bienvenido de nuevo! 👋',
      welcomeBackDescription: 'Este correo ya está registrado. Por favor inicia sesión para continuar.',
      loadingProfileTitle: '¡Bienvenido de nuevo!',
      loadingProfileDescription: 'Cargando tu perfil desde la nube...',
      signInTitle: 'Iniciar sesión',
      signInDescription: 'Bienvenido de nuevo — vinculando consentimiento...',
    },
    parentAccount: {
      title: 'Crear la cuenta del padre, madre o tutor',
      subtitle: 'Una sola cuenta de adulto desbloquea el consentimiento, el PIN y los perfiles infantiles para toda la FTUE de adulto y niño.',
      whyNeedTitle: 'Por qué va primero este paso:',
      whyNeedBody: 'Necesitamos una cuenta real de Supabase antes del consentimiento, la configuración del PIN y la creación del perfil del niño.',
      fullNameLabel: 'Nombre completo',
      fullNamePlaceholder: 'Nombre del adulto',
      emailLabel: 'Correo del padre, madre o tutor',
      emailPlaceholder: 'padre@ejemplo.com',
      passwordLabel: 'Contraseña',
      passwordPlaceholder: 'Crear una contraseña',
      confirmPasswordLabel: 'Confirmar contraseña',
      confirmPasswordPlaceholder: 'Repite tu contraseña',
      googleButton: 'Continuar con Google',
      emailPasswordHeading: 'Correo + contraseña',
      createAccountButton: 'Crear cuenta',
      signInButton: 'Iniciar sesión',
      magicLinkHeading: 'Enlace mágico',
      magicLinkButton: 'Enviar enlace mágico',
      magicLinkHint: 'Usa el mismo correo que escribiste arriba.',
      alreadySignedUpPrompt: '¿Ya te registraste?',
      createNewAccountPrompt: '¿Necesitas una cuenta nueva?',
      accountExistsMessage: 'Este correo ya tiene una cuenta. Inicia sesión para continuar.',
      forgotPasswordLink: '¿Olvidaste tu contraseña?',
      passwordMismatchMessage: 'Las contraseñas no coinciden.',
      passwordFailureMessage: 'Este correo y contraseña no funcionaron. Si esta cuenta se creó con Google o con enlace mágico, usa ese método.',
      googleFailureMessage: 'No se pudo iniciar Google. Intenta de nuevo.',
      magicLinkFailureMessage: 'No se pudo enviar el enlace mágico. Intenta de nuevo.',
      passwordResetFailureMessage: 'No pudimos enviar el correo para restablecer la contraseña. Intenta de nuevo.',
      magicLinkSentTitle: 'Revisa tu bandeja de entrada',
      magicLinkSentBody: 'Enviamos un enlace de inicio de sesión a {email}. Ábrelo en este dispositivo para continuar.',
      accountCreatedTitle: 'Revisa tu bandeja de entrada',
      accountCreatedBody: 'Creamos la cuenta para {email}. Haz clic en el enlace de confirmación para continuar.',
      passwordResetSentBody: 'Revisa tu correo para obtener un enlace para restablecer la contraseña.',
      fullNameRequired: 'El nombre completo es obligatorio',
      emailRequired: 'El correo es obligatorio',
      invalidEmail: 'Por favor ingresa una dirección de correo válida',
      passwordRequired: 'La contraseña es obligatoria',
      confirmPasswordRequired: 'Confirma tu contraseña',
      passwordTooShort: 'La contraseña debe tener al menos 6 caracteres',
      back: 'Volver',
    },
    consentStep: {
      title: 'Consentimiento para {childName}',
      subtitle: 'Elija qué podemos almacenar y usar durante las sesiones de pensamiento.',
      essential: 'Esencial — guardar el progreso en este dispositivo',
      analytics: 'Analítica — ayuda a mejorar la aplicación',
      aiInsights: 'Perspectivas de IA — generar observaciones para padres',
      marketingEmail: 'Correo de marketing — enviar consejos y actualizaciones',
      saveConsent: 'Guardar consentimiento',
      back: 'Volver',
      required: 'Obligatorio',
      on: 'Activado',
      off: 'Desactivado',
      essentialRequiredError: 'Se requiere el consentimiento esencial para usar la aplicación.',
      cloudUnavailableError: 'No pudimos guardar tu consentimiento ahora mismo. Verifica tu conexión e inténtalo de nuevo.',
      storageUnavailableError: 'Almacenamiento no disponible — verifique la configuración del navegador.',
    },
    parentSetup: {
      weeklyReportsTitle: 'Weekly Progress Reports',
      weeklyReportsDescription: "Get updates on {childName}'s learning journey",
      screenTimeLimitTitle: 'Screen Time Limit',
      screenTimeOptions: [
        { label: '30 min/day', description: 'Recommended for ages 3-5' },
        { label: '1 hour/day', description: 'Recommended for ages 6-9' },
        { label: '2 hours/day', description: 'Recommended for ages 10+' },
        { label: 'Unlimited', description: 'No daily limit' },
      ],
      contentFiltersTitle: 'Content Filters',
      ageAppropriateOnlyLabel: 'Age-appropriate only ✓',
      ageAppropriateOnlyDescription: "Only show content for {childName}'s age",
      competitiveGamesLabel: 'Competitive games',
      competitiveGamesDescription: 'Allow leaderboards and rankings',
      socialFeaturesLabel: 'Social features',
      socialFeaturesDescription: 'Allow sharing and friends',
      parentAgeTitle: 'Parent Age',
      parentAgeOptionalLabel: '(optional)',
      parentAgePlaceholder: 'e.g. 35',
      parentAgeHint: 'Helps us personalize tips and notifications for you',
      childScopeNote: 'These settings are for {childName} only. You can set different limits for each child from the Parent Dashboard.',
    },
    parentPinSetup: {
      optionalRecoveryNote: 'Optional — helps recover your PIN if forgotten',
      loading: 'Loading…',
      pinMatches: '✓ PIN matches',
      pinDoesNotMatch: '✗ PIN does not match',
      optionalSuffix: '(optional)',
    },
  },

  fr: {
    parentVerification: {
      title: 'Vérification du parent ou tuteur',
      subtitle: "Pour protéger la vie privée de votre enfant, nous devons vérifier que vous êtes son parent ou tuteur.",
      whyNeedTitle: 'Pourquoi nous en avons besoin :',
      whyNeedBody: "Nous respectons les règles de protection de la vie privée des enfants afin de protéger leurs données. Le consentement du parent ou du tuteur est requis avant de collecter toute donnée liée à un enfant.",
      fullNameLabel: 'Nom complet (obligatoire)',
      fullNamePlaceholder: 'Prénom Nom',
      emailLabel: 'Adresse e-mail du parent ou tuteur (obligatoire)',
      emailPlaceholder: 'parent@exemple.com',
      sendVerification: 'Envoyer la vérification',
      back: 'Retour',
      checkEmailTitle: 'Vérifiez votre e-mail',
      verificationSentIntro: 'Nous avons envoyé un lien de vérification à :',
      nextStepsTitle: 'Étapes suivantes :',
      step1: 'Ouvrez l’e-mail de pequeMente',
      step2: 'Cliquez sur le lien de vérification',
      step3: 'Revenez ici et cliquez sur "J’ai vérifié"',
      verifiedButton: 'J’ai vérifié mon e-mail',
      resendEmail: 'Renvoyer l’e-mail',
      resendIn: 'Renvoyer dans {seconds}s',
      tryAgainIn: 'Réessayer dans {seconds}s',
      usingLocalAuthTitle: 'Utilisez-vous l’émulateur d’auth local ?',
      usingLocalAuthBody: 'Ouvrez l’UI de l’émulateur local pour trouver le lien, ou utilisez Ignorer ci-dessous.',
      localAuthLink: 'Local Auth Emulator UI',
      skipVerification: 'Ignorer la vérification',
      fullNameRequired: 'Le nom complet est requis pour la vérification',
      emailRequired: 'L’e-mail est requis pour la vérification',
      invalidEmail: 'Veuillez entrer une adresse e-mail valide',
      tooManyAttempts: 'Trop de tentatives de vérification. Veuillez attendre {seconds}s avant de réessayer.',
      otpRateLimit: 'Trop de tentatives de vérification. Veuillez attendre {seconds} secondes, puis réessayer.',
      failedSend: 'Échec de l’envoi de l’e-mail de vérification. Veuillez réessayer.',
      clickLinkFirst: 'Veuillez d’abord cliquer sur le lien de vérification dans votre e-mail, puis réessayez.',
      localAuthMode: 'Utilisez-vous le mode d’auth local ? Complétez le lien magique Supabase depuis votre boîte de réception ou utilisez Ignorer.',
      welcomeBackTitle: 'Bon retour ! 👋',
      welcomeBackDescription: 'Cet e-mail est déjà enregistré. Veuillez vous connecter pour continuer.',
      loadingProfileTitle: 'Bon retour !',
      loadingProfileDescription: 'Chargement de votre profil depuis le cloud...',
      signInTitle: 'Se connecter',
      signInDescription: 'Bon retour — liaison du consentement...',
    },
    parentAccount: {
      title: 'Créer le compte parent',
      subtitle: 'Un seul compte parent débloque le consentement, la configuration du PIN et les profils enfant pour la FTUE parent et enfant.',
      whyNeedTitle: 'Pourquoi cette étape vient d’abord :',
      whyNeedBody: 'Nous avons besoin d’un vrai compte Supabase avant le consentement, la configuration du PIN et la création du profil enfant.',
      fullNameLabel: 'Nom complet',
      fullNamePlaceholder: 'Nom du parent',
      emailLabel: 'E-mail du parent',
      emailPlaceholder: 'parent@exemple.com',
      passwordLabel: 'Mot de passe',
      passwordPlaceholder: 'Créer un mot de passe',
      confirmPasswordLabel: 'Confirmer le mot de passe',
      confirmPasswordPlaceholder: 'Répétez votre mot de passe',
      googleButton: 'Continuer avec Google',
      emailPasswordHeading: 'E-mail + mot de passe',
      createAccountButton: 'Créer le compte',
      signInButton: 'Se connecter',
      magicLinkHeading: 'Lien magique',
      magicLinkButton: 'Envoyer le lien magique',
      magicLinkHint: 'Utilisez la même adresse e-mail que ci-dessus.',
      alreadySignedUpPrompt: 'Déjà inscrit ?',
      createNewAccountPrompt: 'Besoin d’un nouveau compte ?',
      accountExistsMessage: 'Cet e-mail a déjà un compte. Connectez-vous pour continuer.',
      forgotPasswordLink: 'Mot de passe oublié ?',
      passwordMismatchMessage: 'Les mots de passe ne correspondent pas.',
      passwordFailureMessage: 'Cet e-mail / mot de passe n’a pas fonctionné. Si ce compte a été créé avec Google ou un lien magique, utilisez cette méthode.',
      googleFailureMessage: 'La connexion Google n’a pas pu démarrer. Veuillez réessayer.',
      magicLinkFailureMessage: 'Le lien magique n’a pas pu être envoyé. Veuillez réessayer.',
      passwordResetFailureMessage: 'Nous n’avons pas pu envoyer l’e-mail de réinitialisation du mot de passe. Veuillez réessayer.',
      magicLinkSentTitle: 'Vérifiez votre boîte de réception',
      magicLinkSentBody: 'Nous avons envoyé un lien de connexion à {email}. Ouvrez-le sur cet appareil pour continuer.',
      accountCreatedTitle: 'Vérifiez votre boîte de réception',
      accountCreatedBody: 'Nous avons créé le compte pour {email}. Cliquez sur le lien de confirmation pour continuer.',
      passwordResetSentBody: 'Vérifiez votre e-mail pour un lien de réinitialisation du mot de passe.',
      fullNameRequired: 'Le nom complet est requis',
      emailRequired: 'L’e-mail est requis',
      invalidEmail: 'Veuillez entrer une adresse e-mail valide',
      passwordRequired: 'Le mot de passe est requis',
      confirmPasswordRequired: 'Veuillez confirmer votre mot de passe',
      passwordTooShort: 'Le mot de passe doit contenir au moins 6 caractères',
      back: 'Retour',
    },
    consentStep: {
      title: 'Consentement pour {childName}',
      subtitle: 'Choisissez ce que nous pouvons stocker et utiliser pendant les sessions de réflexion.',
      essential: 'Essentiel — enregistrer la progression sur cet appareil',
      analytics: 'Analytique — aide à améliorer l\'application',
      aiInsights: 'Perspectives IA — générer des observations pour les parents',
      marketingEmail: 'E-mail marketing — envoyer des conseils et des mises à jour produit',
      saveConsent: 'Enregistrer le consentement',
      back: 'Retour',
      required: 'Requis',
      on: 'Activé',
      off: 'Désactivé',
      essentialRequiredError: 'Le consentement essentiel est requis pour utiliser l\'application.',
      cloudUnavailableError: 'Nous n\'avons pas pu enregistrer votre consentement pour le moment. Vérifiez votre connexion et réessayez.',
      storageUnavailableError: 'Stockage indisponible — vérifiez les paramètres de votre navigateur.',
    },
    parentSetup: {
      weeklyReportsTitle: 'Weekly Progress Reports',
      weeklyReportsDescription: "Get updates on {childName}'s learning journey",
      screenTimeLimitTitle: 'Screen Time Limit',
      screenTimeOptions: [
        { label: '30 min/day', description: 'Recommended for ages 3-5' },
        { label: '1 hour/day', description: 'Recommended for ages 6-9' },
        { label: '2 hours/day', description: 'Recommended for ages 10+' },
        { label: 'Unlimited', description: 'No daily limit' },
      ],
      contentFiltersTitle: 'Content Filters',
      ageAppropriateOnlyLabel: 'Age-appropriate only ✓',
      ageAppropriateOnlyDescription: "Only show content for {childName}'s age",
      competitiveGamesLabel: 'Competitive games',
      competitiveGamesDescription: 'Allow leaderboards and rankings',
      socialFeaturesLabel: 'Social features',
      socialFeaturesDescription: 'Allow sharing and friends',
      parentAgeTitle: 'Parent Age',
      parentAgeOptionalLabel: '(optional)',
      parentAgePlaceholder: 'e.g. 35',
      parentAgeHint: 'Helps us personalize tips and notifications for you',
      childScopeNote: 'These settings are for {childName} only. You can set different limits for each child from the Parent Dashboard.',
    },
    parentPinSetup: {
      optionalRecoveryNote: 'Optional — helps recover your PIN if forgotten',
      loading: 'Loading…',
      pinMatches: '✓ PIN matches',
      pinDoesNotMatch: '✗ PIN does not match',
      optionalSuffix: '(optional)',
    },
  },

  de: {
    parentVerification: {
      title: 'Überprüfung der Eltern oder Erziehungsberechtigten',
      subtitle: 'Zum Schutz der Privatsphäre Ihres Kindes müssen wir bestätigen, dass Sie ein Elternteil oder eine erziehungsberechtigte Person sind.',
      whyNeedTitle: 'Warum wir das benötigen:',
      whyNeedBody: 'Wir halten die Datenschutzregeln für Kinder ein, um Kinderdaten zu schützen. Die Zustimmung eines Elternteils oder einer erziehungsberechtigten Person ist erforderlich, bevor kindbezogene Daten erhoben werden.',
      fullNameLabel: 'Vollständiger Name (erforderlich)',
      fullNamePlaceholder: 'Vorname Nachname',
      emailLabel: 'E-Mail-Adresse der Eltern oder Erziehungsberechtigten (erforderlich)',
      emailPlaceholder: 'eltern@beispiel.de',
      sendVerification: 'Verifizierung senden',
      back: 'Zurück',
      checkEmailTitle: 'Überprüfen Sie Ihre E-Mail',
      verificationSentIntro: 'Wir haben einen Verifizierungslink gesendet an:',
      nextStepsTitle: 'Nächste Schritte:',
      step1: 'Öffnen Sie die E-Mail von pequeMente',
      step2: 'Klicken Sie auf den Verifizierungslink',
      step3: 'Kehren Sie hierher zurück und klicken Sie auf "Ich habe verifiziert"',
      verifiedButton: 'Ich habe meine E-Mail verifiziert',
      resendEmail: 'E-Mail erneut senden',
      resendIn: 'Erneut senden in {seconds}s',
      tryAgainIn: 'Erneut versuchen in {seconds}s',
      usingLocalAuthTitle: 'Verwenden Sie den lokalen Auth-Emulator?',
      usingLocalAuthBody: 'Öffnen Sie die UI des lokalen Auth-Emulators, um den Anmelde-Link zu finden, oder verwenden Sie unten Überspringen.',
      localAuthLink: 'Local Auth Emulator UI',
      skipVerification: 'Verifizierung überspringen',
      fullNameRequired: 'Der vollständige Name ist für die Verifizierung erforderlich',
      emailRequired: 'Die E-Mail ist für die Verifizierung erforderlich',
      invalidEmail: 'Bitte geben Sie eine gültige E-Mail-Adresse ein',
      tooManyAttempts: 'Zu viele Verifizierungsversuche. Bitte warten Sie {seconds}s, bevor Sie es erneut versuchen.',
      otpRateLimit: 'Zu viele Verifizierungsversuche. Bitte warten Sie {seconds} Sekunden und versuchen Sie es erneut.',
      failedSend: 'Fehler beim Senden der Verifizierungs-E-Mail. Bitte versuchen Sie es erneut.',
      clickLinkFirst: 'Bitte klicken Sie zuerst auf den Verifizierungslink in Ihrer E-Mail und versuchen Sie es dann erneut.',
      localAuthMode: 'Verwenden Sie den lokalen Auth-Modus? Schließen Sie den Supabase Magic Link aus Ihrem Posteingang ab oder verwenden Sie Überspringen.',
      welcomeBackTitle: 'Willkommen zurück! 👋',
      welcomeBackDescription: 'Diese E-Mail ist bereits registriert. Bitte melden Sie sich an, um fortzufahren.',
      loadingProfileTitle: 'Willkommen zurück!',
      loadingProfileDescription: 'Ihr Profil wird aus der Cloud geladen...',
      signInTitle: 'Anmelden',
      signInDescription: 'Willkommen zurück — Zustimmung wird verknüpft...',
    },
    parentAccount: {
      title: 'Elternkonto erstellen',
      subtitle: 'Ein Elternkonto schaltet Zustimmung, PIN-Einrichtung und Kinderprofile für die FTUE von Eltern und Kind frei.',
      whyNeedTitle: 'Warum dieser Schritt zuerst kommt:',
      whyNeedBody: 'Wir brauchen ein echtes Supabase-Konto vor Zustimmung, PIN-Einrichtung und dem Anlegen des Kinderprofils.',
      fullNameLabel: 'Vollständiger Name',
      fullNamePlaceholder: 'Name der Eltern',
      emailLabel: 'E-Mail der Eltern',
      emailPlaceholder: 'eltern@beispiel.de',
      passwordLabel: 'Passwort',
      passwordPlaceholder: 'Passwort erstellen',
      confirmPasswordLabel: 'Passwort bestätigen',
      confirmPasswordPlaceholder: 'Passwort wiederholen',
      googleButton: 'Mit Google fortfahren',
      emailPasswordHeading: 'E-Mail + Passwort',
      createAccountButton: 'Konto erstellen',
      signInButton: 'Anmelden',
      magicLinkHeading: 'Magic Link',
      magicLinkButton: 'Magic Link senden',
      magicLinkHint: 'Verwenden Sie dieselbe E-Mail-Adresse wie oben.',
      alreadySignedUpPrompt: 'Bereits registriert?',
      createNewAccountPrompt: 'Neues Konto nötig?',
      accountExistsMessage: 'Diese E-Mail hat bereits ein Konto. Melden Sie sich an, um fortzufahren.',
      forgotPasswordLink: 'Passwort vergessen?',
      passwordMismatchMessage: 'Passwörter stimmen nicht überein.',
      passwordFailureMessage: 'Diese E-Mail / dieses Passwort hat nicht funktioniert. Wenn dieses Konto mit Google oder Magic Link erstellt wurde, verwenden Sie diese Methode.',
      googleFailureMessage: 'Google-Anmeldung konnte nicht gestartet werden. Bitte erneut versuchen.',
      magicLinkFailureMessage: 'Magic Link konnte nicht gesendet werden. Bitte erneut versuchen.',
      passwordResetFailureMessage: 'Wir konnten die E-Mail zum Zurücksetzen des Passworts nicht senden. Bitte erneut versuchen.',
      magicLinkSentTitle: 'Posteingang prüfen',
      magicLinkSentBody: 'Wir haben einen Anmeldelink an {email} gesendet. Öffnen Sie ihn auf diesem Gerät, um fortzufahren.',
      accountCreatedTitle: 'Posteingang prüfen',
      accountCreatedBody: 'Wir haben das Konto für {email} erstellt. Klicken Sie auf den Bestätigungslink, um fortzufahren.',
      passwordResetSentBody: 'Prüfen Sie Ihr E-Mail-Postfach auf einen Link zum Zurücksetzen des Passworts.',
      fullNameRequired: 'Der vollständige Name ist erforderlich',
      emailRequired: 'Die E-Mail ist erforderlich',
      invalidEmail: 'Bitte geben Sie eine gültige E-Mail-Adresse ein',
      passwordRequired: 'Das Passwort ist erforderlich',
      confirmPasswordRequired: 'Bitte bestätigen Sie Ihr Passwort',
      passwordTooShort: 'Das Passwort muss mindestens 6 Zeichen enthalten',
      back: 'Zurück',
    },
    consentStep: {
      title: 'Einwilligung für {childName}',
      subtitle: 'Wählen Sie aus, was wir während der Denk‑Sitzungen speichern und verwenden dürfen.',
      essential: 'Erforderlich — Fortschritt auf diesem Gerät speichern',
      analytics: 'Analysen — helfen, die App zu verbessern',
      aiInsights: 'KI‑Erkenntnisse — Beobachtungen für Eltern erstellen',
      marketingEmail: 'Marketing‑E‑Mails — Produkt‑Tipps und Updates senden',
      saveConsent: 'Einwilligung speichern',
      back: 'Zurück',
      required: 'Erforderlich',
      on: 'Ein',
      off: 'Aus',
      essentialRequiredError: 'Die essentielle Einwilligung ist erforderlich, um die App zu nutzen.',
      cloudUnavailableError: 'Wir konnten Ihre Einwilligung gerade nicht speichern. Überprüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
      storageUnavailableError: 'Speicher nicht verfügbar — überprüfen Sie Ihre Browsereinstellungen.',
    },
    parentSetup: {
      weeklyReportsTitle: 'Weekly Progress Reports',
      weeklyReportsDescription: "Get updates on {childName}'s learning journey",
      screenTimeLimitTitle: 'Screen Time Limit',
      screenTimeOptions: [
        { label: '30 min/day', description: 'Recommended for ages 3-5' },
        { label: '1 hour/day', description: 'Recommended for ages 6-9' },
        { label: '2 hours/day', description: 'Recommended for ages 10+' },
        { label: 'Unlimited', description: 'No daily limit' },
      ],
      contentFiltersTitle: 'Content Filters',
      ageAppropriateOnlyLabel: 'Age-appropriate only ✓',
      ageAppropriateOnlyDescription: "Only show content for {childName}'s age",
      competitiveGamesLabel: 'Competitive games',
      competitiveGamesDescription: 'Allow leaderboards and rankings',
      socialFeaturesLabel: 'Social features',
      socialFeaturesDescription: 'Allow sharing and friends',
      parentAgeTitle: 'Parent Age',
      parentAgeOptionalLabel: '(optional)',
      parentAgePlaceholder: 'e.g. 35',
      parentAgeHint: 'Helps us personalize tips and notifications for you',
      childScopeNote: 'These settings are for {childName} only. You can set different limits for each child from the Parent Dashboard.',
    },
    parentPinSetup: {
      optionalRecoveryNote: 'Optional — helps recover your PIN if forgotten',
      loading: 'Loading…',
      pinMatches: '✓ PIN matches',
      pinDoesNotMatch: '✗ PIN does not match',
      optionalSuffix: '(optional)',
    },
  },

  ar: {
    parentVerification: {
      title: 'التحقق من ولي الأمر',
      subtitle: 'لحماية خصوصية طفلك، نحتاج إلى التحقق من أنك ولي الأمر أو الوصي.',
      whyNeedTitle: 'لماذا نحتاج إلى ذلك:',
      whyNeedBody: 'نلتزم بقواعد خصوصية الأطفال لحماية بياناتهم. يلزم الحصول على موافقة ولي الأمر أو الوصي قبل جمع أي بيانات تتعلق بالطفل.',
      fullNameLabel: 'الاسم الكامل (مطلوب)',
      fullNamePlaceholder: 'الاسم الأول اسم العائلة',
      emailLabel: 'البريد الإلكتروني لولي الأمر أو الوصي (مطلوب)',
      emailPlaceholder: 'wali@example.com',
      sendVerification: 'إرسال التحقق',
      back: 'رجوع',
      checkEmailTitle: 'تحقق من بريدك الإلكتروني',
      verificationSentIntro: 'أرسلنا رابط التحقق إلى:',
      nextStepsTitle: 'الخطوات التالية:',
      step1: 'افتح البريد الإلكتروني من pequeMente',
      step2: 'انقر على رابط التحقق',
      step3: 'عد هنا وانقر على "لقد تحققت"',
      verifiedButton: 'لقد تحقق بريدي الإلكتروني',
      resendEmail: 'إعادة إرسال البريد',
      resendIn: 'إعادة الإرسال خلال {seconds}s',
      tryAgainIn: 'حاول مرة أخرى خلال {seconds}s',
      usingLocalAuthTitle: 'هل تستخدم محاكي المصادقة المحلي؟',
      usingLocalAuthBody: 'افتح واجهة محاكي المصادقة المحلية للعثور على رابط تسجيل الدخول، أو استخدم تخطي أدناه.',
      localAuthLink: 'Local Auth Emulator UI',
      skipVerification: 'تخطي التحقق',
      fullNameRequired: 'الاسم الكامل مطلوب للتحقق',
      emailRequired: 'البريد الإلكتروني مطلوب للتحقق',
      invalidEmail: 'الرجاء إدخال عنوان بريد إلكتروني صالح',
      tooManyAttempts: 'محاولات تحقق كثيرة جدًا. الرجاء الانتظار {seconds}s قبل المحاولة مرة أخرى.',
      otpRateLimit: 'محاولات تحقق كثيرة جدًا. الرجاء الانتظار {seconds} ثانية ثم حاول مرة أخرى.',
      failedSend: 'فشل في إرسال بريد التحقق. الرجاء المحاولة مرة أخرى.',
      clickLinkFirst: 'الرجاء النقر أولاً على رابط التحقق في بريدك الإلكتروني ثم حاول مرة أخرى.',
      localAuthMode: 'هل تستخدم وضع المصادقة المحلي؟ أكمل رابط Supabase السحري من صندوق الوارد الخاص بك أو استخدم زر تخطي.',
      welcomeBackTitle: 'مرحبًا بعودتك! 👋',
      welcomeBackDescription: 'هذا البريد الإلكتروني مسجل بالفعل. الرجاء تسجيل الدخول للمتابعة.',
      loadingProfileTitle: 'مرحبًا بعودتك!',
      loadingProfileDescription: 'جارٍ تحميل ملفك الشخصي من السحابة...',
      signInTitle: 'تسجيل الدخول',
      signInDescription: 'مرحبًا بعودتك — ربط الموافقة...',
    },
    parentAccount: {
      title: 'إنشاء حساب وليّ الأمر',
      subtitle: 'حساب ولي أمر واحد يفتح الموافقة وإعداد PIN وملفات الطفل في مسار FTUE للوالد والطفل.',
      whyNeedTitle: 'لماذا تأتي هذه الخطوة أولاً:',
      whyNeedBody: 'نحتاج إلى حساب Supabase حقيقي قبل الموافقة وإعداد PIN وإنشاء ملف الطفل.',
      fullNameLabel: 'الاسم الكامل',
      fullNamePlaceholder: 'اسم ولي الأمر',
      emailLabel: 'بريد ولي الأمر الإلكتروني',
      emailPlaceholder: 'wali@example.com',
      passwordLabel: 'كلمة المرور',
      passwordPlaceholder: 'إنشاء كلمة مرور',
      confirmPasswordLabel: 'تأكيد كلمة المرور',
      confirmPasswordPlaceholder: 'أعد كتابة كلمة المرور',
      googleButton: 'المتابعة مع Google',
      emailPasswordHeading: 'البريد الإلكتروني + كلمة المرور',
      createAccountButton: 'إنشاء الحساب',
      signInButton: 'تسجيل الدخول',
      magicLinkHeading: 'الرابط السحري',
      magicLinkButton: 'إرسال الرابط السحري',
      magicLinkHint: 'استخدم نفس البريد الإلكتروني الذي أدخلته أعلاه.',
      alreadySignedUpPrompt: 'هل لديك حساب بالفعل؟',
      createNewAccountPrompt: 'هل تحتاج إلى حساب جديد؟',
      accountExistsMessage: 'هذا البريد الإلكتروني لديه حساب بالفعل. سجّل الدخول للمتابعة.',
      forgotPasswordLink: 'هل نسيت كلمة المرور؟',
      passwordMismatchMessage: 'كلمات المرور غير متطابقة.',
      passwordFailureMessage: 'هذا البريد/كلمة المرور لم يعمل. إذا كان هذا الحساب قد أُنشئ عبر Google أو الرابط السحري فاستخدم تلك الطريقة.',
      googleFailureMessage: 'تعذّر بدء تسجيل الدخول عبر Google. الرجاء المحاولة مرة أخرى.',
      magicLinkFailureMessage: 'تعذّر إرسال الرابط السحري. الرجاء المحاولة مرة أخرى.',
      passwordResetFailureMessage: 'تعذر إرسال بريد إعادة تعيين كلمة المرور. الرجاء المحاولة مرة أخرى.',
      magicLinkSentTitle: 'تحقق من بريدك الوارد',
      magicLinkSentBody: 'أرسلنا رابط تسجيل دخول إلى {email}. افتحه على هذا الجهاز للمتابعة.',
      accountCreatedTitle: 'تحقق من بريدك الوارد',
      accountCreatedBody: 'أنشأنا الحساب لـ {email}. انقر رابط التأكيد للمتابعة.',
      passwordResetSentBody: 'تحقق من بريدك الإلكتروني للحصول على رابط إعادة تعيين كلمة المرور.',
      fullNameRequired: 'الاسم الكامل مطلوب',
      emailRequired: 'البريد الإلكتروني مطلوب',
      invalidEmail: 'الرجاء إدخال عنوان بريد إلكتروني صالح',
      passwordRequired: 'كلمة المرور مطلوبة',
      confirmPasswordRequired: 'الرجاء تأكيد كلمة المرور',
      passwordTooShort: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل',
      back: 'رجوع',
    },
    consentStep: {
      title: 'الموافقة على {childName}',
      subtitle: 'اختر ما يمكننا حفظه واستخدامه خلال جلسات التفكير.',
      essential: 'أساسي — حفظ التقدم على هذا الجهاز',
      analytics: 'التحليلات — تساعد على تحسين التطبيق',
      aiInsights: 'رؤى الذكاء الاصطناعي — توليد ملاحظات للوالدين',
      marketingEmail: 'بريد تسويقي — إرسال نصائح وتحديثات المنتج',
      saveConsent: 'حفظ الموافقة',
      back: 'رجوع',
      required: 'مطلوب',
      on: 'تشغيل',
      off: 'إيقاف',
      essentialRequiredError: 'الموافقة الأساسية مطلوبة لاستخدام التطبيق.',
      cloudUnavailableError: 'تعذّر حفظ موافقتك الآن. تحقق من اتصالك وحاول مرة أخرى.',
      storageUnavailableError: 'التخزين غير متاح — تحقق من إعدادات المتصفح.',
    },
    parentSetup: {
      weeklyReportsTitle: 'Weekly Progress Reports',
      weeklyReportsDescription: "Get updates on {childName}'s learning journey",
      screenTimeLimitTitle: 'Screen Time Limit',
      screenTimeOptions: [
        { label: '30 min/day', description: 'Recommended for ages 3-5' },
        { label: '1 hour/day', description: 'Recommended for ages 6-9' },
        { label: '2 hours/day', description: 'Recommended for ages 10+' },
        { label: 'Unlimited', description: 'No daily limit' },
      ],
      contentFiltersTitle: 'Content Filters',
      ageAppropriateOnlyLabel: 'Age-appropriate only ✓',
      ageAppropriateOnlyDescription: "Only show content for {childName}'s age",
      competitiveGamesLabel: 'Competitive games',
      competitiveGamesDescription: 'Allow leaderboards and rankings',
      socialFeaturesLabel: 'Social features',
      socialFeaturesDescription: 'Allow sharing and friends',
      parentAgeTitle: 'Parent Age',
      parentAgeOptionalLabel: '(optional)',
      parentAgePlaceholder: 'e.g. 35',
      parentAgeHint: 'Helps us personalize tips and notifications for you',
      childScopeNote: 'These settings are for {childName} only. You can set different limits for each child from the Parent Dashboard.',
    },
    parentPinSetup: {
      optionalRecoveryNote: 'Optional — helps recover your PIN if forgotten',
      loading: 'Loading…',
      pinMatches: '✓ PIN matches',
      pinDoesNotMatch: '✗ PIN does not match',
      optionalSuffix: '(optional)',
    },
  },

  hi: {
    parentVerification: {
      title: 'अभिभावक सत्यापन',
      subtitle: 'आपके बच्चे की गोपनीयता की रक्षा के लिए, हमें यह सत्यापित करना होगा कि आप अभिभावक या संरक्षक हैं।',
      whyNeedTitle: 'यह क्यों ज़रूरी है:',
      whyNeedBody: 'हम बच्चों की गोपनीयता की रक्षा के लिए लागू बाल गोपनीयता नियमों का पालन करते हैं। बच्चे से संबंधित कोई भी डेटा एकत्र करने से पहले अभिभावक की सहमति आवश्यक है।',
      fullNameLabel: 'पूरा नाम (आवश्यक)',
      fullNamePlaceholder: 'जॉन डो',
      emailLabel: 'अभिभावक/संरक्षक ईमेल (आवश्यक)',
      emailPlaceholder: 'parent@example.com',
      sendVerification: 'सत्यापन भेजें',
      back: 'वापस',
      checkEmailTitle: 'अपना ईमेल देखें',
      verificationSentIntro: 'हमने इस पते पर सत्यापन लिंक भेजा है:',
      nextStepsTitle: 'अगले कदम:',
      step1: 'pequeMente से आए ईमेल को खोलें',
      step2: 'सत्यापन लिंक पर क्लिक करें',
      step3: 'यहां लौटकर "मैंने सत्यापित कर लिया है" पर क्लिक करें',
      verifiedButton: 'मैंने अपना ईमेल सत्यापित कर लिया है',
      resendEmail: 'ईमेल दोबारा भेजें',
      resendIn: '{seconds} सेकंड में दोबारा भेजें',
      tryAgainIn: '{seconds} सेकंड में फिर कोशिश करें',
      usingLocalAuthTitle: 'क्या आप लोकल ऑथ एम्युलेटर इस्तेमाल कर रहे हैं?',
      usingLocalAuthBody: 'साइन-इन लिंक खोजने के लिए Local Auth Emulator UI खोलें, या नीचे दिए गए Skip विकल्प का उपयोग करें।',
      localAuthLink: 'Local Auth Emulator UI',
      skipVerification: 'सत्यापन छोड़ें',
      fullNameRequired: 'अभिभावक सत्यापन के लिए पूरा नाम आवश्यक है',
      emailRequired: 'अभिभावक सत्यापन के लिए ईमेल आवश्यक है',
      invalidEmail: 'कृपया मान्य ईमेल पता दर्ज करें',
      tooManyAttempts: 'बहुत अधिक सत्यापन प्रयास हुए हैं। फिर से कोशिश करने से पहले {seconds} सेकंड प्रतीक्षा करें।',
      otpRateLimit: 'बहुत अधिक सत्यापन प्रयास हुए हैं। कृपया {seconds} सेकंड प्रतीक्षा करने के बाद फिर कोशिश करें।',
      failedSend: 'सत्यापन ईमेल भेजा नहीं जा सका। कृपया फिर कोशिश करें।',
      clickLinkFirst: 'कृपया पहले अपने ईमेल में सत्यापन लिंक पर क्लिक करें, फिर दोबारा कोशिश करें।',
      localAuthMode: 'क्या आप लोकल ऑथ मोड इस्तेमाल कर रहे हैं? अपने इनबॉक्स से Supabase मैजिक लिंक पूरा करें या नीचे दिए गए Skip बटन का उपयोग करें।',
      welcomeBackTitle: 'वापस स्वागत है! 👋',
      welcomeBackDescription: 'यह ईमेल पहले से पंजीकृत है। जारी रखने के लिए कृपया साइन इन करें।',
      loadingProfileTitle: 'वापस स्वागत है!',
      loadingProfileDescription: 'आपकी प्रोफ़ाइल क्लाउड से लोड हो रही है...',
      signInTitle: 'साइन इन करें',
      signInDescription: 'वापस स्वागत है — सहमति जोड़ी जा रही है...',
    },
    parentAccount: {
      title: 'अभिभावक खाता बनाएं',
      subtitle: 'एक ही अभिभावक खाता consent, PIN setup और child profiles को parent और kid दोनों FTUE के लिए खोलता है।',
      whyNeedTitle: 'यह चरण पहले क्यों आता है:',
      whyNeedBody: 'हमें consent, PIN setup और child profile creation से पहले एक वास्तविक Supabase खाता चाहिए।',
      fullNameLabel: 'पूरा नाम',
      fullNamePlaceholder: 'अभिभावक का नाम',
      emailLabel: 'अभिभावक ईमेल',
      emailPlaceholder: 'parent@example.com',
      passwordLabel: 'पासवर्ड',
      passwordPlaceholder: 'पासवर्ड बनाएं',
      confirmPasswordLabel: 'पासवर्ड की पुष्टि करें',
      confirmPasswordPlaceholder: 'पासवर्ड दोबारा लिखें',
      googleButton: 'Google के साथ जारी रखें',
      emailPasswordHeading: 'ईमेल + पासवर्ड',
      createAccountButton: 'खाता बनाएं',
      signInButton: 'साइन इन करें',
      magicLinkHeading: 'मैजिक लिंक',
      magicLinkButton: 'मैजिक लिंक भेजें',
      magicLinkHint: 'ऊपर दर्ज किया गया वही ईमेल उपयोग करें।',
      alreadySignedUpPrompt: 'पहले से साइन अप किया है?',
      createNewAccountPrompt: 'नया खाता चाहिए?',
      accountExistsMessage: 'इस ईमेल का पहले से एक खाता है। जारी रखने के लिए साइन इन करें।',
      forgotPasswordLink: 'पासवर्ड भूल गए?',
      passwordMismatchMessage: 'पासवर्ड मेल नहीं खाते।',
      passwordFailureMessage: 'यह ईमेल/पासवर्ड काम नहीं किया। यदि यह खाता Google या मैजिक लिंक से बना था, तो उसी तरीके का उपयोग करें।',
      googleFailureMessage: 'Google साइन-इन शुरू नहीं हो सका। कृपया फिर कोशिश करें।',
      magicLinkFailureMessage: 'मैजिक लिंक भेजा नहीं जा सका। कृपया फिर कोशिश करें।',
      passwordResetFailureMessage: 'हम पासवर्ड रीसेट ईमेल नहीं भेज सके। कृपया फिर कोशिश करें।',
      magicLinkSentTitle: 'अपना इनबॉक्स देखें',
      magicLinkSentBody: 'हमने {email} पर साइन-इन लिंक भेजा है। जारी रखने के लिए इसे इस डिवाइस पर खोलें।',
      accountCreatedTitle: 'अपना इनबॉक्स देखें',
      accountCreatedBody: 'हमने {email} के लिए खाता बना दिया है। जारी रखने के लिए पुष्टि लिंक पर क्लिक करें।',
      passwordResetSentBody: 'पासवर्ड रीसेट लिंक के लिए अपना ईमेल देखें।',
      fullNameRequired: 'पूरा नाम आवश्यक है',
      emailRequired: 'ईमेल आवश्यक है',
      invalidEmail: 'कृपया मान्य ईमेल पता दर्ज करें',
      passwordRequired: 'पासवर्ड आवश्यक है',
      confirmPasswordRequired: 'कृपया अपना पासवर्ड पुष्टि करें',
      passwordTooShort: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए',
      back: 'वापस',
    },
    consentStep: {
      title: '{childName} के लिए सहमति',
      subtitle: 'थिंकिंग सत्रों के दौरान हम क्या सहेज सकते हैं और कैसे उपयोग कर सकते हैं, चुनें।',
      essential: 'आवश्यक — इस डिवाइस पर प्रगति सहेजें',
      analytics: 'विश्लेषण — ऐप को बेहतर बनाने में मदद करें',
      aiInsights: 'एआई अंतर्दृष्टि — अभिभावक अवलोकन तैयार करें',
      marketingEmail: 'विपणन ईमेल — उत्पाद सुझाव और अपडेट भेजें',
      saveConsent: 'सहमति सहेजें',
      back: 'वापस',
      required: 'आवश्यक',
      on: 'चालू',
      off: 'बंद',
      essentialRequiredError: 'ऐप का उपयोग करने के लिए आवश्यक सहमति चाहिए।',
      cloudUnavailableError: 'हम अभी आपकी सहमति सहेज नहीं सके। कृपया अपना कनेक्शन जांचें और फिर से कोशिश करें।',
      storageUnavailableError: 'स्टोरेज उपलब्ध नहीं है — कृपया अपने ब्राउज़र सेटिंग्स जांचें।',
    },
    parentSetup: {
      weeklyReportsTitle: 'साप्ताहिक प्रगति रिपोर्ट',
      weeklyReportsDescription: '{childName} की सीखने की यात्रा पर अपडेट प्राप्त करें',
      screenTimeLimitTitle: 'स्क्रीन समय सीमा',
      screenTimeOptions: [
        { label: '30 मिनट/दिन', description: '3–5 वर्ष के लिए अनुशंसित' },
        { label: '1 घंटा/दिन', description: '6–9 वर्ष के लिए अनुशंसित' },
        { label: '2 घंटे/दिन', description: '10+ वर्ष के लिए अनुशंसित' },
        { label: 'असीमित', description: 'कोई दैनिक सीमा नहीं' },
      ],
      contentFiltersTitle: 'सामग्री फ़िल्टर',
      ageAppropriateOnlyLabel: 'केवल उम्र के अनुरूप ✓',
      ageAppropriateOnlyDescription: '{childName} की उम्र के लिए ही सामग्री दिखाएँ',
      competitiveGamesLabel: 'प्रतिस्पर्धी खेल',
      competitiveGamesDescription: 'लीडरबोर्ड और रैंकिंग की अनुमति दें',
      socialFeaturesLabel: 'सामाजिक सुविधाएँ',
      socialFeaturesDescription: 'साझाकरण और मित्रों की अनुमति दें',
      parentAgeTitle: 'अभिभावक की उम्र',
      parentAgeOptionalLabel: '(वैकल्पिक)',
      parentAgePlaceholder: 'उदा. 35',
      parentAgeHint: 'यह आपके लिए सुझावों और सूचनाओं को व्यक्तिगत बनाने में मदद करता है',
      childScopeNote: 'यह सेटिंग केवल {childName} के लिए है। आप Parent Dashboard से हर बच्चे के लिए अलग सीमा तय कर सकते हैं।',
    },
    parentPinSetup: {
      optionalRecoveryNote: 'वैकल्पिक — पिन भूल जाने पर उसे वापस पाने में मदद करता है',
      loading: 'लोड हो रहा है…',
      pinMatches: '✓ पिन मेल खाता है',
      pinDoesNotMatch: '✗ पिन मेल नहीं खाता',
      optionalSuffix: '(वैकल्पिक)',
    },
  },
};

function hasComplianceCopy(language: string): boolean {
  return Object.prototype.hasOwnProperty.call(FTUE_COMPLIANCE_COPY, language);
}

export function formatFtueComplianceText(template: string, params?: Record<string, string | number>): string {
  if (!params) {
    return template;
  }

  let result = template;
  for (const [key, value] of Object.entries(params)) {
    result = result.split(`{${key}}`).join(String(value));
  }
  return result;
}

export function getFtueComplianceCopy(language: string): FtueComplianceCopy {
  if (hasComplianceCopy(language)) {
    return (FTUE_COMPLIANCE_COPY as Record<string, FtueComplianceCopy>)[language];
  }
  throw new Error(`Missing compliance copy for language: ${language}`);
}

export function getParentVerificationCopy(language: string): ParentVerificationCopy {
  return getFtueComplianceCopy(language).parentVerification;
}

export function getParentAccountCopy(language: string): ParentAccountCopy {
  return getFtueComplianceCopy(language).parentAccount;
}

const TEACHER_ACCOUNT_COPY_OVERRIDES: Record<FtueComplianceLanguage, Partial<ParentAccountCopy>> = {
  en: {
    title: 'Create the teacher account',
    subtitle: 'One teacher account unlocks consent before we collect class and institution details.',
    fullNameLabel: 'Teacher name',
    fullNamePlaceholder: 'Teacher name',
    emailLabel: 'Teacher email',
    emailPlaceholder: 'teacher@school.edu',
    whyNeedBody: 'We need a real Supabase account before consent and before we collect class or institution details.',
    accountExistsMessage: 'This email already has a teacher account. Sign in to continue.',
  },
  es: {
    title: 'Crear la cuenta del docente',
    subtitle: 'Una sola cuenta de docente desbloquea el consentimiento antes de recopilar los datos de la clase y la institución.',
    fullNameLabel: 'Nombre del docente',
    fullNamePlaceholder: 'Nombre del docente',
    emailLabel: 'Correo del docente',
    emailPlaceholder: 'teacher@school.edu',
    whyNeedBody: 'Necesitamos una cuenta real de Supabase antes del consentimiento y antes de recopilar los datos de la clase o la institución.',
    accountExistsMessage: 'Este correo ya tiene una cuenta de docente. Inicia sesión para continuar.',
  },
  fr: {
    title: 'Créer le compte enseignant',
    subtitle: 'Un seul compte enseignant débloque le consentement avant la collecte des informations de classe et d’établissement.',
    fullNameLabel: "Nom de l'enseignant",
    fullNamePlaceholder: "Nom de l'enseignant",
    emailLabel: "E-mail de l'enseignant",
    emailPlaceholder: 'teacher@school.edu',
    whyNeedBody: 'Nous avons besoin d’un vrai compte Supabase avant le consentement et avant de collecter les informations de classe ou d’établissement.',
    accountExistsMessage: 'Cette adresse possède déjà un compte enseignant. Connectez-vous pour continuer.',
  },
  de: {
    title: 'Lehrerkonto erstellen',
    subtitle: 'Ein einziges Lehrerkonto schaltet die Einwilligung frei, bevor wir Klassen- und Einrichtungsdaten erfassen.',
    fullNameLabel: 'Name der Lehrkraft',
    fullNamePlaceholder: 'Name der Lehrkraft',
    emailLabel: 'E-Mail der Lehrkraft',
    emailPlaceholder: 'teacher@school.edu',
    whyNeedBody: 'Wir benötigen ein echtes Supabase-Konto vor der Einwilligung und bevor wir Klassen- oder Einrichtungsdaten erfassen.',
    accountExistsMessage: 'Diese E-Mail hat bereits ein Lehrerkonto. Melden Sie sich an, um fortzufahren.',
  },
  ar: {
    title: 'إنشاء حساب المعلم',
    subtitle: 'حساب معلم واحد يفعّل الموافقة قبل جمع بيانات الصف أو المؤسسة.',
    fullNameLabel: 'اسم المعلم',
    fullNamePlaceholder: 'اسم المعلم',
    emailLabel: 'بريد المعلم الإلكتروني',
    emailPlaceholder: 'teacher@school.edu',
    whyNeedBody: 'نحتاج إلى حساب Supabase حقيقي قبل الموافقة وقبل جمع بيانات الصف أو المؤسسة.',
    accountExistsMessage: 'هذا البريد الإلكتروني لديه بالفعل حساب معلم. سجّل الدخول للمتابعة.',
  },
  hi: {
    title: 'शिक्षक खाता बनाएं',
    subtitle: 'एक शिक्षक खाता सहमति को खोलता है, उससे पहले कि हम कक्षा और संस्था के विवरण एकत्र करें।',
    fullNameLabel: 'शिक्षक का नाम',
    fullNamePlaceholder: 'शिक्षक का नाम',
    emailLabel: 'शिक्षक ईमेल',
    emailPlaceholder: 'teacher@school.edu',
    whyNeedBody: 'हमें सहमति से पहले और कक्षा या संस्था के विवरण एकत्र करने से पहले एक वास्तविक Supabase खाता चाहिए।',
    accountExistsMessage: 'इस ईमेल पर पहले से शिक्षक खाता है। जारी रखने के लिए साइन इन करें।',
  },
};

const TEACHER_CONSENT_COPY_OVERRIDES: Record<FtueComplianceLanguage, Partial<ConsentStepCopy>> = {
  en: {
    title: 'Consent for your teacher account',
    subtitle: 'Choose what we can store and use before class and institution setup.',
  },
  es: {
    title: 'Consentimiento para tu cuenta de docente',
    subtitle: 'Elige qué podemos guardar y usar antes de configurar la clase y la institución.',
  },
  fr: {
    title: 'Consentement pour votre compte enseignant',
    subtitle: 'Choisissez ce que nous pouvons stocker et utiliser avant la configuration de la classe et de l’établissement.',
  },
  de: {
    title: 'Einwilligung für Ihr Lehrerkonto',
    subtitle: 'Wählen Sie aus, was wir vor der Klassen- und Einrichtungsdaten-Erfassung speichern und nutzen dürfen.',
  },
  ar: {
    title: 'الموافقة على حساب المعلم الخاص بك',
    subtitle: 'اختر ما يمكننا حفظه واستخدامه قبل إعداد الصف والمؤسسة.',
  },
  hi: {
    title: 'शिक्षक खाते के लिए सहमति',
    subtitle: 'कक्षा और संस्था की सेटअप से पहले चुनें कि हम क्या सहेज और उपयोग कर सकते हैं।',
  },
};

export function getTeacherAccountCopy(language: string): ParentAccountCopy {
  const parentCopy = getParentAccountCopy(language);
  return {
    ...parentCopy,
    ...TEACHER_ACCOUNT_COPY_OVERRIDES[language as FtueComplianceLanguage],
  };
}

export function getTeacherConsentCopy(language: string): ConsentStepCopy {
  const base = getFtueComplianceCopy(language).consentStep;
  return {
    ...base,
    ...TEACHER_CONSENT_COPY_OVERRIDES[language as FtueComplianceLanguage],
  };
}

export interface PrivacyPolicyCopy {
  title: string;
  lastUpdated: string;
  intro: string;
  collectTitle: string;
  collectDoLabel: string;
  collectDoItems: string[];
  collectDontLabel: string;
  collectDontItems: string[];
  whyTitle: string;
  whyItems: string[];
  whoTitle: string;
  whoItems: string[];
  whoNoSale: string;
  protectTitle: string;
  protectItems: string[];
  keepTitle: string;
  keepItems: string[];
  rightsTitle: string;
  rightsIntro: string;
  rightsItems: string[];
  accessPath: string;
  contactTitle: string;
  contactPrompt: string;
  complianceTitle: string;
  complianceText: string;
  scrollToRead: string;
  readCheckbox: string;
  agreeButton: string;
  pleaseReadFirst: string;
  back: string;
}

const PRIVACY_POLICY_COPY: Record<string, PrivacyPolicyCopy> = {
  en: {
    title: 'Privacy Policy',
    lastUpdated: 'January 2026',
    intro: 'pequeMente ("Little Mind") is committed to protecting your child\'s privacy. This policy explains what information we collect, why, and how you can control it.',
    collectTitle: '📋 What We Collect',
    collectDoLabel: '✅ We DO collect:',
    collectDoItems: [
      'Your child\'s first name only (to personalize the experience)',
      'Age range (to show age-appropriate content)',
      'Game progress (to save their place)',
      'Learning patterns (to show you their growth)',
      'Parent email (for account verification and reports)',
    ],
    collectDontLabel: '🛡️ We DO NOT collect:',
    collectDontItems: [
      'Full name, address, or phone number',
      'Photos, videos, or voice recordings',
      'Location data (GPS is never used)',
      'Data from other apps on your device',
      'Child\'s email address',
    ],
    whyTitle: '🎯 Why We Collect It',
    whyItems: [
      'To show you how your child\'s thinking develops over time',
      'To adapt game difficulty to their skill level',
      'To save progress between sessions',
      'To send you weekly progress reports (if you opt in)',
    ],
    whoTitle: '👁️ Who Can See It',
    whoItems: [
      'You (the parent) - full access to all data',
      'Your child\'s teacher - only if you give explicit permission',
      'No one else. Ever.',
    ],
    whoNoSale: 'We never sell data. We never share with advertisers. We never use data for marketing.',
    protectTitle: '🔒 How We Protect It',
    protectItems: [
      'Encryption: All data is encrypted in transit and at rest',
      'Local-first: Most data stays on your device',
      'Secure sync: Only essential data is synced to secure cloud servers',
      'Access control: Only you can access your family\'s data',
    ],
    keepTitle: '⏱️ How Long We Keep It',
    keepItems: [
      'Active accounts: As long as your account is active',
      'Deletion request: Deleted within 30 days',
      'Inactive accounts: Auto-deleted after 3 years (we\'ll notify you first)',
    ],
    rightsTitle: '✨ Your Rights',
    rightsIntro: 'As a parent, you can:',
    rightsItems: [
      'View all data we\'ve collected',
      'Download all data in a portable format',
      'Delete all data permanently',
      'Correct any inaccurate information',
      'Revoke consent at any time',
    ],
    accessPath: 'Settings → My Child\'s Data',
    contactTitle: '📧 Contact Us',
    contactPrompt: 'Questions about privacy? Contact us at:',
    complianceTitle: '🌍 Legal Compliance',
    complianceText: 'pequeMente complies with: COPPA (US), GDPR (EU), UK Age Appropriate Design Code, India DPDP Act 2023, and UAE Federal Law No. 45/2021.',
    scrollToRead: 'Scroll to read the full policy',
    readCheckbox: 'I have read and understand this privacy policy',
    agreeButton: 'I Agree & Continue',
    pleaseReadFirst: 'Please read the policy first',
    back: 'Back',
  },
  es: {
    title: 'Política de privacidad',
    lastUpdated: 'enero 2026',
    intro: 'pequeMente ("Little Mind") se compromete a proteger la privacidad de su hijo. Esta política explica qué información recopilamos, por qué y cómo puede controlarla.',
    collectTitle: '📋 Qué recopilamos',
    collectDoLabel: '✅ Recopilamos:',
    collectDoItems: [
      'Solo el primer nombre de su hijo (para personalizar la experiencia)',
      'Rango de edad (para mostrar contenido apropiado para la edad)',
      'Progreso en los juegos (para guardar su avance)',
      'Patrones de aprendizaje (para mostrar su progreso)',
      'Correo electrónico del padre (para verificación de cuenta e informes)',
    ],
    collectDontLabel: '🛡️ NO recopilamos:',
    collectDontItems: [
      'Nombre completo, dirección o número de teléfono',
      'Fotos, videos o grabaciones de voz',
      'Datos de ubicación (nunca usamos GPS)',
      'Datos de otras aplicaciones en su dispositivo',
      'Dirección de correo electrónico del niño',
    ],
    whyTitle: '🎯 Por qué lo recopilamos',
    whyItems: [
      'Para mostrar cómo evoluciona el pensamiento de su hijo con el tiempo',
      'Para adaptar la dificultad del juego a su nivel',
      'Para guardar el progreso entre sesiones',
      'Para enviar informes de progreso semanales (si opta por ello)',
    ],
    whoTitle: '👁️ Quién puede verlo',
    whoItems: [
      'Usted (el padre) - acceso completo a todos los datos',
      'El profesor de su hijo - solo si usted da permiso explícito',
      'Nadie más. Nunca.',
    ],
    whoNoSale: 'Nunca vendemos datos. Nunca compartimos con anunciantes. Nunca usamos los datos para marketing.',
    protectTitle: '🔒 Cómo lo protegemos',
    protectItems: [
      'Cifrado: todos los datos están cifrados en tránsito y en reposo',
      'Enfoque local: la mayoría de los datos permanecen en su dispositivo',
      'Sincronización segura: solo los datos esenciales se sincronizan con servidores seguros en la nube',
      'Control de acceso: solo usted puede acceder a los datos de su familia',
    ],
    keepTitle: '⏱️ Cuánto lo conservamos',
    keepItems: [
      'Cuentas activas: mientras su cuenta esté activa',
      'Solicitud de eliminación: eliminado en 30 días',
      'Cuentas inactivas: eliminadas automáticamente después de 3 años (le notificaremos primero)',
    ],
    rightsTitle: '✨ Sus derechos',
    rightsIntro: 'Como padre, usted puede:',
    rightsItems: [
      'Ver todos los datos que hemos recopilado',
      'Descargar todos los datos en un formato portátil',
      'Eliminar todos los datos de forma permanente',
      'Corregir cualquier información inexacta',
      'Revocar el consentimiento en cualquier momento',
    ],
    accessPath: 'Ajustes → Datos de mi hijo',
    contactTitle: '📧 Contáctenos',
    contactPrompt: '¿Preguntas sobre privacidad? Contáctenos en:',
    complianceTitle: '🌍 Cumplimiento legal',
    complianceText: 'pequeMente cumple con: COPPA (EE. UU.), GDPR (UE), UK Age Appropriate Design Code, India DPDP Act 2023 y UAE Federal Law No. 45/2021.',
    scrollToRead: 'Desplácese para leer la política completa',
    readCheckbox: 'He leído y entiendo esta política de privacidad',
    agreeButton: 'Acepto y continúo',
    pleaseReadFirst: 'Por favor lea la política primero',
    back: 'Volver',
  },

  fr: {
    title: 'Politique de confidentialité',
    lastUpdated: 'janvier 2026',
    intro: 'pequeMente ("Little Mind") s\'engage à protéger la vie privée de votre enfant. Cette politique explique quelles informations nous recueillons, pourquoi et comment vous pouvez les contrôler.',
    collectTitle: '📋 Ce que nous collectons',
    collectDoLabel: '✅ Nous collectons :',
    collectDoItems: [
      'Le prénom de votre enfant uniquement (pour personnaliser l\'expérience)',
      'Tranche d\'âge (pour afficher du contenu adapté à l\'âge)',
      'Progrès dans le jeu (pour sauvegarder leur progression)',
      'Schémas d\'apprentissage (pour montrer leur évolution)',
      'E-mail du parent (pour vérification du compte et rapports)',
    ],
    collectDontLabel: '🛡️ Nous NE collectons PAS :',
    collectDontItems: [
      'Nom complet, adresse ou numéro de téléphone',
      'Photos, vidéos ou enregistrements vocaux',
      'Données de localisation (le GPS n\'est jamais utilisé)',
      'Données d\'autres applications sur votre appareil',
      'Adresse e-mail de l\'enfant',
    ],
    whyTitle: '🎯 Pourquoi nous le collectons',
    whyItems: [
      'Pour montrer comment la pensée de votre enfant évolue avec le temps',
      'Pour adapter la difficulté du jeu à leur niveau',
      'Pour sauvegarder la progression entre les sessions',
      'Pour vous envoyer des rapports hebdomadaires de progression (si vous y souscrivez)',
    ],
    whoTitle: '👁️ Qui peut y accéder',
    whoItems: [
      'Vous (le parent) - accès complet à toutes les données',
      'L\'enseignant de votre enfant - uniquement si vous donnez une autorisation explicite',
      'Personne d\'autre. Jamais.',
    ],
    whoNoSale: 'Nous ne vendons jamais de données. Nous ne les partageons jamais avec des annonceurs. Nous n\'utilisons jamais les données à des fins de marketing.',
    protectTitle: '🔒 Comment nous les protégeons',
    protectItems: [
      'Chiffrement : toutes les données sont chiffrées en transit et au repos',
      'Approche locale : la plupart des données restent sur votre appareil',
      'Synchronisation sécurisée : seules les données essentielles sont synchronisées vers des serveurs cloud sécurisés',
      'Contrôle d\'accès : vous seul pouvez accéder aux données de votre famille',
    ],
    keepTitle: '⏱️ Combien de temps nous le conservons',
    keepItems: [
      'Comptes actifs : tant que votre compte est actif',
      'Demande de suppression : supprimé sous 30 jours',
      'Comptes inactifs : supprimés automatiquement après 3 ans (nous vous en informerons d\'abord)',
    ],
    rightsTitle: '✨ Vos droits',
    rightsIntro: 'En tant que parent, vous pouvez :',
    rightsItems: [
      'Voir toutes les données que nous avons collectées',
      'Télécharger toutes les données dans un format portable',
      'Supprimer définitivement toutes les données',
      'Corriger toute information inexacte',
      'Révoquer le consentement à tout moment',
    ],
    accessPath: 'Paramètres → Données de mon enfant',
    contactTitle: '📧 Contactez-nous',
    contactPrompt: 'Des questions sur la confidentialité ? Contactez-nous à :',
    complianceTitle: '🌍 Conformité légale',
    complianceText: 'pequeMente respecte : COPPA (États-Unis), RGPD (UE), UK Age Appropriate Design Code, India DPDP Act 2023 et UAE Federal Law No. 45/2021.',
    scrollToRead: 'Faites défiler pour lire la politique complète',
    readCheckbox: 'J\'ai lu et je comprends cette politique de confidentialité',
    agreeButton: 'J\'accepte et continuer',
    pleaseReadFirst: 'Veuillez lire la politique d\'abord',
    back: 'Retour',
  },

  de: {
    title: 'Datenschutzrichtlinie',
    lastUpdated: 'Januar 2026',
    intro: 'pequeMente ("Little Mind") verpflichtet sich, die Privatsphäre Ihres Kindes zu schützen. Diese Richtlinie erklärt, welche Informationen wir sammeln, warum und wie Sie diese kontrollieren können.',
    collectTitle: '📋 Was wir sammeln',
    collectDoLabel: '✅ Wir SAMMELN:',
    collectDoItems: [
      'Nur den Vornamen Ihres Kindes (um das Erlebnis zu personalisieren)',
      'Altersgruppe (um altersgerechte Inhalte anzuzeigen)',
      'Spiel-Fortschritt (um deren Fortschritt zu speichern)',
      'Lernmuster (um Ihnen ihre Entwicklung zu zeigen)',
      'E-Mail der Eltern (für Kontoüberprüfung und Berichte)',
    ],
    collectDontLabel: '🛡️ Wir sammeln NICHT:',
    collectDontItems: [
      'Vollständiger Name, Adresse oder Telefonnummer',
      'Fotos, Videos oder Sprachaufnahmen',
      'Standortdaten (GPS wird niemals verwendet)',
      'Daten aus anderen Apps auf Ihrem Gerät',
      'E-Mail-Adresse des Kindes',
    ],
    whyTitle: '🎯 Warum wir es sammeln',
    whyItems: [
      'Um zu zeigen, wie sich das Denken Ihres Kindes im Laufe der Zeit entwickelt',
      'Um die Spielschwierigkeit an ihr Fähigkeitsniveau anzupassen',
      'Um den Fortschritt zwischen Sitzungen zu speichern',
      'Um Ihnen wöchentliche Fortschrittsberichte zu senden (falls Sie dies wählen)',
    ],
    whoTitle: '👁️ Wer kann es sehen',
    whoItems: [
      'Sie (der Elternteil) - vollständiger Zugriff auf alle Daten',
      'Der Lehrer Ihres Kindes - nur wenn Sie ausdrücklich zustimmen',
      'Niemand sonst. Niemals.',
    ],
    whoNoSale: 'Wir verkaufen Daten niemals. Wir teilen sie niemals mit Werbetreibenden. Wir verwenden Daten nicht für Marketing.',
    protectTitle: '🔒 Wie wir es schützen',
    protectItems: [
      'Verschlüsselung: Alle Daten sind während der Übertragung und im Ruhezustand verschlüsselt',
      'Local-first: Die meisten Daten bleiben auf Ihrem Gerät',
      'Sichere Synchronisierung: Nur notwendige Daten werden mit sicheren Cloud-Servern synchronisiert',
      'Zugriffskontrolle: Nur Sie können auf die Daten Ihrer Familie zugreifen',
    ],
    keepTitle: '⏱️ Wie lange wir es aufbewahren',
    keepItems: [
      'Aktive Konten: Solange Ihr Konto aktiv ist',
      'Löschanforderung: Wird innerhalb von 30 Tagen gelöscht',
      'Inaktive Konten: Werden nach 3 Jahren automatisch gelöscht (wir benachrichtigen Sie zuvor)',
    ],
    rightsTitle: '✨ Ihre Rechte',
    rightsIntro: 'Als Elternteil können Sie:',
    rightsItems: [
      'Alle von uns gesammelten Daten einsehen',
      'Alle Daten in einem portablen Format herunterladen',
      'Alle Daten dauerhaft löschen',
      'Ungenaue Informationen korrigieren',
      'Die Einwilligung jederzeit widerrufen',
    ],
    accessPath: 'Einstellungen → Daten meines Kindes',
    contactTitle: '📧 Kontaktieren Sie uns',
    contactPrompt: 'Fragen zum Datenschutz? Kontaktieren Sie uns unter:',
    complianceTitle: '🌍 Rechtliche Konformität',
    complianceText: 'pequeMente erfüllt: COPPA (USA), GDPR (EU), UK Age Appropriate Design Code, India DPDP Act 2023 und UAE Federal Law No. 45/2021.',
    scrollToRead: 'Scrollen, um die vollständige Richtlinie zu lesen',
    readCheckbox: 'Ich habe diese Datenschutzerklärung gelesen und verstanden',
    agreeButton: 'Ich stimme zu und fahre fort',
    pleaseReadFirst: 'Bitte lesen Sie zuerst die Richtlinie',
    back: 'Zurück',
  },

  ar: {
    title: 'سياسة الخصوصية',
    lastUpdated: 'يناير 2026',
    intro: 'تلتزم pequeMente ("العقل الصغير") بحماية خصوصية طفلك. تشرح هذه السياسة المعلومات التي نجمعها ولماذا وكيف يمكنك السيطرة عليها.',
    collectTitle: '📋 ما نقوم بجمعه',
    collectDoLabel: '✅ نجمع ما يلي:',
    collectDoItems: [
      'الاسم الأول لطفلك فقط (لتخصيص التجربة)',
      'الفئة العمرية (لعرض محتوى مناسب للعمر)',
      'تقدم اللعب (لحفظ تقدمهم)',
      'أنماط التعلم (لإظهار نموهم)',
      'بريد الوالد الإلكتروني (للتحقق من الحساب والتقارير)',
    ],
    collectDontLabel: '🛡️ لا نجمع:',
    collectDontItems: [
      'الاسم الكامل أو العنوان أو رقم الهاتف',
      'الصور أو الفيديوهات أو تسجيلات الصوت',
      'بيانات الموقع (لا نستخدم GPS أبدًا)',
      'بيانات من تطبيقات أخرى على جهازك',
      'البريد الإلكتروني للطفل',
    ],
    whyTitle: '🎯 لماذا نجمعها',
    whyItems: [
      'لإظهار كيف يتطور تفكير طفلك مع مرور الوقت',
      'لتكييف صعوبة اللعبة مع مستوى مهاراتهم',
      'لحفظ التقدم بين الجلسات',
      'لإرسال تقارير تقدم أسبوعية إذا اخترت ذلك',
    ],
    whoTitle: '👁️ من يمكنه الاطلاع عليها',
    whoItems: [
      'أنت (الوالد) - وصول كامل إلى جميع البيانات',
      'معلم طفلك - فقط إذا منحت إذنًا صريحًا',
      'لا أحد غير ذلك. أبدًا.',
    ],
    whoNoSale: 'لا نبيع البيانات أبدًا. لا نشاركها مع المعلنين. لا نستخدم البيانات للتسويق.',
    protectTitle: '🔒 كيف نحميها',
    protectItems: [
      'التشفير: جميع البيانات مشفرة أثناء النقل وفي التخزين',
      'نهج محلي أولًا: تبقى معظم البيانات على جهازك',
      'مزامنة آمنة: يتم مزامنة البيانات الأساسية فقط إلى خوادم سحابية آمنة',
      'ضوابط الوصول: أنت فقط من يستطيع الوصول إلى بيانات عائلتك',
    ],
    keepTitle: '⏱️ المدة التي نحتفظ بها',
    keepItems: [
      'الحسابات النشطة: طالما أن حسابك نشط',
      'طلب الحذف: يتم الحذف خلال 30 يومًا',
      'الحسابات غير النشطة: تحذف تلقائيًا بعد 3 سنوات (سنخطرك أولاً)',
    ],
    rightsTitle: '✨ حقوقك',
    rightsIntro: 'بصفتك والدًا، يمكنك:',
    rightsItems: [
      'عرض جميع البيانات التي جمعناها',
      'تنزيل جميع البيانات بصيغة قابلة للنقل',
      'حذف جميع البيانات نهائيًا',
      'تصحيح أي معلومات غير دقيقة',
      'سحب الموافقة في أي وقت',
    ],
    accessPath: 'الإعدادات → بيانات طفلي',
    contactTitle: '📧 اتصل بنا',
    contactPrompt: 'أسئلة حول الخصوصية؟ اتصل بنا على:',
    complianceTitle: '🌍 الامتثال القانوني',
    complianceText: 'pequeMente تلتزم بـ: COPPA (الولايات المتحدة), GDPR (الاتحاد الأوروبي), UK Age Appropriate Design Code, India DPDP Act 2023, و UAE Federal Law No. 45/2021.',
    scrollToRead: 'مرر لقراءة السياسة كاملة',
    readCheckbox: 'لقد قرأت هذه السياسة وفهمتها',
    agreeButton: 'أوافق وأستمر',
    pleaseReadFirst: 'يرجى قراءة السياسة أولاً',
    back: 'رجوع',
  },
  hi: {
    title: 'गोपनीयता नीति',
    lastUpdated: 'जनवरी 2026',
    intro: 'pequeMente ("Little Mind") आपके बच्चे की गोपनीयता की रक्षा के लिए प्रतिबद्ध है। यह नीति बताती है कि हम कौन-सी जानकारी एकत्र करते हैं, क्यों, और आप उसे कैसे नियंत्रित कर सकते हैं।',
    collectTitle: '📋 हम क्या एकत्र करते हैं',
    collectDoLabel: '✅ हम यह एकत्र करते हैं:',
    collectDoItems: [
      'आपके बच्चे का केवल पहला नाम (अनुभव को व्यक्तिगत बनाने के लिए)',
      'आयु-समूह (उम्र के अनुरूप सामग्री दिखाने के लिए)',
      'खेल की प्रगति (ताकि प्रगति सुरक्षित रहे)',
      'सीखने के पैटर्न (ताकि हम आपको विकास दिखा सकें)',
      'अभिभावक का ईमेल (खाता सत्यापन और रिपोर्ट के लिए)',
    ],
    collectDontLabel: '🛡️ हम यह एकत्र नहीं करते:',
    collectDontItems: [
      'पूरा नाम, पता या फोन नंबर',
      'फ़ोटो, वीडियो या आवाज़ रिकॉर्डिंग',
      'स्थान डेटा (GPS कभी उपयोग नहीं होता)',
      'आपके डिवाइस के अन्य ऐप्स का डेटा',
      'बच्चे का ईमेल पता',
    ],
    whyTitle: '🎯 हम यह क्यों एकत्र करते हैं',
    whyItems: [
      'ताकि हम समय के साथ आपके बच्चे की सोच में होने वाला विकास दिखा सकें',
      'ताकि खेल की कठिनाई उनके कौशल स्तर के अनुसार बदल सके',
      'ताकि सत्रों के बीच प्रगति सुरक्षित रहे',
      'ताकि (यदि आप चाहें) हम साप्ताहिक प्रगति रिपोर्ट भेज सकें',
    ],
    whoTitle: '👁️ इसे कौन देख सकता है',
    whoItems: [
      'आप (अभिभावक) - सभी डेटा तक पूरी पहुँच',
      'आपके बच्चे का शिक्षक - केवल यदि आप स्पष्ट अनुमति दें',
      'कोई और नहीं। कभी नहीं।',
    ],
    whoNoSale: 'हम कभी डेटा नहीं बेचते। हम इसे विज्ञापनदाताओं के साथ साझा नहीं करते। हम मार्केटिंग के लिए डेटा का उपयोग नहीं करते।',
    protectTitle: '🔒 हम इसकी सुरक्षा कैसे करते हैं',
    protectItems: [
      'एन्क्रिप्शन: सारा डेटा ट्रांज़िट और स्टोरेज दोनों में एन्क्रिप्टेड है',
      'लोकल-फ़र्स्ट: अधिकतर डेटा आपके डिवाइस पर रहता है',
      'सुरक्षित सिंक: केवल आवश्यक डेटा सुरक्षित क्लाउड सर्वरों पर सिंक होता है',
      'पहुंच नियंत्रण: केवल आप अपनी परिवार की डेटा तक पहुँच सकते हैं',
    ],
    keepTitle: '⏱️ हम इसे कितने समय तक रखते हैं',
    keepItems: [
      'सक्रिय खाते: जब तक आपका खाता सक्रिय है',
      'हटाने का अनुरोध: 30 दिनों के भीतर हटाया जाता है',
      'निष्क्रिय खाते: 3 वर्षों के बाद स्वतः हटाए जाते हैं (हम पहले आपको सूचित करेंगे)',
    ],
    rightsTitle: '✨ आपके अधिकार',
    rightsIntro: 'एक अभिभावक के रूप में, आप:',
    rightsItems: [
      'हमारा एकत्र किया गया सारा डेटा देख सकते हैं',
      'सारा डेटा पोर्टेबल फ़ॉर्मेट में डाउनलोड कर सकते हैं',
      'सारा डेटा स्थायी रूप से हटा सकते हैं',
      'किसी भी गलत जानकारी को सुधार सकते हैं',
      'किसी भी समय सहमति वापस ले सकते हैं',
    ],
    accessPath: 'सेटिंग्स → मेरे बच्चे का डेटा',
    contactTitle: '📧 संपर्क करें',
    contactPrompt: 'गोपनीयता से जुड़े प्रश्न? हमें लिखें:',
    complianceTitle: '🌍 कानूनी अनुपालन',
    complianceText: 'pequeMente निम्न कानूनों का पालन करता है: COPPA (US), GDPR (EU), UK Age Appropriate Design Code, India DPDP Act 2023, और UAE Federal Law No. 45/2021.',
    scrollToRead: 'पूर्ण नीति पढ़ने के लिए स्क्रॉल करें',
    readCheckbox: 'मैंने यह गोपनीयता नीति पढ़ ली है और समझ ली है',
    agreeButton: 'मैं सहमत हूँ और जारी रखें',
    pleaseReadFirst: 'कृपया पहले नीति पढ़ें',
    back: 'वापस',
  },
};

export function getPrivacyPolicyCopy(language: string): PrivacyPolicyCopy {
  if (Object.prototype.hasOwnProperty.call(PRIVACY_POLICY_COPY, language)) {
    return (PRIVACY_POLICY_COPY as Record<string, PrivacyPolicyCopy>)[language];
  }
  throw new Error(`Missing privacy policy copy for language: ${language}`);
}
