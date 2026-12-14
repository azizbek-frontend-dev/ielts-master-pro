'use client';

import React, { useEffect, useState, useRef } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { Bell, CheckCheck, Sparkles, Megaphone, Mail, X } from 'lucide-react';
import { db } from '@/services/firebase/firebaseClient';
import { useAuthStore } from '@/store/useAuthStore';
import { services } from '@/services/serviceProvider';
import type { AppNotification } from '@/types/domain';

export function NotificationBell() {
  const { user } = useAuthStore();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!user?.id) return;

    const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }) as AppNotification)
          .filter(
            (n) =>
              n.targetType === 'all' ||
              (n.targetType === 'single' && n.targetUserId === user.id)
          );
        setItems(list);
      },
      (err) => {
        console.warn('Bildirishnomalarni yuklashda xatolik:', err);
      }
    );

    return () => unsub();
  }, [user?.id]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  const unreadItems = items.filter((n) => !n.readBy?.includes(user.id));
  const unreadCount = unreadItems.length;

  const handleMarkOneRead = async (notif: AppNotification) => {
    if (notif.readBy?.includes(user.id)) return;
    await services.study.markNotificationRead(notif.id, user.id);
  };

  const handleMarkAllRead = async () => {
    await Promise.all(
      unreadItems.map((n) => services.study.markNotificationRead(n.id, user.id))
    );
  };

  const getCategoryIcon = (cat: AppNotification['category']) => {
    if (cat === 'holiday') return <Sparkles size={16} color="#fbbf24" />;
    if (cat === 'personal') return <Mail size={16} color="#34d399" />;
    return <Megaphone size={16} color="#34d399" />;
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-label="Bildirishnomalar"
        style={{
          position: 'relative',
          width: '40px',
          height: '40px',
          borderRadius: '12px',
          background: open ? 'rgba(52, 211, 153, 0.18)' : 'rgba(16, 24, 22, 0.9)',
          border: '1px solid rgba(148, 163, 184, 0.25)',
          color: '#f8fafc',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
        }}
      >
        <Bell size={19} color={unreadCount > 0 ? '#34d399' : '#cbd5e1'} />
        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-5px',
              right: '-5px',
              minWidth: '19px',
              height: '19px',
              padding: '0 5px',
              borderRadius: '999px',
              background: '#ef4444',
              color: '#fff',
              fontSize: '0.72rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 0 2px #090d0c',
            }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: '48px',
            width: '350px',
            maxWidth: 'calc(100vw - 28px)',
            maxHeight: '440px',
            display: 'flex',
            flexDirection: 'column',
            borderRadius: '16px',
            background: '#101816',
            border: '1px solid rgba(52, 211, 153, 0.35)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.65)',
            zIndex: 100,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '13px 16px',
              borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <strong style={{ fontSize: '0.95rem', color: '#f8fafc' }}>
              Bildirishnomalar ({unreadCount} yangi)
            </strong>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#34d399',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <CheckCheck size={14} /> O‘qildi
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div style={{ overflowY: 'auto', padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {items.length === 0 ? (
              <p className="muted-text" style={{ textAlign: 'center', padding: '28px 12px', margin: 0, fontSize: '0.88rem' }}>
                Hozircha bildirishnomalar yo‘q
              </p>
            ) : (
              items.map((n) => {
                const isRead = n.readBy?.includes(user.id);
                return (
                  <div
                    key={n.id}
                    onClick={() => handleMarkOneRead(n)}
                    style={{
                      padding: '11px 13px',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      background: isRead
                        ? 'rgba(16, 24, 22, 0.55)'
                        : 'rgba(52, 211, 153, 0.12)',
                      border: isRead
                        ? '1px solid rgba(148, 163, 184, 0.12)'
                        : '1px solid rgba(52, 211, 153, 0.35)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem', color: '#f8fafc' }}>
                        {getCategoryIcon(n.category)} {n.title}
                      </span>
                      {!isRead && (
                        <span
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: '#34d399',
                          }}
                        />
                      )}
                    </div>
                    <p style={{ margin: '0 0 6px', fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                      {n.message}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', color: '#64748b' }}>
                      <span>{n.targetType === 'single' ? 'Shaxsiy xabar' : 'Barcha o‘quvchilarga'}</span>
                      <span>{n.createdAt ? new Date(n.createdAt).toLocaleDateString() : ''}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}