/**
 * ModeSwitch — role toggle for users with both Teacher and Parent roles.
 *
 * Rules from 03_auth_session_architecture.md:
 *   - Switching to Teacher mode → immediate, no PIN required
 *   - Switching to Parent mode → fires PinGate first
 *   - Active view context persisted in safeStorage under key 'pequemente_active_view_context'
 *   - Parent add-on upsell shown ONLY when in parent mode
 *   - Renders null for users with only one role
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { GraduationCap, Heart } from 'lucide-react';
import { useAuth } from '@/contexts/useAuth';
import { AuthRole } from '@/contexts/AuthCore';
import { AUTH_ROUTES } from '@/constants/authRoutes';
import { PinGate } from './PinGate';
import { resolveDashboardViewContext, setDashboardViewContext } from '@/services/auth/activeViewContext';

/**
 * ModeSwitch — role toggle rendered in nav for Teacher+Parent dual-role users.
 * Teacher mode: immediate switch (no PIN).
 * Parent mode: PinGate fires first.
 */
export function ModeSwitch() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showPinGate, setShowPinGate] = useState(false);

  const roles = user?.roles ?? [];
  const rolesAsStrings = roles as string[];
  const hasTeacherRole = rolesAsStrings.includes(AuthRole.Teacher)
    || rolesAsStrings.includes(AuthRole.TeacherAdmin);
  const hasParentRole = rolesAsStrings.includes(AuthRole.Parent)
    || rolesAsStrings.includes(AuthRole.ParentAdmin);
  // Only dual-role users (both a teacher AND a parent role) get the switcher.
  // A parent-only account must not see a Teacher view, and vice versa.
  const isDualRole = hasTeacherRole && hasParentRole;
  if (!isDualRole) return null;

  const teacherMode = resolveDashboardViewContext(user?.activeRole) === 'teacher-dashboard';

  return (
    <>
      <ModeSwitchButtons
        isTeacherMode={teacherMode}
        onTeacher={() => { setDashboardViewContext('teacher-dashboard'); navigate(AUTH_ROUTES.TEACHER); }}
        onParent={() => setShowPinGate(true)}
      />
      <PinGate
        isOpen={showPinGate}
        reason="parent_dashboard"
        onSuccess={() => { setShowPinGate(false); setDashboardViewContext('parent-dashboard'); navigate(AUTH_ROUTES.PARENT); }}
        onCancel={() => setShowPinGate(false)}
      />
    </>
  );
}

interface ModeSwitchButtonsProps {
  isTeacherMode: boolean;
  onTeacher: () => void;
  onParent: () => void;
}

function ModeSwitchButtons({ isTeacherMode, onTeacher, onParent }: ModeSwitchButtonsProps) {
  return (
    <div role="group" aria-label="Role mode switcher"
      className="flex items-center rounded-full border border-border bg-muted p-1 gap-1">
      <Button type="button" size="sm" variant={isTeacherMode ? 'default' : 'ghost'}
        className="rounded-full h-7 px-3 text-xs" onClick={onTeacher} aria-pressed={isTeacherMode}>
        <GraduationCap className="w-3.5 h-3.5 mr-1" />Teacher
      </Button>
      <Button type="button" size="sm" variant={!isTeacherMode ? 'default' : 'ghost'}
        className="rounded-full h-7 px-3 text-xs" onClick={onParent} aria-pressed={!isTeacherMode}>
        <Heart className="w-3.5 h-3.5 mr-1" />Parent
      </Button>
    </div>
  );
}
