'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import {
  Bell,
  Send,
  Users,
  User as UserIcon,
  Sparkles,
  Megaphone,
  Mail,
  Trash2,
  Eye,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { db } from '@/services/firebase/firebaseClient';
import { useAuthStore } from '@/store/useAuthStore';
import { services } from '@/services/serviceProvider';
import type {
  AppUser,
  AppNotification,
  NotificationTargetType,
  NotificationCategory,
} from '@/types/domain';

const QUICK_TEMPLATES = [
  {
    label: '🎉 Bayram tabrigi',
    category: 'holiday' as NotificationCategory,
    title: 'Bayramingiz muborak bo‘lsin! 🎉',
    message:
      'Hurmatli o‘quvchimiz! Sizni kirib kelayotgan bayram bilan chin qalbdan tabriklaymiz. IELTS 7.0+ sari intilishda ulkan zafarlar tilaymiz!',
  },
  {
    label: '📚 Yangi darslar qo‘shildi',
    category: 'announcement' as NotificationCategory,
    title: 'Platformaga yangi mavzular qo‘shildi!',
    message:
      'Darajalar va Mavzular bo‘limida yangi grammatika qoidalari hamda AI mashqlar yangilandi. Kirib bilimingizni sinab ko‘ring!',
  },
  {
    label: '🔥 Shaxsiy rag‘bat',
    category: 'personal' as NotificationCategory,
    title: 'Ajoyib natija! Davom eting 💪',
    message:
      'Sizning platformadagi faolligingiz bizni xursand qilmoqda. Har kuni kamida 20 daqiqa mashq qilishni davom ettiring!',
  },
];

export default function AdminNotificationsPage() {
  const { user } = useAuthStore();
  const [usersList, setUsersList] = useState<AppUser[]>([]);
  const [history, setHistory] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedNotifId, setExpandedNotifId] = useState<string | null>(null);

  const [targetType, setTargetType] = useState<NotificationTargetType>('all');
  const [targetUserId, setTargetUserId] = useState('');
  const [category, setCategory] = useState<NotificationCategory>('holiday');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const loadUsers = useCallback(async () => {
    try {
      const uList = await services.admin.getAllUsers();
      setUsersList(uList);
      if (uList.length > 0 && !targetUserId) {
        setTargetUserId(uList[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  }, [targetUserId]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Real-time bildirishnomalar va kimlar o'qiganini jonli kuzatish
  useEffect(() => {
    const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map(
          (d) =>
            ({
              id: d.id,
              ...d.data(),
            }) as AppNotification
        );
        setHistory(list);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const applyTemplate = (tpl: (typeof QUICK_TEMPLATES)[number]) => {
    setCategory(tpl.category);
    setTitle(tpl.title);
    setMessage(tpl.message);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title.trim() || !message.trim()) return;
    if (targetType === 'single' && !targetUserId) return;

    setSending(true);
    setSuccessMsg('');
    try {
      const selectedUser = usersList.find((u) => u.id === targetUserId);
      await services.admin.sendNotification({
        targetType,
        ...(targetType === 'single'
          ? {
              targetUserId,
              targetUserName: selectedUser?.fullName || selectedUser?.email || '',
            }
          : {}),
        category,
        title: title.trim(),
        message: message.trim(),
        senderName: user.fullName || 'Superadmin',
      });

      setTitle('');
      setMessage('');
      setSuccessMsg(
        targetType === 'all'
          ? 'Xabar barcha foydalanuvchilarning qo‘ng‘iroqchasiga yuborildi!'
          : `Xabar ${selectedUser?.fullName || 'tanlangan foydalanuvchi'} ga yuborildi!`
      );
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    await services.admin.deleteNotification(id);
    if (expandedNotifId === id) {
      setExpandedNotifId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* XABAR YUBORISH FORMASI */}
      <div className="skill-card">
        <h2 style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bell size={21} style={{ color: 'var(--accent-bright)' }} /> Bildirishnoma va Bayram Tabriklari Yuborish
        </h2>
        <p className="muted-text" style={{ margin: '0 0 16px' }}>
          Barcha o‘quvchilarga umumiy tabrik/e’lon yoki aynan bitta foydalanuvchiga shaxsiy xabar yuboring.
        </p>

        {/* TEZKOR SHABLONLAR */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
          {QUICK_TEMPLATES.map((tpl, i) => (
            <button
              key={i}
              type="button"
              className="btn btn--secondary"
              style={{ fontSize: '0.82rem', padding: '7px 12px' }}
              onClick={() => applyTemplate(tpl)}
            >
              {tpl.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* KIMGA YUBORISH */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setTargetType('all')}
              className={`btn ${targetType === 'all' ? 'btn--primary' : 'btn--secondary'}`}
            >
              <Users size={16} /> Barcha foydalanuvchilarga ({usersList.length})
            </button>

            <button
              type="button"
              onClick={() => setTargetType('single')}
              className={`btn ${targetType === 'single' ? 'btn--primary' : 'btn--secondary'}`}
            >
              <UserIcon size={16} /> Aynan bitta foydalanuvchiga
            </button>
          </div>

          {targetType === 'single' && (
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.86rem', color: '#cbd5e1' }}>
                Foydalanuvchini tanlang:
              </label>
              <select
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: '10px',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-accent)',
                  color: '#f8fafc',
                }}
              >
                {usersList.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.fullName} ({u.email}) — {u.currentLevel}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* KATEGORIYA VA SARLAVHA */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as NotificationCategory)}
              style={{
                padding: '11px 14px',
                borderRadius: '10px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                color: '#f8fafc',
              }}
            >
              <option value="holiday">🎉 Bayram / Tabrik</option>
              <option value="announcement">📢 Platforma e’loni</option>
              <option value="personal">✉️ Shaxsiy xabar</option>
            </select>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Xabar sarlavhasi (masalan: Navro‘z bayramingiz muborak!)"
              required
              style={{
                padding: '11px 14px',
                borderRadius: '10px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                color: '#f8fafc',
              }}
            />
          </div>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Xabar matnini yozing..."
            rows={4}
            required
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              color: '#f8fafc',
              resize: 'vertical',
            }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn--primary" disabled={sending}>
              <Send size={16} /> {sending ? 'Yuborilmoqda...' : 'Xabarni yuborish'}
            </button>
            {successMsg && (
              <span style={{ color: 'var(--accent-bright)', fontSize: '0.88rem', fontWeight: 600 }}>
                ✓ {successMsg}
              </span>
            )}
          </div>
        </form>
      </div>

      {/* YUBORILGAN XABARLAR TARIXI VA KIMLAR O'QIGANI */}
      <div className="skill-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
          <h3 style={{ margin: 0 }}>Yuborilgan Bildirishnomalar Tarixi ({history.length})</h3>
          <small className="muted-text">O‘qigan foydalanuvchilarni ko‘rish uchun “O‘qiganlar” tugmasini bosing</small>
        </div>

        {loading ? (
          <p className="muted-text">Yuklanmoqda...</p>
        ) : history.length === 0 ? (
          <p className="muted-text">Hozircha yuborilgan xabarlar yo‘q.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {history.map((item) => {
              const readIds = Array.isArray(item.readBy) ? item.readBy : [];
              const readers = usersList.filter((u) => readIds.includes(u.id));
              const unknownReadersCount = Math.max(0, readIds.length - readers.length);

              // Kimga yuborilganiga qarab hali o'qimaganlarni aniqlash
              const recipients =
                item.targetType === 'single'
                  ? usersList.filter((u) => u.id === item.targetUserId)
                  : usersList;
              const unreadUsers = recipients.filter((u) => !readIds.includes(u.id));
              const isExpanded = expandedNotifId === item.id;

              return (
                <div
                  key={item.id}
                  style={{
                    padding: '15px 17px',
                    borderRadius: '14px',
                    background: 'var(--bg-elevated)',
                    border: isExpanded
                      ? '1px solid var(--border-accent)'
                      : '1px solid var(--border-subtle)',
                  }}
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
                    <div style={{ flex: 1, minWidth: '240px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                        {item.category === 'holiday' ? (
                          <Sparkles size={16} color="#fbbf24" />
                        ) : item.category === 'personal' ? (
                          <Mail size={16} style={{ color: 'var(--accent-bright)' }} />
                        ) : (
                          <Megaphone size={16} color="#38bdf8" />
                        )}
                        <strong style={{ color: '#f8fafc', fontSize: '0.98rem' }}>{item.title}</strong>
                        <span className="badge--level" style={{ fontSize: '0.74rem' }}>
                          {item.targetType === 'all'
                            ? '👥 Barcha userlarga'
                            : `👤 ${item.targetUserName || 'Bitta userga'}`}
                        </span>
                      </div>

                      <p className="muted-text" style={{ margin: '0 0 8px', fontSize: '0.88rem', lineHeight: 1.5 }}>
                        {item.message}
                      </p>

                      <small style={{ color: '#64748b', fontSize: '0.76rem' }}>
                        Yuboruvchi: {item.senderName || 'Superadmin'} •{' '}
                        {item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}
                      </small>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        className={`btn ${isExpanded ? 'btn--primary' : 'btn--secondary'}`}
                        style={{ padding: '7px 12px', fontSize: '0.82rem' }}
                        onClick={() => setExpandedNotifId(isExpanded ? null : item.id)}
                      >
                        <Eye size={15} />
                        <span>O‘qiganlar ({readIds.length})</span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>

                      <button
                        type="button"
                        className="btn btn--secondary"
                        style={{ padding: '7px 10px' }}
                        onClick={() => handleDelete(item.id)}
                        title="Xabarni o‘chirish"
                      >
                        <Trash2 size={15} color="#fda4af" />
                      </button>
                    </div>
                  </div>

                  {/* KIMLAR O'QIGAN VA KIMLAR HALI O'QIMAGAN RO'YXATI */}
                  {isExpanded && (
                    <div
                      style={{
                        marginTop: '14px',
                        paddingTop: '14px',
                        borderTop: '1px solid var(--border-subtle)',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                        gap: '14px',
                      }}
                    >
                      {/* 1. O'QIGAN USERLAR */}
                      <div
                        style={{
                          padding: '12px',
                          borderRadius: '12px',
                          background: 'rgba(16, 185, 129, 0.08)',
                          border: '1px solid rgba(52, 211, 153, 0.25)',
                        }}
                      >
                        <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#34d399', fontSize: '0.86rem', marginBottom: '10px' }}>
                          <CheckCircle2 size={15} /> O‘qigan foydalanuvchilar ({readIds.length})
                        </strong>

                        {readers.length === 0 && unknownReadersCount === 0 ? (
                          <small className="muted-text">Hali hech kim o‘qimagan</small>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                            {readers.map((u) => (
                              <div
                                key={u.id}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  padding: '7px 10px',
                                  borderRadius: '9px',
                                  background: 'rgba(9, 13, 12, 0.75)',
                                  fontSize: '0.83rem',
                                }}
                              >
                                <div>
                                  <strong style={{ display: 'block', color: '#f8fafc' }}>{u.fullName}</strong>
                                  <small className="muted-text">{u.email}</small>
                                </div>
                                <span className="badge--level" style={{ fontSize: '0.7rem' }}>
                                  {u.currentLevel}
                                </span>
                              </div>
                            ))}
                            {unknownReadersCount > 0 && (
                              <small className="muted-text">
                                + yana {unknownReadersCount} ta foydalanuvchi
                              </small>
                            )}
                          </div>
                        )}
                      </div>

                      {/* 2. HALI O'QIMAGAN USERLAR */}
                      <div
                        style={{
                          padding: '12px',
                          borderRadius: '12px',
                          background: 'rgba(15, 23, 42, 0.55)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fbbf24', fontSize: '0.86rem', marginBottom: '10px' }}>
                          <Clock size={15} /> Hali o‘qimaganlar ({unreadUsers.length})
                        </strong>

                        {unreadUsers.length === 0 ? (
                          <small style={{ color: '#34d399' }}>✓ Barcha qabul qiluvchilar o‘qib chiqdi!</small>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', maxHeight: '210px', overflowY: 'auto' }}>
                            {unreadUsers.map((u) => (
                              <div
                                key={u.id}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  padding: '7px 10px',
                                  borderRadius: '9px',
                                  background: 'rgba(9, 13, 12, 0.65)',
                                  fontSize: '0.83rem',
                                }}
                              >
                                <div>
                                  <strong style={{ display: 'block', color: '#cbd5e1' }}>{u.fullName}</strong>
                                  <small className="muted-text">{u.email}</small>
                                </div>
                                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                                  {u.currentLevel}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
