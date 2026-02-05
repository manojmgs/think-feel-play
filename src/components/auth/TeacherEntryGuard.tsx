import { AuthContext } from '@/contexts/AuthContext';
import { useContext, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * TeacherEntryGuard
 *
 * UX intent (UX Design Spec v2): teachers/admin dashboards should not go through the kid game shell.
 *
 * Current Auth model (AuthContext.tsx):
 * - `user.role`: 'teacherAdmin' | 'parentAdmin' | 'collegeAdmin' | ...
 * - `user.userType`: 'teacher-admin' | 'parent-admin' | 'college-admin' | ...
 */
export default function TeacherEntryGuard() {
  // Some unit tests render this guard without an AuthProvider. Treat that as anonymous.
  const authCtx = useContext(AuthContext);
  const user = authCtx?.user ?? { role: 'anonymous', userType: 'player' };
  const isLoading = authCtx?.isLoading ?? false;

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Don't redirect while auth is still resolving.
    if (isLoading) return;

    // Determine admin type and target route
    const isTeacher = user.role === 'teacherAdmin' || user.userType === 'teacher-admin';
    const isParent = user.role === 'parentAdmin' || user.userType === 'parent-admin';
    const isCollege = user.role === 'collegeAdmin' || user.userType === 'college-admin';

    // Route mapping for admin types
    if (isTeacher) {
      // Avoid redirect loops if already on teacher routes
      if (location.pathname.startsWith('/teacher')) return;
      navigate('/teacher', { replace: true });
    } else if (isParent) {
      // Avoid redirect loops if already on parent routes
      if (location.pathname.startsWith('/parent')) return;
      navigate('/parent', { replace: true });
    } else if (isCollege) {
      // College admin - for now redirect to teacher dashboard (future: separate college dashboard)
      if (location.pathname.startsWith('/teacher')) return;
      navigate('/teacher', { replace: true });
    }
    // If none of the admin roles, don't redirect - let them use the game
  }, [isLoading, user.role, user.userType, location.pathname, navigate]);

  return null;
}
