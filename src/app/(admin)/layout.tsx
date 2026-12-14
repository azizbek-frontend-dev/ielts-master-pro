'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  MessageSquare,
  Bell,
  ShieldCheck,
  ExternalLink,
  LogOut,
} from 'lucide-react';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';
import { useAuthStore } from '@/store/useAuthStore';
import styles from './adminLayout.module.scss';

const ADMIN_NAV = [
  { href: '/admin', label: 'Statistika & Analitika', subtitle: 'Platformaning jonli ko‘rsatkichlari va faollik', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Userlar & Adminlar', subtitle: 'Foydalanuvchilar rollari va ruxsatlarini boshqarish', icon: Users },
  { href: '/admin/content', label: 'Darajalar & Mavzular', subtitle: 'Rasmiy o‘quv dasturi va darslarni tahrirlash', icon: BookOpen },
  { href: '/admin/feedback', label: 'Takliflar & Shikoyatlar', subtitle: 'O‘quvchilar murojaatlari va ovozlar', icon: MessageSquare },
  { href: '/admin/notifications', label: 'Bildirishnomalar', subtitle: 'Barcha userlarga yoki bitta userga xabar yuborish', icon: Bell },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const currentNav =
    ADMIN_NAV.find((item) =>
      item.href === '/admin'
        ? pathname === '/admin'
        : pathname?.startsWith(item.href)
    ) || ADMIN_NAV[0];

  return (
    <RoleGuard allowedRoles={['admin', 'superadmin']}>
      <div className={styles.wrapper}>
        <aside className={styles.sidebar}>
          <div>
            <div className={styles.brand}>
              <div className={styles.brandIcon}>
                <ShieldCheck size={20} />
              </div>
              <div>
                <strong>IELTS Master Admin</strong>
                <small>Boshqaruv Markazi</small>
              </div>
            </div>

            <div className={styles.sectionLabel}>BOSHQARUV BO‘LIMLARI</div>

            <nav className={styles.nav}>
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === '/admin'
                    ? pathname === '/admin'
                    : pathname?.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`${styles.navLink} ${isActive ? styles.active : ''}`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <Link href="/dashboard" className={styles.switchBtn}>
              <span>O‘quvchi rejimiga o‘tish</span>
              <ExternalLink size={15} />
            </Link>
          </div>

          {user && (
            <div className={styles.profileBox}>
              <div className={styles.avatar}>
                {(user.fullName || user.email || 'A').charAt(0).toUpperCase()}
              </div>
              <div className={styles.profileInfo}>
                <strong>{user.fullName}</strong>
                <small>{user.role.toUpperCase()}</small>
              </div>
              <button
                type="button"
                onClick={logout}
                className="icon-btn"
                title="Chiqish"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </aside>

        <div className={styles.mainArea}>
          <header className={styles.topbar}>
            <div className={styles.topbarTitle}>
              <strong>{currentNav.label}</strong>
              <small>{currentNav.subtitle}</small>
            </div>

            <div className={styles.topbarActions}>
              {user && (
                <span className={styles.roleBadge}>
                  🛡️ {user.role.toUpperCase()}
                </span>
              )}
              <ThemeSwitcher />
            </div>
          </header>

          <main className={styles.main}>{children}</main>
        </div>
      </div>
    </RoleGuard>
  );
}
