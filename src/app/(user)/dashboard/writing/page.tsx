'use client';

import React, { useState } from 'react';
import {
    PenTool,
    Sparkles,
    Loader2,
    Award,
    CheckCircle2,
    BookOpen,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { services } from '@/services/serviceProvider';
import { aiTutorService, type WritingEvaluationResult } from '@/services/ai/aiTutorService';

const WRITING_PROMPTS: Record<'Task 1' | 'Task 2', string[]> = {
    'Task 2': [
        'Some people believe that university education should be free for everyone, while others think students should pay for their own studies. Discuss both views and give your own opinion.',
        'In many countries, young people are spending more time on social media than interacting face-to-face. What are the causes of this trend, and what effects does it have on society?',
        'Advances in artificial intelligence are replacing many traditional jobs. Do the advantages of this development outweigh the disadvantages?',
    ],
    'Task 1': [
        'You recently stayed at a hotel and left an important document in your room. Write a letter to the hotel manager explaining what the item is, where you left it, and how they can return it to you.',
        'The chart shows the percentage of households using renewable energy in four European countries between 2010 and 2025. Summarize the information by selecting and reporting the main features.',
    ],
};

export default function IeltsWritingPage() {
    const { user } = useAuthStore();
    const [taskType, setTaskType] = useState<'Task 1' | 'Task 2'>('Task 2');
    const [selectedPrompt, setSelectedPrompt] = useState(WRITING_PROMPTS['Task 2'][0]);
    const [essay, setEssay] = useState('');
    const [evaluating, setEvaluating] = useState(false);
    const [result, setResult] = useState<WritingEvaluationResult | null>(null);
    const [error, setError] = useState('');

    const wordCount = essay
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;

    const handleTaskSwitch = (nextTask: 'Task 1' | 'Task 2') => {
        setTaskType(nextTask);
        setSelectedPrompt(WRITING_PROMPTS[nextTask][0]);
        setResult(null);
    };

    const handleEvaluate = async () => {
        if (!user || wordCount < 25) return;
        setEvaluating(true);
        setError('');
        try {
            const evaluation = await aiTutorService.evaluateWriting(
                taskType,
                selectedPrompt,
                essay,
                user.currentLevel || 'intermediate'
            );
            setResult(evaluation);
            await services.study.logModuleActivity(user.id, 'writing');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Baholashda xatolik yuz berdi');
        } finally {
            setEvaluating(false);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* HEADER VA TASK TANLASH */}
            <div className="skill-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h2 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <PenTool size={21} color="#f472b6" /> IELTS Writing AI Examiner
                    </h2>
                    <p className="muted-text" style={{ margin: 0 }}>
                        Inshoingizni 4 ta rasmiy mezon bo‘yicha tekshiring va Band 8.0+ namunasini oling
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                    {(['Task 1', 'Task 2'] as const).map((t) => (
                        <button
                            key={t}
                            type="button"
                            className={`btn ${taskType === t ? 'btn--primary' : 'btn--secondary'}`}
                            onClick={() => handleTaskSwitch(t)}
                        >
                            {t} ({t === 'Task 1' ? '150+ so‘z' : '250+ so‘z'})
                        </button>
                    ))}
                </div>
            </div>

            {/* MAVZU TANLASH */}
            <div className="skill-card">
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>
                    Imtihon savolini tanlang:
                </label>
                <select
                    value={selectedPrompt}
                    onChange={(e) => {
                        setSelectedPrompt(e.target.value);
                        setResult(null);
                    }}
                    style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '12px',
                        background: 'rgba(11, 17, 15, 0.9)',
                        border: '1px solid rgba(148, 163, 184, 0.25)',
                        color: '#f8fafc',
                        marginBottom: '12px',
                    }}
                >
                    {WRITING_PROMPTS[taskType].map((p, i) => (
                        <option key={i} value={p}>
                            {p}
                        </option>
                    ))}
                </select>

                <div
                    style={{
                        padding: '14px',
                        borderRadius: '12px',
                        background: 'rgba(52, 211, 153, 0.08)',
                        border: '1px solid rgba(52, 211, 153, 0.25)',
                        color: '#e2e8f0',
                        lineHeight: 1.6,
                    }}
                >
                    <strong>Prompt:</strong> {selectedPrompt}
                </div>
            </div>

            {/* INSHO YOZISH OYNASI */}
            <div className="skill-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <strong>Javobingizni yozing:</strong>
                    <span className="badge--level">
                        So‘zlar soni: {wordCount} / {taskType === 'Task 1' ? 150 : 250}
                    </span>
                </div>

                <textarea
                    value={essay}
                    onChange={(e) => setEssay(e.target.value)}
                    placeholder="Inshoingizni shu yerga yozing (kamida 25 ta so'z)..."
                    rows={11}
                    style={{
                        width: '100%',
                        padding: '14px',
                        borderRadius: '12px',
                        background: 'rgba(11, 17, 15, 0.92)',
                        border: '1px solid rgba(148, 163, 184, 0.25)',
                        color: '#f8fafc',
                        fontSize: '0.98rem',
                        lineHeight: 1.7,
                        resize: 'vertical',
                    }}
                />

                <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <small className="muted-text">
                        To‘liqroq baho olish uchun kirish, asosiy qism va xulosa yozing.
                    </small>
                    <button
                        type="button"
                        className="btn btn--primary"
                        disabled={evaluating || wordCount < 25}
                        onClick={handleEvaluate}
                    >
                        {evaluating ? (
                            <>
                                <Loader2 size={16} /> AI Examiner baholamoqda...
                            </>
                        ) : (
                            <>
                                <Sparkles size={16} /> AI Band Bahosini Olish
                            </>
                        )}
                    </button>
                </div>

                {error && <p style={{ color: '#fda4af', marginTop: '10px' }}>{error}</p>}
            </div>

            {/* AI BAHOLASH NATIJASI */}
            {result && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="skill-card" style={{ border: '1px solid #f472b6' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <Award size={32} color="#fbbf24" />
                                <div>
                                    <small className="muted-text">Taxminiy IELTS Writing Natijasi</small>
                                    <h2 style={{ margin: 0, fontSize: '2rem', color: '#fbbf24' }}>
                                        Band {result.overallBand.toFixed(1)}
                                    </h2>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                <span className="badge--level">Task Response: {result.criteria.taskResponse}</span>
                                <span className="badge--level">Coherence: {result.criteria.coherence}</span>
                                <span className="badge--level">Lexical: {result.criteria.lexical}</span>
                                <span className="badge--level">Grammar: {result.criteria.grammar}</span>
                            </div>
                        </div>

                        <p style={{ color: '#e2e8f0', lineHeight: 1.65, margin: 0 }}>{result.feedbackUz}</p>
                    </div>

                    {result.corrections.length > 0 && (
                        <div className="skill-card">
                            <h3 style={{ margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <CheckCircle2 size={18} color="#34d399" /> Jumlalarni Kuchaytirish Tahlili
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {result.corrections.map((c, idx) => (
                                    <div
                                        key={idx}
                                        style={{
                                            padding: '12px 14px',
                                            borderRadius: '12px',
                                            background: 'rgba(11, 17, 15, 0.85)',
                                            border: '1px solid rgba(148, 163, 184, 0.16)',
                                        }}
                                    >
                                        <p style={{ margin: '0 0 4px', color: '#fda4af', textDecoration: 'line-through', fontSize: '0.9rem' }}>
                                            {c.original}
                                        </p>
                                        <p style={{ margin: '0 0 6px', color: '#34d399', fontWeight: 600 }}>
                                            ✨ {c.improved}
                                        </p>
                                        <small className="muted-text">{c.reasonUz}</small>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {result.band8Sample && (
                        <div className="skill-card">
                            <h3 style={{ margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <BookOpen size={18} color="#34d399" /> Band 8.0+ Namunaviy Insho
                            </h3>
                            <p style={{ color: '#e2e8f0', lineHeight: 1.75, whiteSpace: 'pre-wrap', margin: 0 }}>
                                {result.band8Sample}
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

