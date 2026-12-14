'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
    BookOpen,
    CheckCircle2,
    XCircle,
    RefreshCw,
    Loader2,
    Award,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { services } from '@/services/serviceProvider';
import { aiTutorService, type ReadingPassageData } from '@/services/ai/aiTutorService';

const THEMES = [
    'Artificial Intelligence & Future Work',
    'Climate Change & Renewable Energy',
    'Space Exploration & Mars',
    'Psychology of Habit Formation',
];

export default function IeltsReadingPage() {
    const { user } = useAuthStore();
    const [theme, setTheme] = useState(THEMES[0]);
    const [data, setData] = useState<ReadingPassageData | null>(null);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(true);

    const loadPassage = useCallback(async () => {
        setLoading(true);
        setAnswers({});
        setSubmitted(false);
        try {
            const passage = await aiTutorService.generateReadingExercise(
                user?.currentLevel || 'intermediate',
                theme
            );
            setData(passage);
        } finally {
            setLoading(false);
        }
    }, [user?.currentLevel, theme]);

    useEffect(() => {
        loadPassage();
    }, [loadPassage]);

    const handleSubmit = async () => {
        if (!data || !user || submitted) return;
        setSubmitted(true);
        await services.study.logModuleActivity(user.id, 'reading');
    };

    const correctCount = data
        ? data.questions.filter((q) => answers[q.id] === q.correctIndex).length
        : 0;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="skill-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h2 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <BookOpen size={21} color="#34d399" /> IELTS Academic Reading
                    </h2>
                    <p className="muted-text" style={{ margin: 0 }}>
                        Matnni diqqat bilan o‘qing va savollarga javob bering
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <select
                        value={theme}
                        onChange={(e) => setTheme(e.target.value)}
                        style={{
                            padding: '9px 12px',
                            borderRadius: '10px',
                            background: 'rgba(11, 17, 15, 0.9)',
                            border: '1px solid rgba(148, 163, 184, 0.25)',
                            color: '#f8fafc',
                        }}
                    >
                        {THEMES.map((t) => (
                            <option key={t} value={t}>
                                {t}
                            </option>
                        ))}
                    </select>
                    <button type="button" className="btn btn--secondary" onClick={loadPassage} disabled={loading}>
                        <RefreshCw size={15} /> Yangi matn
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="skill-card" style={{ textAlign: 'center', padding: '50px' }}>
                    <Loader2 size={28} color="#34d399" style={{ marginBottom: '10px' }} />
                    <h3>AI akademik IELTS Reading matni va savollarini tuzmoqda...</h3>
                </div>
            ) : data ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', alignItems: 'start' }}>
                    {/* CHAP TOMON: MATN */}
                    <div className="skill-card" style={{ lineHeight: 1.75 }}>
                        <span className="badge--level" style={{ marginBottom: '10px' }}>
                            Reading Passage • {data.levelLabel}
                        </span>
                        <h3 style={{ fontSize: '1.3rem', margin: '6px 0 14px' }}>{data.title}</h3>
                        {data.paragraphs.map((p, idx) => (
                            <p key={idx} style={{ color: '#e2e8f0', marginBottom: '14px', fontSize: '0.96rem' }}>
                                {p}
                            </p>
                        ))}
                    </div>

                    {/* O'NG TOMON: SAVOLLAR */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {submitted && (
                            <div className="skill-card" style={{ border: '1px solid #10b981', textAlign: 'center' }}>
                                <Award size={26} color="#34d399" style={{ marginBottom: '6px' }} />
                                <h3 style={{ margin: '0 0 4px' }}>
                                    Natija: {correctCount} / {data.questions.length} to‘g‘ri
                                </h3>
                                <small className="muted-text">Reading mashqi statistikangizga qo‘shildi!</small>
                            </div>
                        )}

                        {data.questions.map((q, idx) => (
                            <div key={q.id} className="skill-card">
                                <strong style={{ display: 'block', marginBottom: '10px', fontSize: '0.96rem' }}>
                                    {idx + 1}. {q.question}
                                </strong>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {q.options.map((opt, optIdx) => {
                                        const isSelected = answers[q.id] === optIdx;
                                        const isRight = q.correctIndex === optIdx;
                                        let borderColor = 'rgba(148, 163, 184, 0.2)';
                                        let bg = 'rgba(11, 17, 15, 0.75)';

                                        if (submitted) {
                                            if (isRight) {
                                                borderColor = '#10b981';
                                                bg = 'rgba(16, 185, 129, 0.16)';
                                            } else if (isSelected) {
                                                borderColor = '#f43f5e';
                                                bg = 'rgba(244, 63, 94, 0.16)';
                                            }
                                        } else if (isSelected) {
                                            borderColor = '#34d399';
                                            bg = 'rgba(52, 211, 153, 0.16)';
                                        }

                                        return (
                                            <button
                                                key={optIdx}
                                                type="button"
                                                disabled={submitted}
                                                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                                                style={{
                                                    textAlign: 'left',
                                                    padding: '10px 14px',
                                                    borderRadius: '10px',
                                                    background: bg,
                                                    border: `1px solid ${borderColor}`,
                                                    color: '#f8fafc',
                                                    cursor: submitted ? 'default' : 'pointer',
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                }}
                                            >
                                                <span>{opt}</span>
                                                {submitted && isRight && <CheckCircle2 size={16} color="#34d399" />}
                                                {submitted && isSelected && !isRight && <XCircle size={16} color="#fda4af" />}
                                            </button>
                                        );
                                    })}
                                </div>

                                {submitted && (
                                    <p className="muted-text" style={{ margin: '10px 0 0', fontSize: '0.84rem' }}>
                                        💡 {q.explanationUz}
                                    </p>
                                )}
                            </div>
                        ))}

                        {!submitted && (
                            <button
                                type="button"
                                className="btn btn--primary"
                                disabled={Object.keys(answers).length < data.questions.length}
                                onClick={handleSubmit}
                            >
                                Javoblarni Tekshirish
                            </button>
                        )}
                    </div>
                </div>
            ) : null}
        </div>
    );
}