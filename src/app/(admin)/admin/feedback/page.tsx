'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquarePlus, ThumbsUp, Send } from 'lucide-react';
import { services } from '@/services/serviceProvider';
import type { FeedbackStatus } from '@/types/domain';

const STATUS_LABELS: Record<FeedbackStatus, { label: string; color: string }> = {
    new: { label: 'Yangi', color: '#34d399' },
    in_progress: { label: 'Jarayonda', color: '#f59e0b' },
    completed: { label: 'Qo‘shildi', color: '#10b981' },
    rejected: { label: 'Rad etildi', color: '#f43f5e' },
};

export default function AdminFeedbackPage() {
    const queryClient = useQueryClient();
    const [replies, setReplies] = useState<Record<string, string>>({});

    const { data: feedbackList = [], isLoading } = useQuery({
        queryKey: ['all-feedback'],
        queryFn: () => services.feedback.getAllFeedback(),
    });

    const updateMutation = useMutation({
        mutationFn: ({
            id,
            status,
            adminReply,
        }: {
            id: string;
            status: FeedbackStatus;
            adminReply?: string;
        }) => services.feedback.updateFeedbackStatus(id, status, adminReply),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['all-feedback'] });
        },
    });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="skill-card">
                <h2 style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <MessageSquarePlus size={22} color="#34d399" /> Foydalanuvchilar Takliflari ({feedbackList.length})
                </h2>
                <p className="muted-text" style={{ margin: 0 }}>
                    Platformani yaxshilash bo‘yicha kelgan takliflarni ko‘rib chiqing va statusini belgilang.
                </p>
            </div>

            {isLoading ? (
                <div className="skill-card">Takliflar yuklanmoqda...</div>
            ) : feedbackList.length === 0 ? (
                <div className="skill-card">
                    <p className="muted-text" style={{ margin: 0 }}>
                        Hozircha foydalanuvchilardan takliflar kelib tushmagan.
                    </p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {feedbackList.map((item) => {
                        const st = STATUS_LABELS[item.status];
                        const currentReply = replies[item.id] ?? item.adminReply ?? '';

                        return (
                            <div
                                key={item.id}
                                className="skill-card"
                                style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'flex-start',
                                        gap: '12px',
                                        flexWrap: 'wrap',
                                    }}
                                >
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                            <strong style={{ fontSize: '1.02rem' }}>{item.title}</strong>
                                            <span
                                                className="badge--level"
                                                style={{ color: st.color, borderColor: st.color }}
                                            >
                                                {st.label}
                                            </span>
                                            <span className="badge--level">{item.category.toUpperCase()}</span>
                                        </div>
                                        <small className="muted-text">
                                            Muallif: {item.userName} • {new Date(item.createdAt).toLocaleDateString('uz-UZ')}
                                        </small>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#34d399', fontWeight: 700 }}>
                                        <ThumbsUp size={15} /> {item.upvotes} ovoz
                                    </div>
                                </div>

                                <p style={{ margin: 0, color: '#e2e8f0' }}>{item.description}</p>

                                {/* Status o'zgartirish tugmalari */}
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                    {(Object.keys(STATUS_LABELS) as FeedbackStatus[]).map((statusKey) => (
                                        <button
                                            key={statusKey}
                                            type="button"
                                            className={`btn ${item.status === statusKey ? 'btn--primary' : 'btn--secondary'}`}
                                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                                            onClick={() =>
                                                updateMutation.mutate({
                                                    id: item.id,
                                                    status: statusKey,
                                                    adminReply: currentReply,
                                                })
                                            }
                                        >
                                            {STATUS_LABELS[statusKey].label}
                                        </button>
                                    ))}
                                </div>

                                {/* Admin javob yozish maydoni */}
                                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                    <input
                                        type="text"
                                        placeholder="Foydalanuvchiga admin javobini yozing..."
                                        value={currentReply}
                                        onChange={(e) =>
                                            setReplies((prev) => ({ ...prev, [item.id]: e.target.value }))
                                        }
                                        style={{ flex: 1, minWidth: '220px' }}
                                    />
                                    <button
                                        type="button"
                                        className="btn btn--success"
                                        onClick={() =>
                                            updateMutation.mutate({
                                                id: item.id,
                                                status: item.status,
                                                adminReply: currentReply,
                                            })
                                        }
                                    >
                                        <Send size={15} /> Javobni saqlash
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}