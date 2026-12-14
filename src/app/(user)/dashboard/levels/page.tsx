'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Sparkles,
    BookOpen,
    Play,
    Trash2,
    Loader2,
    CheckCircle2,
    Layers,
    GraduationCap,
    ArrowRight,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { services } from '@/services/serviceProvider';
import { aiTutorService } from '@/services/ai/aiTutorService';
import { DEFAULT_CURRICULUM } from '@/constants/curriculum';
import type { LevelTopic, ProficiencyLevel } from '@/types/domain';

const LEVEL_TABS: { id: ProficiencyLevel; label: string; badge: string; desc: string }[] = [
    { id: 'elementary', label: 'Elementary', badge: 'A2', desc: 'Asosiy zamonlar, artikllar va kundalik gap tuzish qoidalari' },
    { id: 'pre-intermediate', label: 'Pre-Intermediate', badge: 'B1', desc: 'Present Perfect, modal fe’llar va kelasi zamon shakllari' },
    { id: 'intermediate', label: 'Intermediate', badge: 'B1+', desc: 'Majhul nisbat (Passive), shart ergash gaplar va bog‘lovchilar' },
    { id: 'upper-intermediate', label: 'Upper-Intermediate', badge: 'B2', desc: 'Murakkab shart gaplar, taxmin modallari va akademik uslub' },
    { id: 'advanced', label: 'Advanced', badge: 'C1', desc: 'IELTS Band 8.0+ uchun inversiya, cleft sentences va akademik tuzilmalar' },
];

export default function LevelsAndTopicsPage() {
    const router = useRouter();
    const { user, changeLevel } = useAuthStore();
    const [selectedLevel, setSelectedLevel] = useState<ProficiencyLevel>(
        user?.currentLevel || 'elementary'
    );
    const [dbTopics, setDbTopics] = useState<LevelTopic[]>([]);
    const [loading, setLoading] = useState(true);
    const [customPrompt, setCustomPrompt] = useState('');
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (user?.currentLevel) {
            setSelectedLevel(user.currentLevel);
        }
    }, [user?.currentLevel]);

    const loadTopics = useCallback(async () => {
        setLoading(true);
        try {
            const list = await services.study.getTopicsByLevel(selectedLevel, user?.id);
            setDbTopics(list);
        } catch (err) {
            console.warn('Firestore mavzulari yuklanmadi, standart dastur ko‘rsatiladi:', err);
            setDbTopics([]);
        } finally {
            setLoading(false);
        }
    }, [selectedLevel, user?.id]);

    useEffect(() => {
        loadTopics();
    }, [loadTopics]);

    const handleLevelSwitch = async (lvl: ProficiencyLevel) => {
        setSelectedLevel(lvl);
        setError('');
        if (user && user.currentLevel !== lvl) {
            try {
                await changeLevel(lvl);
            } catch {
                // Profil yangilanmasa ham tab almashsin
            }
        }
    };

    const officialDbTopics = dbTopics.filter((t) => !t.isCustomAI);
    const customDbTopics = dbTopics.filter((t) => t.isCustomAI);

    const handleGenerateCustomTopic = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!customPrompt.trim() || !user) return;
        setGenerating(true);
        setError('');
        try {
            const draft = await aiTutorService.generateCustomTopic(
                customPrompt.trim(),
                selectedLevel,
                user.id
            );
            const saved = await services.study.saveCustomTopic(draft);
            setCustomPrompt('');
            router.push(`/dashboard/practice/${saved.id}`);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Mavzu yaratishda xatolik yuz berdi');
        } finally {
            setGenerating(false);
        }
    };

    const handleDeleteCustom = async (topicId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        await services.study.deleteTopic(topicId);
        setDbTopics((prev) => prev.filter((t) => t.id !== topicId));
    };

    const currentTabInfo = LEVEL_TABS.find((t) => t.id === selectedLevel) || LEVEL_TABS[0];
    const fallbackDefaults = DEFAULT_CURRICULUM[selectedLevel] || [];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* 1. DARAJA TANLASH PANELI */}
            <div className="skill-card">
                <div style={{ marginBottom: '14px' }}>
                    <h2 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Layers size={21} color="#34d399" /> Daraja Bo‘yicha O‘quv Dasturi
                    </h2>
                    <p className="muted-text" style={{ margin: 0 }}>
                        Darajangizni tanlang — o‘sha darajaga mos mavzular ro‘yxati ochiladi. Mavzuni bossangiz, to‘liq qoida va mashqlar boshlanadi.
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                    {LEVEL_TABS.map((tab) => {
                        const active = selectedLevel === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => handleLevelSwitch(tab.id)}
                                className={`btn ${active ? 'btn--primary' : 'btn--secondary'}`}
                                style={{ padding: '9px 15px' }}
                            >
                                <span>{tab.label}</span>
                                <small style={{ opacity: 0.85 }}>({tab.badge})</small>
                                {active && <CheckCircle2 size={14} />}
                            </button>
                        );
                    })}
                </div>

                <div
                    style={{
                        padding: '11px 14px',
                        borderRadius: '10px',
                        background: 'rgba(52, 211, 153, 0.08)',
                        border: '1px solid rgba(52, 211, 153, 0.22)',
                        fontSize: '0.88rem',
                        color: '#a7f3d0',
                    }}
                >
                    <strong>{currentTabInfo.label} ({currentTabInfo.badge}):</strong> {currentTabInfo.desc}
                </div>
            </div>

            {error && (
                <div className="skill-card" style={{ border: '1px solid #f43f5e', color: '#fda4af', padding: '14px' }}>
                    ⚠️ {error}
                </div>
            )}

            {/* 2. MAVZULAR RO'YXATI */}
            <div>
                <h3 style={{ margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <GraduationCap size={20} color="#34d399" /> {currentTabInfo.label} Mavzular Ro‘yxati
                </h3>

                {loading ? (
                    <div className="skill-card">Mavzular yuklanmoqda...</div>
                ) : officialDbTopics.length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
                        {officialDbTopics.map((topic, idx) => (
                            <div
                                key={topic.id}
                                onClick={() => router.push(`/dashboard/practice/${topic.id}`)}
                                className="skill-card"
                                style={{
                                    cursor: 'pointer',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between',
                                    gap: '12px',
                                    border: '1px solid rgba(52, 211, 153, 0.32)',
                                }}
                            >
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                        <span className="badge--level">
                                            {idx + 1}-dars • {currentTabInfo.badge}
                                        </span>
                                        <small style={{ color: '#34d399', fontWeight: 600 }}>📚 Rasmiy dars</small>
                                    </div>

                                    <h4 style={{ margin: '0 0 6px', fontSize: '1.06rem', color: '#f8fafc' }}>
                                        {topic.title}
                                    </h4>
                                    <p className="muted-text" style={{ margin: '0 0 10px', fontSize: '0.86rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                        {topic.explanationUz}
                                    </p>
                                    {topic.formula && (
                                        <code
                                            style={{
                                                display: 'block',
                                                fontSize: '0.78rem',
                                                color: '#6ee7b7',
                                                background: 'rgba(11, 17, 15, 0.85)',
                                                padding: '6px 10px',
                                                borderRadius: '8px',
                                            }}
                                        >
                                            {topic.formula}
                                        </code>
                                    )}
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px' }}>
                                    <span style={{ color: '#34d399', fontWeight: 600, fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                        <BookOpen size={15} /> Darsni ochish va mashq qilish
                                    </span>
                                    <ArrowRight size={16} color="#34d399" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
                        {fallbackDefaults.map((item, idx) => (
                            <div
                                key={item.title}
                                onClick={() => router.push(`/dashboard/practice/seed__${selectedLevel}__${idx}`)}
                                className="skill-card"
                                style={{
                                    cursor: 'pointer',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between',
                                    gap: '12px',
                                }}
                            >
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                        <span className="badge--level">
                                            {idx + 1}-dars • {currentTabInfo.badge}
                                        </span>
                                    </div>

                                    <h4 style={{ margin: '0 0 6px', fontSize: '1.06rem', color: '#f8fafc' }}>
                                        {item.title}
                                    </h4>
                                    <p className="muted-text" style={{ margin: '0 0 10px', fontSize: '0.86rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                        {item.explanationUz}
                                    </p>
                                    <code
                                        style={{
                                            display: 'block',
                                            fontSize: '0.78rem',
                                            color: '#6ee7b7',
                                            background: 'rgba(11, 17, 15, 0.85)',
                                            padding: '6px 10px',
                                            borderRadius: '8px',
                                        }}
                                    >
                                        {item.formula}
                                    </code>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px' }}>
                                    <span style={{ color: '#34d399', fontWeight: 600, fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                        <BookOpen size={15} /> Darsni ochish va mashq qilish
                                    </span>
                                    <ArrowRight size={16} color="#34d399" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* 3. IXTIYORIY SHAXSIY MAVZU YARATISH */}
            <div className="skill-card" style={{ border: '1px solid rgba(52, 211, 153, 0.3)' }}>
                <h3 style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles size={18} color="#34d399" /> Ro‘yxatda yo‘q mavzuni AI bilan o‘rganish
                </h3>
                <p className="muted-text" style={{ margin: '0 0 12px', fontSize: '0.86rem' }}>
                    Istalgan grammatika yoki so‘z mavzusini yozing — AI <strong>{currentTabInfo.label}</strong> darajasida tushuntirib, mashqlar beradi.
                </p>

                <form onSubmit={handleGenerateCustomTopic} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <input
                        type="text"
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        placeholder="Masalan: Phrasal verbs with GET, Prepositions of time..."
                        disabled={generating}
                        style={{
                            flex: '1 1 260px',
                            padding: '11px 14px',
                            borderRadius: '12px',
                            background: 'rgba(11, 17, 15, 0.85)',
                            border: '1px solid rgba(148, 163, 184, 0.25)',
                            color: '#f8fafc',
                        }}
                    />
                    <button
                        type="submit"
                        className="btn btn--primary"
                        disabled={generating || !customPrompt.trim()}
                    >
                        {generating ? (
                            <>
                                <Loader2 size={16} /> Tayyorlanmoqda...
                            </>
                        ) : (
                            <>
                                <Sparkles size={16} /> Darsni Boshlash
                            </>
                        )}
                    </button>
                </form>
            </div>

            {/* 4. SHAXSIY AI MAVZULARIM */}
            {customDbTopics.length > 0 && (
                <div>
                    <h3 style={{ margin: '0 0 12px' }}>Shaxsiy AI Darslarim ({customDbTopics.length})</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {customDbTopics.map((topic) => (
                            <div
                                key={topic.id}
                                onClick={() => router.push(`/dashboard/practice/${topic.id}`)}
                                className="skill-card"
                                style={{
                                    cursor: 'pointer',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '12px',
                                    padding: '14px 18px',
                                }}
                            >
                                <div>
                                    <strong style={{ display: 'block', fontSize: '1rem' }}>{topic.title}</strong>
                                    <small className="muted-text">{topic.formula}</small>
                                </div>

                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <span className="btn btn--primary" style={{ padding: '7px 14px' }}>
                                        <Play size={14} /> Mashq qilish
                                    </span>
                                    <button
                                        type="button"
                                        className="btn btn--secondary"
                                        onClick={(e) => handleDeleteCustom(topic.id, e)}
                                        title="O‘chirish"
                                    >
                                        <Trash2 size={14} color="#fda4af" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}