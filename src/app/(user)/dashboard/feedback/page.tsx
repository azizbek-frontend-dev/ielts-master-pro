'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
    MessageSquarePlus,
    ThumbsUp,
    Send,
    CheckCircle2,
    Clock,
    XCircle,
    Sparkles,
    ShieldCheck,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { services } from '@/services/serviceProvider';
import type { UserFeedback, FeedbackCategory, FeedbackStatus } from '@/types/domain';

const STATUS_META: Record<FeedbackStatus, { label: string; color: string }> = {
    new: { label: 'Yangi', color: '#34d399' },
    in_progress: { label: 'Jarayonda', color: '#f59e0b' },
    completed: { label: 'Bajarildi', color: '#34d399' },
    rejected: { label: 'Rad etildi', color: '#fda4af' },
};

export default function UserFeedbackPage() {
    const { user } = useAuthStore();
    const [feedbacks, setFeedbacks] = useState<UserFeedback[]>([]);
    const [loading, setLoading] = useState(true);

    const [category, setCategory] = useState<FeedbackCategory>('feature');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const loadFeedbacks = useCallback(async () => {
        setLoading(true);
        try {
            const list = await services.feedback.getAllFeedbacks();
            setFeedbacks(list);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadFeedbacks();
    }, [loadFeedbacks]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !title.trim() || !description.trim()) return;

        setSubmitting(true);
        try {
            const created = await services.feedback.submitFeedback({
                userId: user.id,
                userName: user.fullName || user.email,
                category,
                title: title.trim(),
                description: description.trim(),
            });
            setFeedbacks((prev) => [created, ...prev]);
            setTitle('');
            setDescription('');
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpvote = async (item: UserFeedback) => {
        if (!user) return;
        await services.feedback.toggleFeedbackUpvote(item.id, user.id);
        await loadFeedbacks();
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* YANGI TAKLIF YUBORISH */}
            <div className="skill-card" style={{ border: '1px solid rgba(52, 211, 153, 0.3)' }}>
                <h2 style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <MessageSquarePlus size={21} color="#34d399" /> Platforma Uchun Taklif va Fikrlar
                </h2>
                <p className="muted-text" style={{ margin: '0 0 16px' }}>
                    Qanday yangi dars, funksiya yoki yaxshilanish ko‘rishni xohlaysiz? Eng ko‘p ovoz olgan g‘oyalar birinchi navbatda qo‘shiladi!
                </p>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                            style={{
                                padding: '11px 14px',
                                borderRadius: '12px',
                                background: 'rgba(11, 17, 15, 0.9)',
                                border: '1px solid rgba(148, 163, 184, 0.25)',
                                color: '#f8fafc',
                            }}
                        >
                            <option value="feature">✨ Yangi funksiya</option>
                            <option value="content">📚 Yangi dars / mavzu</option>
                            <option value="bug">🐞 Xatolik haqida xabar</option>
                        </select>

                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Taklif sarlavhasi (masalan: IELTS Mock Exam rejimi)"
                            required
                            style={{
                                flex: '1 1 260px',
                                padding: '11px 14px',
                                borderRadius: '12px',
                                background: 'rgba(11, 17, 15, 0.9)',
                                border: '1px solid rgba(148, 163, 184, 0.25)',
                                color: '#f8fafc',
                            }}
                        />
                    </div>

                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="G‘oyangizni batafsilroq yozing..."
                        rows={3}
                        required
                        style={{
                            width: '100%',
                            padding: '12px 14px',
                            borderRadius: '12px',
                            background: 'rgba(11, 17, 15, 0.9)',
                            border: '1px solid rgba(148, 163, 184, 0.25)',
                            color: '#f8fafc',
                            resize: 'vertical',
                        }}
                    />

                    <div>
                        <button type="submit" className="btn btn--primary" disabled={submitting}>
                            <Send size={15} /> {submitting ? 'Yuborilmoqda...' : 'Taklifni yuborish'}
                        </button>
                    </div>
                </form>
            </div>

            {/* BARCHA TAKLIFLAR VA OVOZ BERISH */}
            <div>
                <h3 style={{ margin: '0 0 14px' }}>Jamoa Takliflari ({feedbacks.length})</h3>
                {loading ? (
                    <div className="skill-card">Yuklanmoqda...</div>
                ) : feedbacks.length === 0 ? (
                    <div className="skill-card" style={{ textAlign: 'center', padding: '36px' }}>
                        <Sparkles size={30} color="#34d399" style={{ marginBottom: '8px' }} />
                        <p className="muted-text">Hozircha takliflar yo‘q. Birinchi bo‘lib o‘z g‘oyangizni yozing!</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {feedbacks.map((item) => {
                            const hasVoted = user ? item.upvotedBy?.includes(user.id) : false;
                            const st = STATUS_META[item.status] || STATUS_META.new;

                            return (
                                <div
                                    key={item.id}
                                    className="skill-card"
                                    style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}
                                >
                                    <button
                                        type="button"
                                        onClick={() => handleUpvote(item)}
                                        className={`btn ${hasVoted ? 'btn--primary' : 'btn--secondary'}`}
                                        style={{
                                            flexDirection: 'column',
                                            padding: '10px 14px',
                                            minWidth: '62px',
                                            gap: '4px',
                                        }}
                                    >
                                        <ThumbsUp size={16} />
                                        <strong>{item.upvotes || 0}</strong>
                                    </button>

                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                                            <strong style={{ fontSize: '1.05rem' }}>{item.title}</strong>
                                            <span
                                                style={{
                                                    padding: '3px 10px',
                                                    borderRadius: '999px',
                                                    fontSize: '0.76rem',
                                                    fontWeight: 700,
                                                    color: st.color,
                                                    border: `1px solid ${st.color}55`,
                                                    background: `${st.color}15`,
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '5px',
                                                }}
                                            >
                                                {item.status === 'completed' ? (
                                                    <CheckCircle2 size={12} />
                                                ) : item.status === 'rejected' ? (
                                                    <XCircle size={12} />
                                                ) : (
                                                    <Clock size={12} />
                                                )}
                                                {st.label}
                                            </span>
                                        </div>

                                        <p className="muted-text" style={{ margin: '0 0 8px', lineHeight: 1.55 }}>
                                            {item.description}
                                        </p>
                                        <small style={{ color: '#64748b' }}>Muallif: {item.userName}</small>

                                        {item.adminReply && (
                                            <div
                                                style={{
                                                    marginTop: '10px',
                                                    padding: '10px 14px',
                                                    borderRadius: '10px',
                                                    background: 'rgba(16, 185, 129, 0.12)',
                                                    border: '1px solid rgba(16, 185, 129, 0.35)',
                                                }}
                                            >
                                                <small style={{ color: '#34d399', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                    <ShieldCheck size={14} /> Admin javobi:
                                                </small>
                                                <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#e2e8f0' }}>
                                                    {item.adminReply}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}