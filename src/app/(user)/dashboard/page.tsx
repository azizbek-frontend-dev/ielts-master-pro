'use client';

import React from 'react';
import Link from 'next/link';
import {
    Layers,
    Bot,
    Sparkles,
    BookOpen,
    Headphones,
    PenTool,
    Mic,
    MessageSquarePlus,
    Flame,
    Trophy,
    Target,
    ShieldCheck,
    LogOut,
    ArrowUpRight,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import type { ProficiencyLevel } from '@/types/domain';

const LEVELS: { id: ProficiencyLevel; label: string }[] = [
    { id: 'elementary', label: 'Elementary (A2)' },
    { id: 'pre-intermediate', label: 'Pre-Intermediate (B1)' },
    { id: 'intermediate', label: 'Intermediate (B1+)' },
    { id: 'upper-intermediate', label: 'Upper-Intermediate (B2)' },
    { id: 'advanced', label: 'Advanced (C1)' },
];

const STUDY_MODULES = [
    {
        href: '/dashboard/levels',
        title: 'Darajalar & AI Mavzular',
        desc: 'Grammatika qoidalari, AI mavzu generatori va tarjima mashqlari',
        icon: Layers,
        color: '#34d399',
        tag: 'Asosiy',
    },
    {
        href: '/dashboard/ai-chat',
        title: '24/7 AI Suhbat Tutori',
        desc: 'Shaxsiy AI o‘qituvchi bilan jonli muloqot va xatolar tahlili',
        icon: Bot,
        color: '#22d3ee',
        tag: 'AI Tutor',
    },
    {
        href: '/dashboard/vocabulary',
        title: '3D Lug‘at & Flashcards',
        desc: '3D aylanuvchi kartochkalar va Britaniya talaffuzida so‘z yodlash',
        icon: Sparkles,
        color: '#a78bfa',
        tag: '3D',
    },
    {
        href: '/dashboard/reading',
        title: 'IELTS Reading',
        desc: 'Akademik matnlar, test savollari va o‘zbekcha batafsil izohlar',
        icon: BookOpen,
        color: '#34d399',
        tag: 'IELTS',
    },
    {
        href: '/dashboard/listening',
        title: 'IELTS Listening',
        desc: 'UK English audio dialoglar, savollar va to‘liq transcript',
        icon: Headphones,
        color: '#f59e0b',
        tag: 'Audio',
    },
    {
        href: '/dashboard/writing',
        title: 'IELTS Writing Examiner',
        desc: 'Task 1 & Task 2 insholarini 4 mezon bo‘yicha Band baholash',
        icon: PenTool,
        color: '#f472b6',
        tag: 'Band 8+',
    },
    {
        href: '/dashboard/speaking',
        title: 'IELTS Speaking Simulyator',
        desc: 'Mikrofon orqali ovozli javob berish va jonli AI baholash',
        icon: Mic,
        color: '#60a5fa',
        tag: 'Voice',
    },
    {
        href: '/dashboard/feedback',
        title: 'Takliflar & Ovoz Berish',
        desc: 'Platformaga yangi g‘oyalar yuboring va ovoz bering',
        icon: MessageSquarePlus,
        color: '#fbbf24',
        tag: 'Jamoa',
    },
];

export default function UserDashboardPage() {
    const { user, logout, changeLevel } = useAuthStore();

    if (!user) return null;

    const isAdmin = user.role === 'admin' || user.role === 'superadmin';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* YUQORI PROFIL VA BOSHQARUV PANELI */}
            <div
                className="skill-card"
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '16px',
                    border: '1px solid rgba(52, 211, 153, 0.28)',
                }}
            >
                <div>
                    <span className="badge--level" style={{ marginBottom: '8px' }}>
                        {isAdmin ? `🛡️ ${user.role.toUpperCase()}` : '🎓 Talaba Kabineti'} • {user.email}
                    </span>
                    <h1 style={{ margin: '4px 0 6px', fontSize: '1.65rem' }}>
                        Salom, {user.fullName}!
                    </h1>
                    <p className="muted-text" style={{ margin: 0 }}>
                        Bugungi maqsad: 1 ta mavzu mashqi va 1 ta IELTS ko‘nikmasini bajaring.
                    </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <select
                        value={user.currentLevel}
                        onChange={(e) => changeLevel(e.target.value as ProficiencyLevel)}
                        style={{
                            padding: '10px 14px',
                            borderRadius: '12px',
                            background: 'rgba(11, 17, 15, 0.9)',
                            border: '1px solid rgba(52, 211, 153, 0.35)',
                            color: '#f8fafc',
                            fontWeight: 600,
                        }}
                    >
                        {LEVELS.map((lvl) => (
                            <option key={lvl.id} value={lvl.id}>
                                Daraja: {lvl.label}
                            </option>
                        ))}
                    </select>

                    {isAdmin && (
                        <Link href="/admin" className="btn btn--primary">
                            <ShieldCheck size={16} /> Admin Panel
                        </Link>
                    )}

                    <button type="button" className="btn btn--secondary" onClick={logout}>
                        <LogOut size={16} /> Chiqish
                    </button>
                </div>
            </div>

            {/* STATISTIKA KARTALARI */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px' }}>
                <div className="skill-card" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.14)' }}>
                        <Flame size={24} color="#f59e0b" />
                    </div>
                    <div>
                        <small className="muted-text">Kunlik Streak</small>
                        <h3 style={{ margin: '2px 0 0', fontSize: '1.4rem' }}>{user.stats?.streakDays || 1} kun</h3>
                    </div>
                </div>

                <div className="skill-card" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(52, 211, 153, 0.14)' }}>
                        <Target size={24} color="#34d399" />
                    </div>
                    <div>
                        <small className="muted-text">Taxminiy IELTS Band</small>
                        <h3 style={{ margin: '2px 0 0', fontSize: '1.4rem' }}>
                            Band {(user.stats?.estimatedBand || 4.5).toFixed(1)}
                        </h3>
                    </div>
                </div>

                <div className="skill-card" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.14)' }}>
                        <Trophy size={24} color="#34d399" />
                    </div>
                    <div>
                        <small className="muted-text">Bajarilgan Mashqlar</small>
                        <h3 style={{ margin: '2px 0 0', fontSize: '1.4rem' }}>{user.stats?.totalCompleted || 0} ta</h3>
                    </div>
                </div>
            </div>

            {/* BARCHA O'QUV MODULLARI GRID */}
            <div>
                <h3 style={{ margin: '0 0 14px', fontSize: '1.2rem' }}>O‘quv Modullari va AI Trenerlar</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(265px, 1fr))', gap: '16px' }}>
                    {STUDY_MODULES.map((mod) => {
                        const Icon = mod.icon;
                        return (
                            <Link
                                key={mod.href}
                                href={mod.href}
                                className="skill-card"
                                style={{
                                    textDecoration: 'none',
                                    color: 'inherit',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between',
                                    gap: '14px',
                                }}
                            >
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                        <div
                                            style={{
                                                width: '42px',
                                                height: '42px',
                                                borderRadius: '12px',
                                                background: `${mod.color}18`,
                                                border: `1px solid ${mod.color}40`,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <Icon size={21} color={mod.color} />
                                        </div>
                                        <span className="badge--level">{mod.tag}</span>
                                    </div>

                                    <h4 style={{ margin: '0 0 6px', fontSize: '1.08rem', color: '#f8fafc' }}>
                                        {mod.title}
                                    </h4>
                                    <p className="muted-text" style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.5 }}>
                                        {mod.desc}
                                    </p>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: mod.color, fontSize: '0.86rem', fontWeight: 600 }}>
                                    <span>Boshlash</span>
                                    <ArrowUpRight size={15} />
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}