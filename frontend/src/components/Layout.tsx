import { useRouter } from 'next/router';
import { ReactNode } from 'react';
import { clearAuth, getUser, isAdmin } from '@/lib/auth';
import styles from './Layout.module.css';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const router = useRouter();
  const user = getUser();
  const admin = isAdmin();

  const handleLogout = () => {
    clearAuth();
    router.push('/login');
  };

  const navigateTo = (path: string) => {
    router.push(path);
  };

  return (
    <div className={styles.container}>
      <nav className={styles.navbar}>
        <div className={styles.navContent}>
          <h1 className={styles.logo}>Vessel Issue Reporting</h1>
          <div className={styles.navLinks}>
            {user && (
              <>
                <button onClick={() => navigateTo('/vessels')} className={styles.navButton}>
                  Vessels
                </button>
                {admin ? (
                  <>
                    <button onClick={() => navigateTo('/admin/vessels')} className={styles.navButton}>
                      Manage Vessels
                    </button>
                    <button onClick={() => navigateTo('/admin/issues')} className={styles.navButton}>
                      All Issues
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => navigateTo('/issues/report')} className={styles.navButton}>
                      Report Issue
                    </button>
                    <button onClick={() => navigateTo('/issues/my')} className={styles.navButton}>
                      My Issues
                    </button>
                  </>
                )}
                <span className={styles.userInfo}>{user.email}</span>
                <button onClick={handleLogout} className={styles.logoutButton}>
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
