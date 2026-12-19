/**
 * @file index.tsx
 * @description Legacy `/ban-ip-address-settings` entrypoint routed seamlessly into
 * Administration -> Security -> IP Access Control.
 */

import { Navigate } from 'react-router';

export default function BanIpAddressSettingsPage() {
  return <Navigate to="/security/ip-access-control" replace />;
}
