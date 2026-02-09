import { AuthContext } from '@/contexts/AuthContext';
import { useContext, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * TeacherEntryGuard (formerly TeacherEntryGuard)
 *
 * Auto-redirects ONLY teacher and college admin users to their dashboards.
 *
 * IMPORTANT: Parents are NOT auto-redirected. They can access both:
 * - `/` (game shell) - to play games with their kids
 * - `/parent` (dashboard) - via the "Parent" button
 *
 * This guard only applies to:
 * - `teacherAdmin` role → redirects to `/teacher`
 * - `collegeAdmin` role → redirects to `/teacher`
 */
export default function TeacherEntryGuard() {
  const authCtx = useContext(AuthContext);
  const user = authCtx?.user ?? { role: 'anonymous', userType: 'player' };
  const isLoading = authCtx?.isLoading ?? false;

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Don't redirect while auth is still resolving
    if (isLoading) return;

    // Only redirect true teacher/college admins
    const isTeacherAdmin = user.role === 'teacherAdmin' || user.userType === 'teacher-admin';
    const isCollegeAdmin = user.role === 'collegeAdmin' || user.userType === 'college-admin';

    if (isTeacherAdmin || isCollegeAdmin) {
      // Avoid redirect loops if already on teacher routes
      if (location.pathname.startsWith('/teacher')) return;
      navigate('/teacher', { replace: true });
    }
    // All other users (including 'parent', 'parentAdmin') can access the game
  }, [isLoading, user.role, user.userType, location.pathname, navigate]);

  // While auth is resolving, render nothing. This guard should not block FTUE/privacy flows.
  if (isLoading) {
    return null;
  }

  return null;
}
