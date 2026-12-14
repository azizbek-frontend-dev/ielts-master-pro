'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import type { UserRole } from '@/types/domain';

interface RoleGuardProps {
    allowedRoles: UserRole[];
    children: React.ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
    const router = useRouter();
    const { user, isLoading } = useAuthStore();

    useEffect(() => {
        if (isLoading) return;

        if (!user) {
            router.replace('/login');
            return;
        }

        if (!allowedRoles.includes(user.role)) {
            if (user.role === 'admin' || user.role === 'superadmin') {
                router.replace('/admin');
            } else {
                router.replace('/dashboard');
            }
        }
    }, [user, isLoading, allowedRoles, router]);

    if (isLoading || !user || !allowedRoles.includes(user.role)) {
        return (
            <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#94a3b8' }}>
                Yuklanmoqda...
            </div>
        );
    }

    return <>{children}</>;
}