import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/AdminShell';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login?redirect=/admin/dashboard&adminRequired=1');
  }
  if (user.role !== 'admin') {
    redirect('/unauthorized');
  }

  return <AdminShell adminUser={user}>{children}</AdminShell>;
}
