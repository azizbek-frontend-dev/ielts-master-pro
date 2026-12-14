'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    BookOpenCheck,
    MessageSquarePlus,
    LogOut,
    ShieldAlert,
    ArrowUpRight,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

const ADMIN_NAV_ITEMS = [
    { href: '/admin', label: 'Statistika & Analitika', icon: LayoutDashboard },
    { href: '/admin/users', label: 'Userlar & Adminlar', icon: Users },
    { href: '/admin/content', label: 'Darajalar & Mavzular', icon: BookOpenCheck },
    { href: '/admin/feedback', label: 'Takliflar & Shikoyatlar', icon: MessageSquarePlus },
];

export function AdminSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuthStore();

    const handleLogout = async () => {
        await logout();
        router.replace('/login');
    };

    return (
        <aside className="admin-sidebar">
            <div className="admin-sidebar__brand">
                <div className="brand-logo" style={{ background: 'linear-gradient(135deg, #7c3aed, #059669)' }}>
                    <ShieldAlert size={20} color="#fff" />
                </div>
                <div className="brand-text">
                    <h1>IELTS Master Admin</h1>
                    <span>Boshqaruv Markazi</span>
                </div>
            </div>

            <nav className="admin-sidebar__topics" style={{ gap: '6px' }}>
                <div className="section-label" style={{ padding: '4px 6px', fontSize: '0.72rem', color: '#94a3b8' }}>
                    BOSHQARUV BO‘LIMLARI
                </div>

                {ADMIN_NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`topic-item ${isActive ? 'active' : ''}`}
                            style={{ textDecoration: 'none' }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Icon size={17} color={isActive ? '#34d399' : '#94a3b8'} />
                                <strong style={{ fontSize: '0.88rem' }}>{item.label}</strong>
                            </div>
                        </Link>
                    );
                })}

                <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid rgba(148,163,184,0.12)' }}>
                    <Link
                        href="/dashboard"
                        className="topic-item"
                        style={{ textDecoration: 'none', justifyContent: 'space-between' }}
                    >
                        <span style={{ fontSize: '0.84rem', color: '#34d399', fontWeight: 600 }}>
                            O‘quvchi rejimiga o‘tish
                        </span>
                        <ArrowUpRight size={15} color="#34d399" />
                    </Link>
                </div>
            </nav>

            <div className="admin-sidebar__footer">
                <div className="user-card">
                    <div className="user-avatar-fallback">
                        {(user?.fullName || 'A')[0].toUpperCase()}
                    </div>
                    <div className="user-meta">
                        <strong>{user?.fullName || 'Admin'}</strong>
                        <small style={{ color: '#a78bfa' }}>{user?.role?.toUpperCase()}</small>
                    </div>
                    <button type="button" className="icon-btn" title="Chiqish" onClick={handleLogout}>
                        <LogOut size={16} />
                    </button>
                </div>
            </div>
        </aside>
    );
}