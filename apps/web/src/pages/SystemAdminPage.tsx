/**
 * SystemAdminPage — Sprint 8
 * Route: /system-admin
 * Access: role='admin' only. MFA must be enrolled in Firebase.
 */
import React from 'react';
import SystemAdminPanel from '@/components/admin/SystemAdminPanel';

const SystemAdminPage: React.FC = () => <SystemAdminPanel />;

export default SystemAdminPage;

