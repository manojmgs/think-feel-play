/**
 * SystemAdminPage — Route: /system-admin
 * Access: role='systemAdmin' only. MFA is required (enforced server-side).
 * 8-hour hard session timeout enforced via useSystemAdminSessionGuard.
 */
import React from 'react';
import SystemAdminPanel from '@/components/admin/SystemAdminPanel';
import { useSystemAdminSessionGuard } from '@/hooks/useSystemAdminSessionGuard';

function SystemAdminPage(): React.ReactElement {
  useSystemAdminSessionGuard();
  return <SystemAdminPanel />;
}

export default SystemAdminPage;
