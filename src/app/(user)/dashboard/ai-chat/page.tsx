'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
    Bot,
    Send,
    Volume2,
    Sparkles,
    Trash2,
    Loader2,
    User as UserIcon,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { services } from '@/services/serviceProvider';
import { aiTutorService } from '@/services/ai/aiTutorService';

interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
}

const QUICK_STARTERS = [
    'Present Perfect va Past Simple farqini sodda misollar bilan tushuntir',
    'Let’s have a short English conversation about daily routine!',
    'IELTS Speaking Part 1 uchun 3 ta savol ber va javobimni tekshir',
    '“Ubiquitous” va “Inevitable” so‘zlarini gapda ishlatib ko‘rsat',
];

export default function AiChatTutorPage() {
    const { user } = useAuthStore();
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 'welcome',
            role: 'assistant',
            content: `Assalomu alaykum! Men sizning shaxsiy IELTS AI Tutor-ingizman. Hozirgi darajangiz: **${user?.currentLevel || 'elementary'
                }**.\n\nIstagan grammatik qoidani o‘zbek tilida so‘rang yoki ingliz tilida suhbat boshlang — men xatolaringizni muloyimlik bilan tuzatib boraman!`,
        },
    ]);
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const [activityLogged, setActivityLogged] = useState(false);
    const bottomRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, sending]);

    const sendMessage = async (textToSend?: string) => {
        const content = (textToSend ?? input).trim();
        if (!content || sending || !user) return;

        const userMsg: ChatMessage = {
            id: `u_${Date.now()}`,
            role: 'user',
            content,
        };

        const nextHistory = [...messages, userMsg];
        setMessages(nextHistory);
        if (!textToSend) setInput('');
        setSending(true);

        try {
            const apiHistory = nextHistory
                .filter((m) => m.id !== 'welcome')
                .map((m) => ({ role: m.role, content: m.content }));

            const reply = await aiTutorService.chatWithTutor(
                apiHistory,
                user.currentLevel || 'elementary'
            );

            setMessages((prev) => [
                ...prev,
                {
                    id: `a_${Date.now()}`,
                    role: 'assistant',
                    content: reply,
                },
            ]);

            if (!activityLogged) {
                setActivityLogged(true);
                try {
                    await services.study.logModuleActivity(user.id, 'ai-chat');
                } catch (logErr) {
                    console.warn('Activity log yozilmadi:', logErr);
                }
            }
        } catch (err) {
            setMessages((prev) => [
                ...prev,
                {
                    id: `err_${Date.now()}`,
                    role: 'assistant',
                    content:
                        err instanceof Error
                            ? `⚠️ Xatolik: ${err.message}`
                            : '⚠️ AI bilan bog‘lanishda xatolik yuz berdi.',
                },
            ]);
        } finally {
            setSending(false);
        }
    };

    const speakText = (text: string) => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text.replace(/[*#`💡]/g, ''));
            u.lang = 'en-GB';
            u.rate = 0.94;
            window.speechSynthesis.speak(u);
        }
    };

    const clearChat = () => {
        setMessages([
            {
                id: 'welcome',
                role: 'assistant',
                content: 'Suhbat tozalandi. Yangi savol yoki mavzu bilan davom etishimiz mumkin!',
            },
        ]);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: 'calc(100vh - 56px)' }}>
            {/* HEADER */}
            <div
                className="skill-card"
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                    padding: '16px 20px',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                        style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '12px',
                            background: 'linear-gradient(135deg, #059669, #34d399)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Bot size={22} color="#fff" />
                    </div>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '1.15rem' }}>24/7 Shaxsiy AI Tutor</h2>
                        <small style={{ color: '#34d399' }}>
                            ● Onlayn • Daraja: {user?.currentLevel || 'elementary'}
                        </small>
                    </div>
                </div>

                <button type="button" className="btn btn--secondary" onClick={clearChat}>
                    <Trash2 size={15} /> Suhbatni tozalash
                </button>
            </div>

            {/* TEZKOR SAVOLLAR */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {QUICK_STARTERS.map((q, idx) => (
                    <button
                        key={idx}
                        type="button"
                        className="btn btn--secondary"
                        style={{ fontSize: '0.8rem', padding: '7px 12px' }}
                        onClick={() => sendMessage(q)}
                        disabled={sending}
                    >
                        <Sparkles size={13} color="#34d399" /> {q}
                    </button>
                ))}
            </div>

            {/* XABARLAR OYNASI */}
            <div
                className="skill-card"
                style={{
                    flex: 1,
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                    padding: '20px',
                }}
            >
                {messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                        <div
                            key={msg.id}
                            style={{
                                display: 'flex',
                                justifyContent: isUser ? 'flex-end' : 'flex-start',
                                gap: '10px',
                            }}
                        >
                            {!isUser && (
                                <div
                                    style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '10px',
                                        background: 'rgba(52, 211, 153, 0.16)',
                                        border: '1px solid rgba(52, 211, 153, 0.4)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                    }}
                                >
                                    <Bot size={17} color="#34d399" />
                                </div>
                            )}

                            <div
                                style={{
                                    maxWidth: '78%',
                                    padding: '13px 16px',
                                    borderRadius: '16px',
                                    background: isUser
                                        ? 'linear-gradient(135deg, #059669, #10b981)'
                                        : 'rgba(11, 17, 15, 0.9)',
                                    border: isUser
                                        ? 'none'
                                        : '1px solid rgba(148, 163, 184, 0.18)',
                                    color: '#f8fafc',
                                    whiteSpace: 'pre-wrap',
                                    lineHeight: 1.6,
                                    fontSize: '0.94rem',
                                }}
                            >
                                <div>{msg.content}</div>
                                {!isUser && (
                                    <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'flex-end' }}>
                                        <button
                                            type="button"
                                            className="icon-btn"
                                            onClick={() => speakText(msg.content)}
                                            title="Inglizcha talaffuzda tinglash"
                                        >
                                            <Volume2 size={15} color="#34d399" />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {isUser && (
                                <div
                                    style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '10px',
                                        background: 'rgba(148, 163, 184, 0.16)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                    }}
                                >
                                    <UserIcon size={17} color="#cbd5e1" />
                                </div>
                            )}
                        </div>
                    );
                })}

                {sending && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#34d399' }}>
                        <Loader2 size={17} /> <small>AI Tutor javob yozmoqda...</small>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            {/* INPUT FORM */}
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    sendMessage();
                }}
                style={{ display: 'flex', gap: '10px' }}
            >
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Savolingizni yozing yoki ingliz tilida xabar yuboring..."
                    disabled={sending}
                    style={{
                        flex: 1,
                        padding: '14px 16px',
                        borderRadius: '14px',
                        background: 'rgba(11, 17, 15, 0.92)',
                        border: '1px solid rgba(148, 163, 184, 0.25)',
                        color: '#f8fafc',
                        fontSize: '0.95rem',
                    }}
                />
                <button
                    type="submit"
                    className="btn btn--primary"
                    disabled={sending || !input.trim()}
                    style={{ padding: '0 22px' }}
                >
                    <Send size={17} /> Yuborish
                </button>
            </form>
        </div>
    );
}