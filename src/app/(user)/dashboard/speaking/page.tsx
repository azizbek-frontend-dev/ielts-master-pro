
'use client';

import React, { useState, useRef } from 'react';
import {
    Mic,
    MicOff,
    Volume2,
    Sparkles,
    Loader2,
    Award,
    RefreshCw,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { services } from '@/services/serviceProvider';
import { aiTutorService, type SpeakingEvaluationResult } from '@/services/ai/aiTutorService';

const SPEAKING_TOPICS = [
    {
        part: 'Part 1 • Introduction & Interview',
        question: 'Do you prefer studying in the morning or at night? Why?',
    },
    {
        part: 'Part 1 • Hometown & Daily Life',
        question: 'What is the most interesting place to visit in your hometown?',
    },
    {
        part: 'Part 2 • Cue Card (Long Turn)',
        question:
            'Describe a skill you learned recently that was useful for your career or studies. You should say: what the skill is, how you learned it, and why it is important to you.',
    },
    {
        part: 'Part 3 • Two-way Discussion',
        question:
            'How do you think artificial intelligence will change the way people learn foreign languages in the future?',
    },
];

export default function IeltsSpeakingPage() {
    const { user } = useAuthStore();
    const [topicIdx, setTopicIdx] = useState(0);
    const [transcript, setTranscript] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const [evaluating, setEvaluating] = useState(false);
    const [result, setResult] = useState<SpeakingEvaluationResult | null>(null);
    const [micNote, setMicNote] = useState('');
    const recognitionRef = useRef<{ stop: () => void } | null>(null);

    const currentTopic = SPEAKING_TOPICS[topicIdx];

    const speakQuestion = () => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(currentTopic.question);
            u.lang = 'en-GB';
            u.rate = 0.92;
            window.speechSynthesis.speak(u);
        }
    };

    const toggleRecording = () => {
        if (isRecording) {
            recognitionRef.current?.stop();
            setIsRecording(false);
            return;
        }

        const SpeechRecognitionAPI =
            typeof window !== 'undefined'
                ? (window as unknown as Record<string, unknown>).SpeechRecognition ||
                (window as unknown as Record<string, unknown>).webkitSpeechRecognition
                : null;

        if (!SpeechRecognitionAPI) {
            setMicNote('Brauzeringizda ovozli yozish qo‘llab-quvvatlanmadi — javobingizni matn shaklida yozishingiz mumkin.');
            return;
        }

        setMicNote('');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const recognition = new (SpeechRecognitionAPI as any)();
        recognition.lang = 'en-US';
        recognition.continuous = true;
        recognition.interimResults = true;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onresult = (event: any) => {
            let combined = '';
            for (let i = 0; i < event.results.length; i++) {
                combined += event.results[i][0].transcript + ' ';
            }
            setTranscript(combined.trim());
        };

        recognition.onerror = () => {
            setIsRecording(false);
            setMicNote('Mikrofon ruxsati tekshirilmadi — javobingizni qo‘lda yozib ham tekshirishingiz mumkin.');
        };

        recognition.onend = () => {
            setIsRecording(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
        setIsRecording(true);
    };

    const handleEvaluate = async () => {
        if (!user || !transcript.trim()) return;
        setEvaluating(true);
        try {
            const evaluation = await aiTutorService.evaluateSpeaking(
                currentTopic.part,
                currentTopic.question,
                transcript.trim(),
                user.currentLevel || 'intermediate'
            );
            setResult(evaluation);
            await services.study.logModuleActivity(user.id, 'speaking');
        } finally {
            setEvaluating(false);
        }
    };

    const nextQuestion = () => {
        recognitionRef.current?.stop();
        setIsRecording(false);
        setTranscript('');
        setResult(null);
        setTopicIdx((i) => (i + 1) % SPEAKING_TOPICS.length);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="skill-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h2 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Mic size={21} color="#60a5fa" /> IELTS Speaking Simulyatori
                    </h2>
                    <p className="muted-text" style={{ margin: 0 }}>
                        Savolni tinglang, mikrofon orqali javob bering va AI Examiner bahosini oling
                    </p>
                </div>

                <button type="button" className="btn btn--secondary" onClick={nextQuestion}>
                    <RefreshCw size={15} /> Keyingi savol
                </button>
            </div>

            {/* SAVOL KARTASI */}
            <div className="skill-card" style={{ border: '1px solid rgba(96, 165, 250, 0.35)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span className="badge--level">{currentTopic.part}</span>
                    <button type="button" className="btn btn--secondary" onClick={speakQuestion}>
                        <Volume2 size={16} color="#34d399" /> Savolni tinglash
                    </button>
                </div>
                <h3 style={{ fontSize: '1.25rem', lineHeight: 1.55, margin: 0 }}>
                    &ldquo;{currentTopic.question}&rdquo;
                </h3>
            </div>

            {/* JAVOB YOZISH / OVOZLI KIRITISH */}
            <div className="skill-card">
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap' }}>
                    <button
                        type="button"
                        className={`btn ${isRecording ? 'btn--secondary' : 'btn--primary'}`}
                        onClick={toggleRecording}
                        style={isRecording ? { borderColor: '#f43f5e', color: '#fda4af' } : undefined}
                    >
                        {isRecording ? (
                            <>
                                <MicOff size={16} /> Ovoz yozishni to‘xtatish
                            </>
                        ) : (
                            <>
                                <Mic size={16} /> Mikrofon bilan gapirish
                            </>
                        )}
                    </button>
                    {isRecording && <small style={{ color: '#fda4af' }}>● Yozib olinmoqda... Ingliz tilida gapiring</small>}
                </div>

                {micNote && <p style={{ color: '#fbbf24', fontSize: '0.86rem', margin: '0 0 10px' }}>{micNote}</p>}

                <textarea
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    placeholder="Ovozli javobingiz shu yerda matnga aylanadi (yoki to'g'ridan-to'g'ri yozishingiz mumkin)..."
                    rows={5}
                    style={{
                        width: '100%',
                        padding: '14px',
                        borderRadius: '12px',
                        background: 'rgba(11, 17, 15, 0.92)',
                        border: '1px solid rgba(148, 163, 184, 0.25)',
                        color: '#f8fafc',
                        fontSize: '0.96rem',
                        lineHeight: 1.65,
                    }}
                />

                <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                        type="button"
                        className="btn btn--primary"
                        disabled={evaluating || !transcript.trim()}
                        onClick={handleEvaluate}
                    >
                        {evaluating ? (
                            <>
                                <Loader2 size={16} /> AI Examiner tekshirmoqda...
                            </>
                        ) : (
                            <>
                                <Sparkles size={16} /> Speaking Bahosini Olish
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* NATIJA */}
            {result && (
                <div className="skill-card" style={{ border: '1px solid #60a5fa' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <Award size={30} color="#fbbf24" />
                            <div>
                                <small className="muted-text">Taxminiy IELTS Speaking Band</small>
                                <h2 style={{ margin: 0, fontSize: '1.9rem', color: '#fbbf24' }}>
                                    Band {result.overallBand.toFixed(1)}
                                </h2>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            <span className="badge--level">Fluency: {result.fluencyScore}</span>
                            <span className="badge--level">Vocabulary: {result.vocabularyScore}</span>
                            <span className="badge--level">Grammar: {result.grammarScore}</span>
                        </div>
                    </div>

                    <p style={{ color: '#e2e8f0', lineHeight: 1.65, marginBottom: '14px' }}>
                        {result.feedbackUz}
                    </p>

                    <div
                        style={{
                            padding: '14px',
                            borderRadius: '12px',
                            background: 'rgba(16, 185, 129, 0.12)',
                            border: '1px solid rgba(16, 185, 129, 0.35)',
                        }}
                    >
                        <strong style={{ color: '#34d399', display: 'block', marginBottom: '6px' }}>
                            ✨ Band 8.0+ Tabiiy Javob Namunasi:
                        </strong>
                        <p style={{ margin: 0, color: '#f8fafc', lineHeight: 1.65 }}>{result.improvedAnswer}</p>
                    </div>
                </div>
            )}
        </div>
    );
}