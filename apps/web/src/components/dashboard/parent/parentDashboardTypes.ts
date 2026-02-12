import type { AgeBand } from '@/config/skillsConfig';
import type {
  ChildData,
  SkillProgress,
  ThinkingPattern,
  RecentSession,
  GameProgress,
} from '@/components/dashboard/widgets/ParentDashboardWidgets';
import type { PillarProgress } from '@/services/dashboard/SkillMappingService';

export interface ParentDashboardProps {
  childName?: string;
  childAvatar?: string;
  childId?: string;
}

export interface ParentDashboardState {
  loading: boolean;

  allChildren: ChildData[];
  selectedChildId: string | number | null;

  eqProgress: number;
  logicProgress: number;
  pillarProgress: Record<string, PillarProgress>;

  eqSubSkills: SkillProgress[];
  logicSubSkills: SkillProgress[];
  thinkingPatterns: ThinkingPattern[];

  recentSessions: RecentSession[];
  conversationStarters: string[];
  gameProgress: GameProgress[];

  showEditChild: boolean;
  showPrivacySettings: boolean;
  showChildSettings: boolean;
  showPinSetup: boolean;
  showResetConfirm: boolean;
  confirmOpen: boolean;
}

export interface ParentDashboardDerived {
  selectedChild: ChildData | null;
  childName: string;
  childAvatar: string;
  childAge: number;
  childAgeBand: AgeBand;
}
