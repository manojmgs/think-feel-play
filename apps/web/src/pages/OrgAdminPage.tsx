/**
 * OrgAdminPage — Sprint 7
 * Route: /org-admin
 * Access: OrgAdmin only (enforced via AuthContext role check on the route).
 */
import React from 'react';
import OrgAdminDashboard from '@/components/admin/OrgAdminDashboard';

const OrgAdminPage: React.FC = () => <OrgAdminDashboard />;

export default OrgAdminPage;

