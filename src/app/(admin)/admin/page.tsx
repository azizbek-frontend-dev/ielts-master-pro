'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
    Users,
    Activity,
    Calendar,
    Sparkles,
    TrendingUp,
    PieChart,
    ArrowUpRight,
    X,
    CheckCircle2,
    BookOpen,
} from 'lucide-react';
import { services } from '@/services/serviceProvider';
import type { EnrichedAdminStats } from '@/services/firebase/firebaseStudyAndAdminAdapter';
import type { LearningModule } from '@/types/domain';

type CardFilterKey = 'totalUsers' | 'dau' | 'mau' | 'topics' | null;

const MODULE_META: { key: LearningModule; label: string; color: string }[] = [
    { key: 'ai-chat', label: 'AI Suhbat Tutori', color: '#34d399' },
    { key: 'translation', label: 'AI Tarjima & Grammatika', color: '#818cf8' },
    { key: 'vocabulary', label: 'Lug‘at & 3D Flashcards', color: '#a78bfa' },
    { key: 'reading', label: 'IELTS Reading', color: '#34d399' },
    { key: 'listening', label: 'IELTS Listening', color: '#f59e0b' },
    { key: 'writing', label: 'IELTS Writing', color: '#f472b6' },
    { key: 'speaking', label: 'IELTS Speaking', color: '#60a5fa' },
];

export default function AdminAnalyticsPage() {
    const [selectedCard, setSelectedCard] = useState<CardFilterKey>(null);
    const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

    const { data: stats, isLoading } = useQuery<EnrichedAdminStats>({
        queryKey: ['admin-dashboard-stats'],
        queryFn: () => services.admin.getDashboardStats() as Promise<EnrichedAdminStats>,
        refetchInterval: 30000,
    });

    if (isLoading || !stats) {
        return (
            <div className="skill-card" style={{ padding: '44px', textAlign: 'center' }}>
                Real-time statistika va diagrammalar yuklanmoqda...
            </div>
        );
    }

    const trend = stats.dailyTrend || [];
    const maxTrendVal = Math.max(...trend.map((d) => d.activeUsers), 2);

    // SVG Smooth Area Chart koordinatalari
    const chartW = 540;
    const chartH = 190;
    const padX = 28;
    const padY = 26;
    const usableW = chartW - padX * 2;
    const usableH = chartH - padY * 2;

    const points = trend.map((d, i) => {
        const x = padX + (trend.length > 1 ? (i / (trend.length - 1)) * usableW : usableW / 2);
        const y = padY + usableH - (d.activeUsers / maxTrendVal) * usableH;
        return { x, y, ...d };
    });

    const linePath = points
        .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
        .join(' ');

    const areaPath =
        points.length > 0
            ? `${linePath} L ${points[points.length - 1].x} ${chartH - padY} L ${points[0].x} ${chartH - padY} Z`
            : '';

    // Modullar Donut va Reyting hisob-kitobi
    const totalSessions = Object.values(stats.moduleUsage).reduce((acc, v) => acc + v, 0);
    const moduleStats = MODULE_META.map((m) => {
        const count = stats.moduleUsage[m.key] || 0;
        const pct = totalSessions > 0 ? Math.round((count / totalSessions) * 100) : 0;
        return { ...m, count, pct };
    }).sort((a, b) => b.count - a.count);

    // Donut Ring SVG segmentlari
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    let cumulativeOffset = 0;

    const toggleCard = (key: CardFilterKey) => {
        setSelectedCard((prev) => (prev === key ? null : key));
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* HEADER */}
            <div className="skill-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h2 style={{ margin: '0 0 4px' }}>Platforma Analitikasi (Real-Time)</h2>
                    <p className="muted-text" style={{ margin: 0 }}>
                        Istalgan statistika kartasini bosing — batafsil foydalanuvchilar yoki mavzular ro‘yxati ochiladi
                    </p>
                </div>
                <span className="badge--level" style={{ color: '#34d399', borderColor: 'rgba(52, 211, 153, 0.35)' }}>
                    ● Jonli sinxronizatsiya
                </span>
            </div>

            {/* 4 TA INTERAKTIV KPI KARTA */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                {/* 1. JAMI FOYDALANUVCHILAR */}
                <button
                    type="button"
                    onClick={() => toggleCard('totalUsers')}
                    className="skill-card"
                    style={{
                        textAlign: 'left',
                        cursor: 'pointer',
                        border: selectedCard === 'totalUsers' ? '1px solid #34d399' : '1px solid rgba(148, 163, 184, 0.16)',
                        boxShadow: selectedCard === 'totalUsers' ? '0 0 0 3px rgba(52, 211, 153, 0.15)' : undefined,
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span className="muted-text" style={{ fontSize: '0.88rem' }}>Jami Foydalanuvchilar</span>
                        <Users size={19} color="#34d399" />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <strong style={{ fontSize: '2rem', color: '#f8fafc' }}>{stats.totalUsers}</strong>
                        <small style={{ color: '#34d399', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            Ro‘yxat <ArrowUpRight size={13} />
                        </small>
                    </div>
                </button>

                {/* 2. BUGUNGI FAOLLAR (DAU) */}
                <button
                    type="button"
                    onClick={() => toggleCard('dau')}
                    className="skill-card"
                    style={{
                        textAlign: 'left',
                        cursor: 'pointer',
                        border: selectedCard === 'dau' ? '1px solid #34d399' : '1px solid rgba(148, 163, 184, 0.16)',
                        boxShadow: selectedCard === 'dau' ? '0 0 0 3px rgba(52, 211, 153, 0.15)' : undefined,
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span className="muted-text" style={{ fontSize: '0.88rem' }}>Bugungi Faollar (DAU)</span>
                        <Activity size={19} color="#34d399" />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <strong style={{ fontSize: '2rem', color: '#34d399' }}>{stats.dauToday}</strong>
                        <small style={{ color: '#34d399', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            Kimlar kirdi? <ArrowUpRight size={13} />
                        </small>
                    </div>
                </button>

                {/* 3. OYLIK FAOLLAR (MAU) */}
                <button
                    type="button"
                    onClick={() => toggleCard('mau')}
                    className="skill-card"
                    style={{
                        textAlign: 'left',
                        cursor: 'pointer',
                        border: selectedCard === 'mau' ? '1px solid #fbbf24' : '1px solid rgba(148, 163, 184, 0.16)',
                        boxShadow: selectedCard === 'mau' ? '0 0 0 3px rgba(251, 191, 36, 0.15)' : undefined,
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span className="muted-text" style={{ fontSize: '0.88rem' }}>Oylik Faollar (MAU)</span>
                        <Calendar size={19} color="#fbbf24" />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <strong style={{ fontSize: '2rem', color: '#fbbf24' }}>{stats.mauThisMonth}</strong>
                        <small style={{ color: '#fbbf24', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            Batafsil <ArrowUpRight size={13} />
                        </small>
                    </div>
                </button>

                {/* 4. JAMI MAVZULAR */}
                <button
                    type="button"
                    onClick={() => toggleCard('topics')}
                    className="skill-card"
                    style={{
                        textAlign: 'left',
                        cursor: 'pointer',
                        border: selectedCard === 'topics' ? '1px solid #a78bfa' : '1px solid rgba(148, 163, 184, 0.16)',
                        boxShadow: selectedCard === 'topics' ? '0 0 0 3px rgba(167, 139, 250, 0.15)' : undefined,
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span className="muted-text" style={{ fontSize: '0.88rem' }}>Jami Mavzular</span>
                        <Sparkles size={19} color="#a78bfa" />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <strong style={{ fontSize: '2rem', color: '#a78bfa' }}>{stats.totalCustomTopics}</strong>
                        <small style={{ color: '#a78bfa', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            {stats.officialTopicsCount} rasmiy • {stats.aiTopicsCount} AI
                        </small>
                    </div>
                </button>
            </div>

            {/* TANLANGAN KARTA BO'YICHA BATAFSIL OCHILUVCHI PANEL */}
            {selectedCard && (
                <div
                    className="skill-card"
                    style={{
                        border: '1px solid rgba(52, 211, 153, 0.45)',
                        background: 'rgba(11, 18, 36, 0.96)',
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {selectedCard === 'totalUsers' && `Barcha ro‘yxatdan o‘tgan foydalanuvchilar (${stats.allUsersList.length})`}
                            {selectedCard === 'dau' && `Bugun faol bo‘lgan foydalanuvchilar (${stats.dauUsersList.length})`}
                            {selectedCard === 'mau' && `Shu oyda faol bo‘lgan foydalanuvchilar (${stats.mauUsersList.length})`}
                            {selectedCard === 'topics' && `Platformadagi barcha mavzular (${stats.allTopicsList.length})`}
                        </h3>

                        <div style={{ display: 'flex', gap: '8px' }}>
                            {selectedCard === 'topics' ? (
                                <Link href="/admin/content" className="btn btn--primary" style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
                                    Mavzularni boshqarish
                                </Link>
                            ) : (
                                <Link href="/admin/users" className="btn btn--primary" style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
                                    Userlar bo‘limiga o‘tish
                                </Link>
                            )}
                            <button type="button" className="icon-btn" onClick={() => setSelectedCard(null)}>
                                <X size={17} />
                            </button>
                        </div>
                    </div>

                    {selectedCard === 'topics' ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '10px', maxHeight: '290px', overflowY: 'auto' }}>
                            {stats.allTopicsList.map((t) => (
                                <div
                                    key={t.id}
                                    style={{
                                        padding: '10px 12px',
                                        borderRadius: '10px',
                                        background: 'rgba(11, 17, 15, 0.85)',
                                        border: '1px solid rgba(148, 163, 184, 0.14)',
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                        <span className="badge--level" style={{ fontSize: '0.72rem' }}>{t.level}</span>
                                        <small style={{ color: t.isCustomAI ? '#a78bfa' : '#34d399' }}>
                                            {t.isCustomAI ? '✨ AI' : '📚 Rasmiy'}
                                        </small>
                                    </div>
                                    <strong style={{ fontSize: '0.9rem', display: 'block' }}>{t.title}</strong>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
                            {(selectedCard === 'totalUsers'
                                ? stats.allUsersList
                                : selectedCard === 'dau'
                                    ? stats.dauUsersList
                                    : stats.mauUsersList
                            ).map((u) => (
                                <div
                                    key={u.id}
                                    style={{
                                        padding: '12px 14px',
                                        borderRadius: '12px',
                                        background: 'rgba(11, 17, 15, 0.85)',
                                        border: '1px solid rgba(148, 163, 184, 0.16)',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                    }}
                                >
                                    <div>
                                        <strong style={{ display: 'block', fontSize: '0.94rem' }}>{u.fullName}</strong>
                                        <small className="muted-text">{u.email}</small>
                                        <div style={{ marginTop: '4px' }}>
                                            <span className="badge--level" style={{ fontSize: '0.72rem' }}>
                                                {u.currentLevel} • {u.role}
                                            </span>
                                        </div>
                                    </div>
                                    <CheckCircle2 size={18} color="#34d399" />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ZAMONAVIY DIAGRAMMALAR QATORI */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
                {/* 1. INTERAKTIV AREA / LINE TREND DIAGRAMMASI */}
                <div className="skill-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <div>
                            <h3 style={{ margin: '0 0 3px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <TrendingUp size={19} color="#34d399" /> Kunlik Faollik Dinamikasi (7 kun)
                            </h3>
                            <small className="muted-text">Nuqtalar ustiga olib boring — kunlik faol talabalar soni ko‘rinadi</small>
                        </div>
                        {hoveredIdx !== null && points[hoveredIdx] && (
                            <span className="badge--level">
                                {points[hoveredIdx].dateKey.slice(5)}: {points[hoveredIdx].activeUsers} faol user
                            </span>
                        )}
                    </div>

                    <div style={{ width: '100%', overflowX: 'auto' }}>
                        <svg viewBox={`0 0 ${chartW} ${chartH + 26}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
                            <defs>
                                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#34d399" stopOpacity="0.45" />
                                    <stop offset="100%" stopColor="#34d399" stopOpacity="0.0" />
                                </linearGradient>
                                <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                                    <stop offset="0%" stopColor="#6366f1" />
                                    <stop offset="50%" stopColor="#34d399" />
                                    <stop offset="100%" stopColor="#34d399" />
                                </linearGradient>
                            </defs>

                            {/* Gorizontal grid chiziqlar */}
                            {[0, 0.5, 1].map((ratio, idx) => {
                                const gy = padY + usableH * ratio;
                                return (
                                    <line
                                        key={idx}
                                        x1={padX}
                                        y1={gy}
                                        x2={chartW - padX}
                                        y2={gy}
                                        stroke="rgba(148, 163, 184, 0.12)"
                                        strokeDasharray="4 4"
                                    />
                                );
                            })}

                            {/* Gradient Area */}
                            {areaPath && <path d={areaPath} fill="url(#areaGrad)" />}

                            {/* Asosiy Trend Chizig'i */}
                            {linePath && (
                                <path
                                    d={linePath}
                                    fill="none"
                                    stroke="url(#lineGrad)"
                                    strokeWidth="3.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            )}

                            {/* Interaktiv Nuqtalar va Sana Yozuvlari */}
                            {points.map((pt, idx) => {
                                const isHovered = hoveredIdx === idx;
                                return (
                                    <g
                                        key={pt.dateKey}
                                        style={{ cursor: 'pointer' }}
                                        onMouseEnter={() => setHoveredIdx(idx)}
                                        onMouseLeave={() => setHoveredIdx(null)}
                                    >
                                        <circle
                                            cx={pt.x}
                                            cy={pt.y}
                                            r={isHovered ? 8 : 5}
                                            fill={isHovered ? '#34d399' : '#0f172a'}
                                            stroke="#34d399"
                                            strokeWidth="3"
                                        />
                                        <text
                                            x={pt.x}
                                            y={pt.y - 12}
                                            textAnchor="middle"
                                            fill={isHovered ? '#34d399' : '#e2e8f0'}
                                            fontSize="12"
                                            fontWeight="700"
                                        >
                                            {pt.activeUsers}
                                        </text>
                                        <text
                                            x={pt.x}
                                            y={chartH + 14}
                                            textAnchor="middle"
                                            fill="#94a3b8"
                                            fontSize="11"
                                        >
                                            {pt.dateKey.slice(5)}
                                        </text>
                                    </g>
                                );
                            })}
                        </svg>
                    </div>
                </div>

                {/* 2. DONUT CHART VA MODULLAR REYTINGI */}
                <div className="skill-card">
                    <h3 style={{ margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <PieChart size={19} color="#a78bfa" /> Modullar Bo‘yicha Faollik Taqsimoti
                    </h3>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                        {/* SVG DONUT RING */}
                        <div style={{ position: 'relative', width: '140px', height: '140px', flexShrink: 0 }}>
                            <svg viewBox="0 0 140 140" style={{ width: '140px', height: '140px', transform: 'rotate(-90deg)' }}>
                                <circle
                                    cx="70"
                                    cy="70"
                                    r={radius}
                                    fill="transparent"
                                    stroke="rgba(148, 163, 184, 0.14)"
                                    strokeWidth="14"
                                />
                                {totalSessions > 0 &&
                                    moduleStats.map((m) => {
                                        if (m.count === 0) return null;
                                        const dashLength = (m.count / totalSessions) * circumference;
                                        const dashOffset = -cumulativeOffset;
                                        cumulativeOffset += dashLength;
                                        return (
                                            <circle
                                                key={m.key}
                                                cx="70"
                                                cy="70"
                                                r={radius}
                                                fill="transparent"
                                                stroke={m.color}
                                                strokeWidth="14"
                                                strokeDasharray={`${dashLength} ${circumference}`}
                                                strokeDashoffset={dashOffset}
                                                strokeLinecap="round"
                                            />
                                        );
                                    })}
                            </svg>
                            <div
                                style={{
                                    position: 'absolute',
                                    inset: 0,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <strong style={{ fontSize: '1.35rem', color: '#f8fafc' }}>{totalSessions}</strong>
                                <small className="muted-text" style={{ fontSize: '0.72rem' }}>sessiya</small>
                            </div>
                        </div>

                        {/* MODULLAR PROGRESS BARS */}
                        <div style={{ flex: 1, minWidth: '210px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {moduleStats.map((m) => (
                                <div key={m.key}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '4px' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                                            <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: m.color }} />
                                            {m.label}
                                        </span>
                                        <strong style={{ color: m.color }}>
                                            {m.count} ta ({m.pct}%)
                                        </strong>
                                    </div>
                                    <div
                                        style={{
                                            height: '7px',
                                            borderRadius: '999px',
                                            background: 'rgba(16, 24, 22, 0.9)',
                                            overflow: 'hidden',
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: `${Math.max(m.pct, m.count > 0 ? 6 : 0)}%`,
                                                height: '100%',
                                                background: m.color,
                                                borderRadius: '999px',
                                                transition: 'width 0.4s ease',
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}