import { AdminRole, AuthUserType } from '@/contexts/AuthCore';
import { useEffect } from 'react';
import { useAuth } from '@/contexts/useAuth';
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
  const { user, isLoading } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Don't redirect while auth is still resolving or when signed out (null user)
    if (isLoading || !user) return;

    // Only redirect true teacher/college admins
    const isTeacherAdmin = user.role === AdminRole.TeacherAdmin || user.userType === AuthUserType.TeacherAdmin;
    const isCollegeAdmin = user.role === AdminRole.CollegeAdmin || user.userType === AuthUserType.CollegeAdmin;

    if (isTeacherAdmin || isCollegeAdmin) {
      // Avoid redirect loops if already on teacher routes
      if (location.pathname.startsWith('/teacher')) return;
      navigate('/teacher', { replace: true });
    }
    // All other users (including 'parent', 'parentAdmin') can access the game
  }, [isLoading, user, location.pathname, navigate]);

  // While auth is resolving, render nothing. This guard should not block FTUE/privacy flows.
  if (isLoading) {
    return null;
  }

  return null;
}
