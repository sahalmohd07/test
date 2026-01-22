import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { isAuthenticated, isAdmin, isCrew, UserRole } from '@/lib/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }

    if (allowedRoles) {
      const userIsAdmin = isAdmin();
      const userIsCrew = isCrew();
      
      if (allowedRoles.includes(UserRole.FLEET_ADMIN) && !userIsAdmin) {
        router.push('/vessels');
        return;
      }
      
      if (allowedRoles.includes(UserRole.CREW_MEMBER) && !userIsCrew) {
        router.push('/admin/vessels');
        return;
      }
    }
  }, [router, allowedRoles]);

  if (!isAuthenticated()) {
    return null;
  }

  if (allowedRoles) {
    const userIsAdmin = isAdmin();
    const userIsCrew = isCrew();
    
    if (allowedRoles.includes(UserRole.FLEET_ADMIN) && !userIsAdmin) {
      return null;
    }
    
    if (allowedRoles.includes(UserRole.CREW_MEMBER) && !userIsCrew) {
      return null;
    }
  }

  return <>{children}</>;
}
