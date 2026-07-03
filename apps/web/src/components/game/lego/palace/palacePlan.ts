/**
 * Ariel Palace — build plan (pure data).
 *
 * The palace is a single art-directed storybook illustration sliced into
 * ordered, interlocking parts. The child assembles the parts in structural
 * order across five short chapters (levels). Correct sequencing IS the
 * lesson; the finished palace + earned reveal IS the reward.
 *
 * No React, no browser APIs — safe to unit-test in isolation.
 */

export type PalacePartId =
  | 'clamshell'
  | 'body'
  | 'left-tower'
  | 'right-tower'
  | 'center-tower'
  | 'door'
  | 'coral'
  | 'left-dome'
  | 'right-dome'
  | 'center-dome'
  | 'spire'
  | 'friends';

/** Minimal localized string. English is always present as the safe fallback. */
export interface Loc {
  en: string;
  es?: string;
  de?: string;
  ar?: string;
}

/** Resolve a localized string with deterministic English fallback. */
export function loc(value: Loc, lang: string): string {
  const table = value as Record<string, string | undefined>;
  return table[lang] ?? value.en;
}

export interface PalacePart {
  id: PalacePartId;
  /** Chapter this part belongs to (1..5). */
  level: number;
  /** Global structural build order (unique, ascending). */
  order: number;
  /** Parts that must already be placed before this one is physically possible. */
  requires: PalacePartId[];
  /** Short tray label. */
  label: Loc;
  /** Invitation shown when this part is the next suggested piece. */
  hint: Loc;
  /** Shame-free cause-and-effect line when placed too early. Mistakes are data. */
  cause: Loc;
}

/** Level strictness — Dial 1 (level → scaffolding removal). L1 loosest → L5 free. */
export type PalaceStrictness = 'gentle' | 'guided' | 'medium' | 'firm' | 'free';

export interface PalaceLevel {
  level: number;
  emoji: string;
  title: Loc;
  intro: Loc;
  /** Shame-free identity/strategy praise on chapter completion. */
  praise: Loc;
  strictness: PalaceStrictness;
}

// ---------------------------------------------------------------------------
// PARTS — 12 interlocking pieces across 5 chapters.
// ---------------------------------------------------------------------------

export const PALACE_PARTS: readonly PalacePart[] = [
  {
    id: 'clamshell',
    level: 1,
    order: 1,
    requires: [],
    label: { en: 'Clamshell', es: 'Concha', de: 'Muschel', ar: 'المحارة' },
    hint: {
      en: 'First the royal clamshell base',
      es: 'Primero la concha real',
      de: 'Zuerst die königliche Muschel',
      ar: 'أولاً قاعدة المحارة الملكية',
    },
    cause: {
      en: 'Every palace starts on solid ground — place the shell first',
      es: 'Todo palacio empieza en tierra firme — coloca la concha primero',
    },
  },
  {
    id: 'body',
    level: 1,
    order: 2,
    requires: ['clamshell'],
    label: { en: 'Walls', es: 'Muros', de: 'Mauern', ar: 'الجدران' },
    hint: {
      en: 'Raise the palace walls',
      es: 'Levanta los muros del palacio',
      de: 'Errichte die Palastmauern',
      ar: 'ارفع جدران القصر',
    },
    cause: {
      en: 'Walls need the shell beneath them — place the base first',
      es: 'Los muros necesitan la concha debajo — coloca la base primero',
    },
  },
  {
    id: 'left-tower',
    level: 2,
    order: 3,
    requires: ['body'],
    label: { en: 'Left tower', es: 'Torre izq.', de: 'Linker Turm', ar: 'البرج الأيسر' },
    hint: {
      en: 'Add the left tower',
      es: 'Añade la torre izquierda',
      de: 'Füge den linken Turm hinzu',
      ar: 'أضف البرج الأيسر',
    },
    cause: {
      en: 'Towers rest on the walls — build the walls first',
      es: 'Las torres se apoyan en los muros — construye los muros primero',
    },
  },
  {
    id: 'right-tower',
    level: 2,
    order: 4,
    requires: ['body'],
    label: { en: 'Right tower', es: 'Torre der.', de: 'Rechter Turm', ar: 'البرج الأيمن' },
    hint: {
      en: 'And the right tower',
      es: 'Y la torre derecha',
      de: 'Und der rechte Turm',
      ar: 'والبرج الأيمن',
    },
    cause: {
      en: 'Towers rest on the walls — build the walls first',
      es: 'Las torres se apoyan en los muros — construye los muros primero',
    },
  },
  {
    id: 'center-tower',
    level: 2,
    order: 5,
    requires: ['body'],
    label: { en: 'Center tower', es: 'Torre central', de: 'Mittelturm', ar: 'البرج المركزي' },
    hint: {
      en: 'Raise the tall center tower',
      es: 'Levanta la torre central',
      de: 'Errichte den hohen Mittelturm',
      ar: 'ارفع البرج المركزي العالي',
    },
    cause: {
      en: 'The center tower stands on the walls — build them first',
      es: 'La torre central se apoya en los muros — constrúyelos primero',
    },
  },
  {
    id: 'door',
    level: 3,
    order: 6,
    requires: ['body'],
    label: { en: 'Golden door', es: 'Puerta dorada', de: 'Goldenes Tor', ar: 'الباب الذهبي' },
    hint: {
      en: 'Open the royal golden door',
      es: 'Abre la puerta dorada real',
      de: 'Öffne das goldene Tor',
      ar: 'افتح الباب الذهبي الملكي',
    },
    cause: {
      en: 'A door needs a wall around it — raise the walls first',
      es: 'Una puerta necesita un muro alrededor — levanta los muros primero',
    },
  },
  {
    id: 'coral',
    level: 3,
    order: 7,
    requires: ['clamshell'],
    label: { en: 'Coral & gems', es: 'Coral y gemas', de: 'Korallen', ar: 'المرجان' },
    hint: {
      en: 'Decorate with coral and treasure',
      es: 'Decora con coral y tesoros',
      de: 'Schmücke mit Korallen und Schätzen',
      ar: 'زيّن بالمرجان والكنوز',
    },
    cause: {
      en: 'Coral grows on the seabed — place the shell base first',
      es: 'El coral crece en el fondo — coloca la concha primero',
    },
  },
  {
    id: 'left-dome',
    level: 4,
    order: 8,
    requires: ['left-tower'],
    label: { en: 'Left dome', es: 'Cúpula izq.', de: 'Linke Kuppel', ar: 'القبة اليسرى' },
    hint: {
      en: 'Crown the left tower with a dome',
      es: 'Corona la torre izquierda con una cúpula',
      de: 'Kröne den linken Turm mit einer Kuppel',
      ar: 'توّج البرج الأيسر بقبة',
    },
    cause: {
      en: 'A dome needs its tower first — build the left tower',
      es: 'Una cúpula necesita su torre — construye la torre izquierda',
    },
  },
  {
    id: 'right-dome',
    level: 4,
    order: 9,
    requires: ['right-tower'],
    label: { en: 'Right dome', es: 'Cúpula der.', de: 'Rechte Kuppel', ar: 'القبة اليمنى' },
    hint: {
      en: 'Crown the right tower',
      es: 'Corona la torre derecha',
      de: 'Kröne den rechten Turm',
      ar: 'توّج البرج الأيمن',
    },
    cause: {
      en: 'A dome needs its tower first — build the right tower',
      es: 'Una cúpula necesita su torre — construye la torre derecha',
    },
  },
  {
    id: 'center-dome',
    level: 4,
    order: 10,
    requires: ['center-tower'],
    label: { en: 'Grand dome', es: 'Cúpula grande', de: 'Große Kuppel', ar: 'القبة الكبرى' },
    hint: {
      en: 'The grand aqua dome on the center tower',
      es: 'La gran cúpula sobre la torre central',
      de: 'Die große Kuppel auf dem Mittelturm',
      ar: 'القبة الكبرى على البرج المركزي',
    },
    cause: {
      en: 'The grand dome needs the center tower first',
      es: 'La gran cúpula necesita la torre central primero',
    },
  },
  {
    id: 'spire',
    level: 4,
    order: 11,
    requires: ['center-dome'],
    label: { en: 'Spire & flag', es: 'Aguja y bandera', de: 'Spitze & Fahne', ar: 'البرج والراية' },
    hint: {
      en: 'The golden spire and flag on top',
      es: 'La aguja dorada y la bandera arriba',
      de: 'Die goldene Spitze und Fahne oben',
      ar: 'البرج الذهبي والراية في الأعلى',
    },
    cause: {
      en: 'The spire sits on the grand dome — place the dome first',
      es: 'La aguja va sobre la gran cúpula — coloca la cúpula primero',
    },
  },
  {
    id: 'friends',
    level: 5,
    order: 12,
    requires: ['door', 'spire', 'left-dome', 'right-dome'],
    label: { en: 'Ariel & friends', es: 'Ariel y amigos', de: 'Arielle & Freunde', ar: 'أريل وأصدقاؤها' },
    hint: {
      en: 'Bring Ariel and her friends home!',
      es: '¡Trae a Ariel y sus amigos a casa!',
      de: 'Bring Arielle und ihre Freunde nach Hause!',
      ar: 'أحضر أريل وأصدقاءها إلى المنزل!',
    },
    cause: {
      en: 'Finish the palace so there is a home to come back to',
      es: 'Termina el palacio para que haya un hogar al que volver',
    },
  },
] as const;

// ---------------------------------------------------------------------------
// LEVELS — five short chapters. Strictness relaxes/tightens per Dial 1.
// ---------------------------------------------------------------------------

export const PALACE_LEVELS: readonly PalaceLevel[] = [
  {
    level: 1,
    emoji: '🐚',
    title: { en: 'The Royal Clamshell', es: 'La Concha Real', de: 'Die königliche Muschel', ar: 'المحارة الملكية' },
    intro: {
      en: "Let's start Ariel's palace on the seabed",
      es: 'Empecemos el palacio de Ariel en el fondo del mar',
      de: 'Beginnen wir Arielles Palast am Meeresboden',
      ar: 'لنبدأ قصر أريل على قاع البحر',
    },
    praise: {
      en: 'You are becoming a careful builder — strong foundations first!',
      es: '¡Te estás volviendo un constructor cuidadoso — cimientos primero!',
      de: 'Du wirst ein sorgfältiger Baumeister — erst das Fundament!',
      ar: 'أنت تصبح بنّاءً دقيقًا — الأساس أولاً!',
    },
    strictness: 'gentle',
  },
  {
    level: 2,
    emoji: '🏛️',
    title: { en: 'Throne Room Towers', es: 'Torres del Trono', de: 'Thronsaal-Türme', ar: 'أبراج قاعة العرش' },
    intro: {
      en: 'Now raise the towers, one on each side',
      es: 'Ahora levanta las torres, una a cada lado',
      de: 'Errichte nun die Türme, auf jeder Seite einen',
      ar: 'الآن ارفع الأبراج، واحدًا على كل جانب',
    },
    praise: {
      en: 'Nice thinking — you built the walls before the towers',
      es: 'Buen razonamiento — construiste los muros antes que las torres',
      de: 'Gut gedacht — erst die Mauern, dann die Türme',
      ar: 'تفكير جيد — بنيت الجدران قبل الأبراج',
    },
    strictness: 'guided',
  },
  {
    level: 3,
    emoji: '🚪',
    title: { en: 'The Golden Gate', es: 'La Puerta Dorada', de: 'Das Goldene Tor', ar: 'البوابة الذهبية' },
    intro: {
      en: 'Add the grand door and pretty coral',
      es: 'Añade la gran puerta y bonito coral',
      de: 'Füge das große Tor und schöne Korallen hinzu',
      ar: 'أضف الباب الكبير والمرجان الجميل',
    },
    praise: {
      en: 'You are figuring out the order all by yourself',
      es: 'Estás descubriendo el orden tú solo',
      de: 'Du findest die Reihenfolge ganz allein heraus',
      ar: 'أنت تكتشف الترتيب بنفسك',
    },
    strictness: 'medium',
  },
  {
    level: 4,
    emoji: '👑',
    title: { en: 'Crowning Domes', es: 'Cúpulas de Corona', de: 'Krönende Kuppeln', ar: 'قباب التتويج' },
    intro: {
      en: 'Crown each tower — think what goes on what',
      es: 'Corona cada torre — piensa qué va sobre qué',
      de: 'Kröne jeden Turm — überlege, was worauf gehört',
      ar: 'توّج كل برج — فكّر ماذا يوضع على ماذا',
    },
    praise: {
      en: 'That took real planning — domes on towers, spire on top',
      es: 'Eso requirió planear — cúpulas en torres, aguja arriba',
      de: 'Das war echte Planung — Kuppeln auf Türme, Spitze oben',
      ar: 'هذا تطلّب تخطيطًا — القباب على الأبراج، البرج في الأعلى',
    },
    strictness: 'firm',
  },
  {
    level: 5,
    emoji: '🧜‍♀️',
    title: { en: 'Ariel Comes Home', es: 'Ariel Vuelve a Casa', de: 'Arielle kommt heim', ar: 'أريل تعود للمنزل' },
    intro: {
      en: 'The palace is ready — welcome everyone home!',
      es: '¡El palacio está listo — dales la bienvenida a todos!',
      de: 'Der Palast ist fertig — heiße alle willkommen!',
      ar: 'القصر جاهز — رحّب بالجميع!',
    },
    praise: {
      en: 'You built the whole palace, step by step. What a builder!',
      es: 'Construiste todo el palacio, paso a paso. ¡Qué constructor!',
      de: 'Du hast den ganzen Palast gebaut, Schritt für Schritt. Was für ein Baumeister!',
      ar: 'بنيت القصر كله، خطوة بخطوة. يا له من بنّاء!',
    },
    strictness: 'free',
  },
] as const;
