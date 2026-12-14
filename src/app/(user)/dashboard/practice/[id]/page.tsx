'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import {
    ArrowLeft,
    Sparkles,
    CheckCircle2,
    XCircle,
    Loader2,
    Trophy,
    Send,
    RefreshCw,
    BookOpen,
    Volume2,
} from 'lucide-react';
import { db } from '@/services/firebase/firebaseClient';
import { useAuthStore } from '@/store/useAuthStore';
import { services } from '@/services/serviceProvider';
import { DEFAULT_CURRICULUM } from '@/constants/curriculum';
import {
    aiTutorService,
    type PracticeTask,
    type PracticeEvaluation,
} from '@/services/ai/aiTutorService';
import type { LevelTopic, ProficiencyLevel } from '@/types/domain';

function buildFallbackTasks(topic: LevelTopic): PracticeTask[] {
    const firstExample = topic.examples?.[0];
    return [
        {
            id: 1,
            type: 'translate',
            promptUz: firstExample
                ? `Quyidagi gapni ingliz tiliga tarjima qiling: "${firstExample.uz}"`
                : `"${topic.title}" qoidasidan foydalanib ingliz tilida bitta gap tuzing.`,
            hint: topic.formula || topic.title,
        },
        {
            id: 2,
            type: 'choice',
            promptUz: `Qaysi formula "${topic.title}" mavzusiga tegishli?`,
            options: [
                topic.formula || 'Subject + Verb + Object',
                'Subject + had been + V-ing + yesterday',
                'Will + have + been + V1',
            ],
            hint: 'Darslikdagi formula qismiga qarang',
        },
    ];
}

export default function TopicLessonAndPracticePage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const { user } = useAuthStore();

    const [topic, setTopic] = useState<LevelTopic | null>(null);
    const [tasks, setTasks] = useState<PracticeTask[]>([]);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [results, setResults] = useState<Record<number, PracticeEvaluation>>({});
    const [checkingId, setCheckingId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [sessionLogged, setSessionLogged] = useState(false);

    const loadTopicAndTasks = useCallback(async (rawId: string) => {
        const topicId = decodeURIComponent(rawId);
        setLoading(true);
        setAnswers({});
        setResults({});
        setSessionLogged(false);

        try {
            let topicData: LevelTopic | null = null;

            // 1. Agar standart dastur ID si bo'lsa (seed__elementary__0)
            if (topicId.startsWith('seed__')) {
                const parts = topicId.split('__');
                const lvl = parts[1] as ProficiencyLevel;
                const idx = Number(parts[2]);
                const seedItem = DEFAULT_CURRICULUM[lvl]?.[idx];

                if (seedItem) {
                    topicData = {
                        id: topicId,
                        level: lvl,
                        title: seedItem.title,
                        formula: seedItem.formula,
                        explanationUz: seedItem.explanationUz,
                        examples: seedItem.examples,
                        isCustomAI: false,
                        createdBy: 'system',
                        createdAt: new Date().toISOString(),
                    };
                }
            } else {
                // 2. Aks holda Firestore bazasidan o'qish
                const snap = await getDoc(doc(db, 'levelTopics', topicId));
                if (snap.exists()) {
                    topicData = { id: snap.id, ...snap.data() } as LevelTopic;
                }
            }

            if (!topicData) {
                setTopic(null);
                return;
            }

            setTopic(topicData);

            // 3. AI orqali mashqlarni generatsiya qilish (xato bersa fallback mashqlar chiqadi)
            try {
                const generatedTasks = await aiTutorService.generatePracticeTasks(topicData);
                setTasks(generatedTasks.length > 0 ? generatedTasks : buildFallbackTasks(topicData));
            } catch (aiErr) {
                console.warn('AI mashq generatsiyasida xatolik, zaxira mashqlar yuklandi:', aiErr);
                setTasks(buildFallbackTasks(topicData));
            }
        } catch (err) {
            console.error('Darsni yuklashda xatolik:', err);
            setTopic(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (params?.id) {
            loadTopicAndTasks(params.id);
        }
    }, [params?.id, loadTopicAndTasks]);

    const speakEn = (text: string) => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text);
            u.lang = 'en-GB';
            u.rate = 0.92;
            window.speechSynthesis.speak(u);
        }
    };

    const handleCheckAnswer = async (task: PracticeTask) => {
        if (!topic || !user) return;
        const ans = (answers[task.id] || '').trim();
        if (!ans) return;

        setCheckingId(task.id);
        try {
            let evaluation: PracticeEvaluation;
            try {
                evaluation = await aiTutorService.evaluatePracticeAnswer(topic, task, ans);
            } catch {
                const isMatch =
                    task.type === 'choice'
                        ? ans === task.options?.[0]
                        : ans.length > 3;
                evaluation = {
                    isCorrect: isMatch,
                    score: isMatch ? 100 : 50,
                    correctAnswer: task.type === 'choice' ? task.options?.[0] || ans : topic.examples?.[0]?.en || ans,
                    feedbackUz: isMatch
                        ? 'To‘g‘ri! Qoidaga mos javob berdingiz.'
                        : 'Formula va misol gaplarga e’tibor berib qayta urinib ko‘ring.',
                };
            }

            const nextResults = { ...results, [task.id]: evaluation };
            setResults(nextResults);

            if (!sessionLogged && Object.keys(nextResults).length === tasks.length) {
                setSessionLogged(true);
                try {
                    await services.study.logModuleActivity(user.id, 'translation');
                } catch (logErr) {
                    console.warn('Activity log yozilmadi:', logErr);
                }
            }
        } finally {
            setCheckingId(null);
        }
    };

    if (loading) {
        return (
            <div className="skill-card" style={{ textAlign: 'center', padding: '52px' }}>
                <Loader2 size={28} color="#34d399" style={{ marginBottom: '10px' }} />
                <h3>Mavzu tushuntirishi va mashqlar yuklanmoqda...</h3>
            </div>
        );
    }

    if (!topic) {
        return (
            <div className="skill-card" style={{ textAlign: 'center', padding: '40px' }}>
                <h3>Mavzu topilmadi</h3>
                <button type="button" className="btn btn--secondary" onClick={() => router.push('/dashboard/levels')}>
                    <ArrowLeft size={16} /> Mavzular ro‘yxatiga qaytish
                </button>
            </div>
        );
    }

    const completedCount = Object.keys(results).length;
    const correctCount = Object.values(results).filter((r) => r.isCorrect).length;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* 1. MAVZUNING TO'LIQ TUSHUNTIRILISHI */}
            <div className="skill-card" style={{ border: '1px solid rgba(52, 211, 153, 0.35)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                    <button
                        type="button"
                        className="btn btn--secondary"
                        style={{ padding: '7px 13px' }}
                        onClick={() => router.push('/dashboard/levels')}
                    >
                        <ArrowLeft size={15} /> Barcha mavzular
                    </button>

                    <span className="badge--level" style={{ textTransform: 'uppercase' }}>
                        <BookOpen size={13} /> Daraja: {topic.level}
                    </span>
                </div>

                <h1 style={{ margin: '0 0 10px', fontSize: '1.55rem' }}>{topic.title}</h1>

                {topic.formula && (
                    <div
                        style={{
                            padding: '10px 14px',
                            borderRadius: '10px',
                            background: 'rgba(16, 24, 22, 0.92)',
                            border: '1px solid rgba(52, 211, 153, 0.25)',
                            color: '#6ee7b7',
                            fontFamily: 'monospace',
                            fontSize: '0.92rem',
                            marginBottom: '14px',
                        }}
                    >
                        <strong>Formula:</strong> {topic.formula}
                    </div>
                )}

                <p style={{ color: '#e2e8f0', lineHeight: 1.75, fontSize: '0.98rem', margin: '0 0 16px' }}>
                    {topic.explanationUz}
                </p>

                {topic.examples?.length > 0 && (
                    <div>
                        <strong style={{ display: 'block', marginBottom: '10px', color: '#a7f3d0', fontSize: '0.92rem' }}>
                            Misollar va talaffuz:
                        </strong>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '10px' }}>
                            {topic.examples.map((ex, i) => (
                                <div
                                    key={i}
                                    style={{
                                        background: 'rgba(11, 17, 15, 0.85)',
                                        border: '1px solid rgba(148, 163, 184, 0.16)',
                                        borderRadius: '12px',
                                        padding: '12px 14px',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: '10px',
                                    }}
                                >
                                    <div>
                                        <strong style={{ display: 'block', color: '#f8fafc', fontSize: '0.93rem' }}>
                                            {ex.en}
                                        </strong>
                                        <small className="muted-text">{ex.uz}</small>
                                    </div>
                                    <button
                                        type="button"
                                        className="icon-btn"
                                        onClick={() => speakEn(ex.en)}
                                        title="Tinglash"
                                    >
                                        <Volume2 size={16} color="#34d399" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* 2. AMALIY MASHQLAR SARLAVHASI */}
            <div className="skill-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h3 style={{ margin: '0 0 2px' }}>Amaliy Mashqlar ({tasks.length} ta topshiriq)</h3>
                    <small className="muted-text">Qoidani mustahkamlash uchun quyidagi mashqlarni bajaring</small>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="badge--level">
                        <Trophy size={14} /> Natija: {correctCount} / {tasks.length}
                    </span>
                    <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={() => loadTopicAndTasks(topic.id)}
                    >
                        <RefreshCw size={15} /> Yangi mashqlar
                    </button>
                </div>
            </div>

            {/* 3. TOPSHIRIQLAR RO'YXATI */}
            {tasks.map((task, idx) => {
                const res = results[task.id];
                return (
                    <div key={task.id} className="skill-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <span className="badge--level">
                                {idx + 1}-mashq • {task.type === 'translate' ? 'Tarjima' : 'Test'}
                            </span>
                            {task.hint && <small className="muted-text">💡 Ishora: {task.hint}</small>}
                        </div>

                        <p style={{ fontSize: '1.05rem', fontWeight: 600, margin: '6px 0 14px' }}>{task.promptUz}</p>

                        {task.type === 'choice' && task.options ? (
                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
                                {task.options.map((opt) => {
                                    const selected = answers[task.id] === opt;
                                    return (
                                        <button
                                            key={opt}
                                            type="button"
                                            className={`btn ${selected ? 'btn--primary' : 'btn--secondary'}`}
                                            onClick={() => setAnswers((p) => ({ ...p, [task.id]: opt }))}
                                        >
                                            {opt}
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <input
                                type="text"
                                value={answers[task.id] || ''}
                                onChange={(e) => setAnswers((p) => ({ ...p, [task.id]: e.target.value }))}
                                placeholder="Ingliz tilidagi javobingizni yozing..."
                                style={{
                                    width: '100%',
                                    padding: '12px 14px',
                                    borderRadius: '12px',
                                    background: 'rgba(11, 17, 15, 0.85)',
                                    border: '1px solid rgba(148, 163, 184, 0.25)',
                                    color: '#f8fafc',
                                    marginBottom: '12px',
                                }}
                            />
                        )}

                        <button
                            type="button"
                            className="btn btn--primary"
                            disabled={checkingId === task.id || !(answers[task.id] || '').trim()}
                            onClick={() => handleCheckAnswer(task)}
                        >
                            {checkingId === task.id ? (
                                <>
                                    <Loader2 size={15} /> AI tekshirmoqda...
                                </>
                            ) : (
                                <>
                                    <Send size={15} /> Javobni tekshirish
                                </>
                            )}
                        </button>

                        {res && (
                            <div
                                style={{
                                    marginTop: '14px',
                                    padding: '14px',
                                    borderRadius: '12px',
                                    background: res.isCorrect
                                        ? 'rgba(16, 185, 129, 0.14)'
                                        : 'rgba(244, 63, 94, 0.14)',
                                    border: `1px solid ${res.isCorrect ? '#10b981' : '#f43f5e'}`,
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                                    {res.isCorrect ? (
                                        <CheckCircle2 size={18} color="#34d399" />
                                    ) : (
                                        <XCircle size={18} color="#fda4af" />
                                    )}
                                    <strong>
                                        {res.isCorrect ? 'A’lo! To‘g‘ri javob' : 'Tuzatish kerak'} ({res.score}%)
                                    </strong>
                                </div>
                                <p style={{ margin: '4px 0', color: '#f8fafc' }}>
                                    <strong>To‘g‘ri variant:</strong> {res.correctAnswer}
                                </p>
                                <p className="muted-text" style={{ margin: 0, fontSize: '0.9rem' }}>
                                    {res.feedbackUz}
                                </p>
                            </div>
                        )}
                    </div>
                );
            })}

            {completedCount === tasks.length && tasks.length > 0 && (
                <div
                    className="skill-card"
                    style={{ textAlign: 'center', border: '1px solid rgba(16, 185, 129, 0.4)' }}
                >
                    <Sparkles size={26} color="#34d399" style={{ marginBottom: '8px' }} />
                    <h3>Tabriklaymiz! Dars va barcha mashqlar yakunlandi</h3>
                    <p className="muted-text" style={{ marginBottom: '14px' }}>
                        Natija: {correctCount} / {tasks.length} to‘g‘ri javob.
                    </p>
                    <button
                        type="button"
                        className="btn btn--primary"
                        onClick={() => router.push('/dashboard/levels')}
                    >
                        Keyingi mavzuga o‘tish
                    </button>
                </div>
            )}
        </div>
    );
}