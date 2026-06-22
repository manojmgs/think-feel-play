import React from 'react';
import { Navigate } from 'react-router-dom';
import { AUTH_ROUTES, resolvePostLoginRoute } from '@/constants/authRoutes';
import { AuthRole, type UserProfile } from '@/contexts/AuthCore';
import { useAuth } from '@/contexts/useAuth';

type RouteUser = Pick<UserProfile, 'role' | 'roles'>;
type RouteRole = UserProfile['role'];

interface RequireRoleRouteProps {
  allowedRoles: readonly string[];
  children: React.ReactElement;
}

function normalizeUserRoles(user: RouteUser | null | undefined): string[] {
  return Array.from(
    new Set(
      [user?.role, ...(user?.roles ?? [])].filter((role): role is RouteRole => Boolean(role)),
    ),
  );
}

export function hasAnyRequiredRole(
  user: RouteUser | null | undefined,
  allowedRoles: readonly string[],
): boolean {
  const userRoles = normalizeUserRoles(user);
  return allowedRoles.some((role) => userRoles.includes(role));
}

export function resolveProtectedRouteFallback(user: RouteUser | null | undefined): string {
  const userRoles = normalizeUserRoles(user);

  if (userRoles.length === 0 || userRoles.includes(AuthRole.Anonymous)) {
    return AUTH_ROUTES.LOGIN;
  }

  if (userRoles.includes(AuthRole.Admin)) {
    return AUTH_ROUTES.ADMIN;
  }

  if (userRoles.includes(AuthRole.CollegeAdmin)) {
    return AUTH_ROUTES.ORG;
  }

  if (userRoles.includes(AuthRole.TeacherAdmin)) {
    return AUTH_ROUTES.SCHOOL;
  }

  return resolvePostLoginRoute(userRoles, true);
}

export function RequireRoleRoute({ allowedRoles, children }: RequireRoleRouteProps): React.ReactElement | null {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (hasAnyRequiredRole(user, allowedRoles)) {
    return children;
  }

  return <Navigate to={resolveProtectedRouteFallback(user)} replace />;
}

export default RequireRoleRoute;