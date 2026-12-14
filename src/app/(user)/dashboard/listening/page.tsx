'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
    Headphones,
    Play,
    Square,
    FileText,
    CheckCircle2,
    XCircle,
    RefreshCw,
    Loader2,
    Award,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { services } from '@/services/serviceProvider';
import { aiTutorService, type ListeningExerciseData } from '@/services/ai/aiTutorService';

const SCENARIOS = [
    'University Library & Student Card Registration',
    'Booking a Hotel Room in London',
    'Guided Museum Tour Information',
    'Academic Lecture on Marine Biology',
];

export default function IeltsListeningPage() {
    const { user } = useAuthStore();
    const [scenario, setScenario] = useState(SCENARIOS[0]);
    const [data, setData] = useState<ListeningExerciseData | null>(null);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [submitted, setSubmitted] = useState(false);
    const [showTranscript, setShowTranscript] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [loading, setLoading] = useState(true);

    const stopAudio = () => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        setIsPlaying(false);
    };

    const loadExercise = useCallback(async () => {
        stopAudio();
        setLoading(true);
        setAnswers({});
        setSubmitted(false);
        setShowTranscript(false);
        try {
            const ex = await aiTutorService.generateListeningExercise(
                user?.currentLevel || 'intermediate',
                scenario
            );
            setData(ex);
        } finally {
            setLoading(false);
        }
    }, [user?.currentLevel, scenario]);

    useEffect(() => {
        loadExercise();
        return () => stopAudio();
    }, [loadExercise]);

    const playAudio = () => {
        if (!data?.transcript) return;
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(data.transcript);
            u.lang = 'en-GB';
            u.rate = 0.9;
            u.onend = () => setIsPlaying(false);
            u.onerror = () => setIsPlaying(false);
            setIsPlaying(true);
            window.speechSynthesis.speak(u);
        }
    };

    const handleSubmit = async () => {
        if (!data || !user || submitted) return;
        setSubmitted(true);
        setShowTranscript(true);
        await services.study.logModuleActivity(user.id, 'listening');
    };

    const correctCount = data
        ? data.questions.filter((q) => answers[q.id] === q.correctIndex).length
        : 0;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="skill-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h2 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Headphones size={21} color="#f59e0b" /> IELTS Listening Simulyatori
                    </h2>
                    <p className="muted-text" style={{ margin: 0 }}>
                        Britaniya talaffuzidagi audioni tinglang va savollarni yeching
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <select
                        value={scenario}
                        onChange={(e) => setScenario(e.target.value)}
                        style={{
                            padding: '9px 12px',
                            borderRadius: '10px',
                            background: 'rgba(11, 17, 15, 0.9)',
                            border: '1px solid rgba(148, 163, 184, 0.25)',
                            color: '#f8fafc',
                        }}
                    >
                        {SCENARIOS.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                    <button type="button" className="btn btn--secondary" onClick={loadExercise} disabled={loading}>
                        <RefreshCw size={15} /> Yangi audio
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="skill-card" style={{ textAlign: 'center', padding: '50px' }}>
                    <Loader2 size={28} color="#f59e0b" style={{ marginBottom: '10px' }} />
                    <h3>AI yangi Listening ssenariysi va savollarini tayyorlamoqda...</h3>
                </div>
            ) : data ? (
                <>
                    {/* AUDIO PLAYER PANEL */}
                    <div className="skill-card" style={{ border: '1px solid rgba(245, 158, 11, 0.35)' }}>
                        <span className="badge--level" style={{ marginBottom: '8px' }}>
                            Audio Track • UK English
                        </span>
                        <h3 style={{ margin: '4px 0 6px' }}>{data.title}</h3>
                        <p className="muted-text" style={{ margin: '0 0 16px' }}>{data.contextUz}</p>

                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            {!isPlaying ? (
                                <button type="button" className="btn btn--primary" onClick={playAudio}>
                                    <Play size={16} /> Audioni tinglash
                                </button>
                            ) : (
                                <button type="button" className="btn btn--secondary" onClick={stopAudio}>
                                    <Square size={16} color="#fda4af" /> To‘xtatish
                                </button>
                            )}

                            <button
                                type="button"
                                className="btn btn--secondary"
                                onClick={() => setShowTranscript((p) => !p)}
                            >
                                <FileText size={16} /> {showTranscript ? 'Matnni yashirish' : 'Audio matnini ko‘rish (Transcript)'}
                            </button>
                        </div>

                        {showTranscript && (
                            <div
                                style={{
                                    marginTop: '14px',
                                    padding: '14px',
                                    borderRadius: '12px',
                                    background: 'rgba(11, 17, 15, 0.85)',
                                    border: '1px solid rgba(148, 163, 184, 0.16)',
                                    color: '#e2e8f0',
                                    lineHeight: 1.65,
                                }}
                            >
                                {data.transcript}
                            </div>
                        )}
                    </div>

                    {submitted && (
                        <div className="skill-card" style={{ border: '1px solid #10b981', textAlign: 'center' }}>
                            <Award size={26} color="#34d399" style={{ marginBottom: '6px' }} />
                            <h3 style={{ margin: '0 0 4px' }}>
                                Listening Natijasi: {correctCount} / {data.questions.length} to‘g‘ri
                            </h3>
                        </div>
                    )}

                    {/* SAVOLLAR */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '14px' }}>
                        {data.questions.map((q, idx) => (
                            <div key={q.id} className="skill-card">
                                <strong style={{ display: 'block', marginBottom: '10px' }}>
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
                                            borderColor = '#f59e0b';
                                            bg = 'rgba(245, 158, 11, 0.16)';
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
                    </div>

                    {!submitted && (
                        <div>
                            <button
                                type="button"
                                className="btn btn--primary"
                                disabled={Object.keys(answers).length < data.questions.length}
                                onClick={handleSubmit}
                            >
                                Javoblarni Tekshirish
                            </button>
                        </div>
                    )}
                </>
            ) : null}
        </div>
    );
}