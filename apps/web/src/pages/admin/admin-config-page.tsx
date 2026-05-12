import AdminConfig from '../../admin/config';
import { useAuth } from '../../auth/auth-context';

export function AdminConfigPage() {
  const { accessToken } = useAuth();
  return <AdminConfig accessToken={accessToken} />;
}
