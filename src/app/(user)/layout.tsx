'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Layers,
  Bot,
  Sparkles,
  BookOpen,
  Headphones,
  PenTool,
  Mic,
  MessageSquarePlus,
  ShieldCheck,
  LogOut,
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from 'lucide-react';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';
import { useAuthStore } from '@/store/useAuthStore';
import { services } from '@/services/serviceProvider';
import styles from './userLayout.module.scss';

const USER_NAV = [
  { href: '/dashboard', label: 'Bosh sahifa', subtitle: 'Umumiy ko‘rsatkichlar va o‘quv modullari', icon: LayoutDashboard },
  { href: '/dashboard/levels', label: 'Darajalar & Mavzular', subtitle: 'Grammatika darslari va amaliy mashqlar', icon: Layers },
  { href: '/dashboard/ai-chat', label: '24/7 AI Tutor', subtitle: 'Shaxsiy sun’iy intellekt o‘qituvchi bilan suhbat', icon: Bot },
  { href: '/dashboard/vocabulary', label: '3D Lug‘at', subtitle: 'Interaktiv kartochkalar va talaffuz', icon: Sparkles },
  { href: '/dashboard/reading', label: 'IELTS Reading', subtitle: 'Akademik matnlar va test tahlili', icon: BookOpen },
  { href: '/dashboard/listening', label: 'IELTS Listening', subtitle: 'Audio mashqlar va transcript', icon: Headphones },
  { href: '/dashboard/writing', label: 'IELTS Writing', subtitle: 'Insholarni Band mezonlari bo‘yicha tekshirish', icon: PenTool },
  { href: '/dashboard/speaking', label: 'IELTS Speaking', subtitle: 'Ovozli nutq simulyatori va baholash', icon: Mic },
  { href: '/dashboard/feedback', label: 'Takliflar', subtitle: 'G‘oya va mulohazalaringizni ulashing', icon: MessageSquarePlus },
];

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (user?.id) {
      services.study.recordUserPresence(user.id).catch(() => {});
    }
  }, [user?.id]);

  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';

  const currentNav =
    USER_NAV.find((item) =>
      item.href === '/dashboard'
        ? pathname === '/dashboard'
        : pathname?.startsWith(item.href)
    ) || USER_NAV[0];

  const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setMobileOpen((prev) => !prev);
    } else {
      setCollapsed((prev) => !prev);
    }
  };

  return (
    <RoleGuard allowedRoles={['user', 'admin', 'superadmin']}>
      <div className={styles.wrapper}>
        {mobileOpen && (
          <div className={styles.backdrop} onClick={() => setMobileOpen(false)} />
        )}

        {/* SIDEBAR */}
        <aside
          className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''} ${
            mobileOpen ? styles.mobileOpen : ''
          }`}
        >
          <div>
            <div className={styles.brand}>
              <Link href="/" className={styles.brandTitle}>
                <span className={styles.brandIcon}>
                  <GraduationCap size={19} />
                </span>
                <span className={styles.brandText}>IELTS Master AI</span>
              </Link>

              <button
                type="button"
                className={styles.closeMobileBtn}
                onClick={() => setMobileOpen(false)}
                aria-label="Yopish"
              >
                <X size={17} />
              </button>
            </div>

            <nav className={styles.nav}>
              {USER_NAV.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === '/dashboard'
                    ? pathname === '/dashboard'
                    : pathname?.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`${styles.navLink} ${isActive ? styles.active : ''}`}
                  >
                    <Icon size={18} />
                    <span className={styles.navLabel}>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className={styles.footer}>
            {user && (
              <div className={styles.userBadge}>
                <div className={styles.userAvatar}>
                  {(user.fullName || user.email || 'U').charAt(0).toUpperCase()}
                </div>
                <div className={styles.userDetails}>
                  <strong>{user.fullName}</strong>
                  <small>Daraja: {user.currentLevel}</small>
                </div>
              </div>
            )}

            {isAdmin && (
              <Link
                href="/admin"
                className="btn btn--primary"
                style={{ justifyContent: 'center', padding: '10px' }}
                title="Admin Panel"
              >
                <ShieldCheck size={16} />
                <span className={styles.btnLabel}>Admin Panel</span>
              </Link>
            )}

            <button
              type="button"
              className="btn btn--secondary"
              onClick={logout}
              style={{ justifyContent: 'center', padding: '10px' }}
              title="Chiqish"
            >
              <LogOut size={16} />
              <span className={styles.btnLabel}>Chiqish</span>
            </button>
          </div>
        </aside>

        {/* ASOSIY KONTENT VA ZAMONAVIY TOPBAR */}
        <div className={styles.mainArea}>
          <header className={styles.topbar}>
            <div className={styles.topbarLeft}>
              <button
                type="button"
                className={styles.menuToggleBtn}
                onClick={handleToggleSidebar}
                aria-label="Menyuni ochish yoki yig‘ish"
                title={collapsed ? 'Menyuni kengaytirish' : 'Menyuni yig‘ish'}
              >
                {collapsed ? (
                  <PanelLeftOpen size={19} />
                ) : (
                  <>
                    <PanelLeftClose size={19} className="desktop-only-icon" />
                  </>
                )}
              </button>

              <div className={styles.pageTitleGroup}>
                <strong>{currentNav.label}</strong>
                <small>{currentNav.subtitle}</small>
              </div>
            </div>

            <div className={styles.topbarRight}>
              {user && (
                <span className={styles.levelPill}>
                  🎓 {user.currentLevel}
                </span>
              )}
              <ThemeSwitcher />
              <NotificationBell />
            </div>
          </header>

          <main className={styles.content}>{children}</main>
        </div>
      </div>
    </RoleGuard>
  );
}
