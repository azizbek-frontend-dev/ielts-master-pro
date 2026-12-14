'use client';

import React, { useEffect, useState } from 'react';
import {
  collection,
  onSnapshot,
  doc,
  deleteDoc,
  setDoc,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import {
  Search,
  Ban,
  CheckCircle2,
  GraduationCap,
  Flame,
  Trophy,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { db } from '@/services/firebase/firebaseClient';
import { useAuthStore } from '@/store/useAuthStore';
import { services } from '@/services/serviceProvider';
import type { AppUser, UserRole, ProficiencyLevel } from '@/types/domain';

const LEVELS: { id: ProficiencyLevel; label: string; badge: string }[] = [
  { id: 'elementary', label: 'Elementary', badge: 'A2' },
  { id: 'pre-intermediate', label: 'Pre-Intermediate', badge: 'B1' },
  { id: 'intermediate', label: 'Intermediate', badge: 'B1+' },
  { id: 'upper-intermediate', label: 'Upper-Intermediate', badge: 'B2' },
  { id: 'advanced', label: 'Advanced', badge: 'C1' },
];

export default function AdminUsersManagementPage() {
  const { user: currentAdmin } = useAuthStore();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<ProficiencyLevel | 'all'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [userToDelete, setUserToDelete] = useState<AppUser | null>(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }) as AppUser)
          .filter((u) => Boolean(u.email || u.phone))
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setUsers(list);
        setLoading(false);
      },
      (err) => {
        console.error('Userlarni yuklashda xatolik:', err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const handleRoleChange = async (targetUser: AppUser, nextRole: UserRole) => {
    setBusyId(targetUser.id);
    setActionError('');
    try {
      await services.admin.updateUserRole(targetUser.id, nextRole);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Rolni o‘zgartirishda xatolik.');
    } finally {
      setBusyId(null);
    }
  };

  const handleLevelChange = async (targetUser: AppUser, nextLevel: ProficiencyLevel) => {
    setBusyId(targetUser.id);
    setActionError('');
    try {
      await setDoc(doc(db, 'users', targetUser.id), { currentLevel: nextLevel }, { merge: true });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Darajani o‘zgartirishda xatolik.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleBlock = async (targetUser: AppUser) => {
    setBusyId(targetUser.id);
    setActionError('');
    try {
      await services.admin.toggleUserBlock(targetUser.id, !targetUser.isBlocked);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Holatni o‘zgartirishda xatolik.');
    } finally {
      setBusyId(null);
    }
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    const target = userToDelete;
    setBusyId(target.id);
    setActionError('');

    try {
      // 1. Foydalanuvchi profilini o'chirish
      await deleteDoc(doc(db, 'users', target.id));

      // 2. Unga tegishli activityLogs yozuvlarini ham tozalash
      try {
        const logsQ = query(collection(db, 'activityLogs'), where('userId', '==', target.id));
        const logsSnap = await getDocs(logsQ);
        await Promise.all(logsSnap.docs.map((d) => deleteDoc(d.ref)));
      } catch {
        // Loglar bo'lmasa yoki ruxsat cheklangan bo'lsa davom etamiz
      }

      setUserToDelete(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Userni o‘chirishda xatolik. Firestore Rules da users uchun delete ruxsati yoqilganini tekshiring.'
      );
      setUserToDelete(null);
    } finally {
      setBusyId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesLevel = levelFilter === 'all' || (u.currentLevel || 'elementary') === levelFilter;
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (u.fullName || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.phone || '').toLowerCase().includes(q);
    return matchesLevel && matchesSearch;
  });

  const isSuperAdmin = currentAdmin?.role === 'superadmin';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* O'CHIRISHNI TASDIQLASH MODALI */}
      {userToDelete && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(6px)',
            zIndex: 120,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            className="skill-card"
            style={{
              width: '100%',
              maxWidth: '430px',
              padding: '24px',
              borderRadius: '20px',
              border: '1px solid rgba(244, 63, 94, 0.45)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#fda4af', marginBottom: '12px' }}>
              <AlertTriangle size={22} />
              <h3 style={{ margin: 0, color: '#f8fafc' }}>Foydalanuvchini o‘chirish</h3>
            </div>

            <p className="muted-text" style={{ margin: '0 0 18px', lineHeight: 1.55 }}>
              Rostdan ham <strong style={{ color: '#f8fafc' }}>{userToDelete.fullName}</strong> (
              {userToDelete.email || userToDelete.phone}) foydalanuvchisini va uning barcha o‘quv natijalarini tizimdan
              butunlay o‘chirib tashlamoqchimisiz? Bu amalni ortga qaytarib bo‘lmaydi.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                className="btn btn--secondary"
                disabled={busyId === userToDelete.id}
                onClick={() => setUserToDelete(null)}
              >
                Bekor qilish
              </button>

              <button
                type="button"
                disabled={busyId === userToDelete.id}
                onClick={confirmDeleteUser}
                style={{
                  padding: '10px 16px',
                  borderRadius: '11px',
                  background: '#e11d48',
                  border: '1px solid #fb7185',
                  color: '#fff',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Trash2 size={15} />
                {busyId === userToDelete.id ? 'O‘chirilmoqda...' : 'Ha, butunlay o‘chirish'}
              </button>
            </div>
          </div>
        </div>
      )}

      {actionError && (
        <div
          className="skill-card"
          style={{ border: '1px solid rgba(244, 63, 94, 0.5)', color: '#fda4af' }}
        >
          ⚠️ {actionError}
        </div>
      )}

      {/* 1. DARAJALAR KESIMIDA REAL-TIME STATISTIKA KARTALARI */}
      <div className="skill-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
          <div>
            <h2 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GraduationCap size={21} style={{ color: 'var(--accent-bright)' }} /> O‘quvchilar Darajalari & Boshqaruv
            </h2>
            <p className="muted-text" style={{ margin: 0 }}>
              Foydalanuvchilar darajasi, roli, bloklash va o‘chirish boshqaruvi
            </p>
          </div>
          <span className="badge--level">● Jonli kuzatuv ({users.length} ta user)</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', gap: '10px' }}>
          <button
            type="button"
            onClick={() => setLevelFilter('all')}
            style={{
              textAlign: 'left',
              padding: '12px 14px',
              borderRadius: '12px',
              background: levelFilter === 'all' ? 'var(--accent-soft)' : 'var(--bg-elevated)',
              border: levelFilter === 'all' ? '1px solid var(--border-accent)' : '1px solid var(--border-subtle)',
              color: '#f8fafc',
              cursor: 'pointer',
            }}
          >
            <small className="muted-text" style={{ display: 'block' }}>Barcha darajalar</small>
            <strong style={{ fontSize: '1.35rem', color: 'var(--accent-bright)' }}>{users.length} ta</strong>
          </button>

          {LEVELS.map((lvl) => {
            const count = users.filter((u) => (u.currentLevel || 'elementary') === lvl.id).length;
            const active = levelFilter === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setLevelFilter(active ? 'all' : lvl.id)}
                style={{
                  textAlign: 'left',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  background: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                  border: active ? '1px solid var(--border-accent)' : '1px solid var(--border-subtle)',
                  color: '#f8fafc',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <small className="muted-text">{lvl.label}</small>
                  <span style={{ fontSize: '0.72rem', color: 'var(--accent-bright)', fontWeight: 700 }}>
                    {lvl.badge}
                  </span>
                </div>
                <strong style={{ fontSize: '1.35rem' }}>{count} ta</strong>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. QIDIRUV VA FOYDALANUVCHILAR JADVALI */}
      <div className="skill-card">
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
          <div style={{ position: 'relative', flex: '1 1 280px' }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ism, email yoki telefon raqami bo‘yicha qidirish..."
              style={{
                width: '100%',
                padding: '10px 14px 10px 36px',
                borderRadius: '10px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                color: '#f8fafc',
              }}
            />
          </div>
        </div>

        {loading ? (
          <p className="muted-text">Foydalanuvchilar yuklanmoqda...</p>
        ) : filteredUsers.length === 0 ? (
          <p className="muted-text">Ushbu filtr bo‘yicha foydalanuvchilar topilmadi.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {filteredUsers.map((u) => {
              const currentLvl = u.currentLevel || 'elementary';
              const isSelf = u.id === currentAdmin?.id;
              const canManageTarget =
                !isSelf &&
                u.role !== 'superadmin' &&
                (isSuperAdmin || u.role === 'user');

              return (
                <div
                  key={u.id}
                  style={{
                    padding: '14px 16px',
                    borderRadius: '14px',
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '14px',
                    opacity: u.isBlocked ? 0.65 : 1,
                  }}
                >
                  {/* USER MA'LUMOTLARI */}
                  <div style={{ minWidth: '220px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <strong style={{ fontSize: '0.98rem', color: '#f8fafc' }}>{u.fullName}</strong>
                      <span className="badge--level" style={{ fontSize: '0.72rem', textTransform: 'uppercase' }}>
                        {u.role}
                      </span>
                      {u.isBlocked && (
                        <span style={{ fontSize: '0.72rem', color: '#fda4af', fontWeight: 700 }}>
                          • BLOKLANGAN
                        </span>
                      )}
                    </div>

                    <small className="muted-text" style={{ display: 'block', marginBottom: '6px' }}>
                      {u.email} {u.phone ? `• ${u.phone}` : ''}
                    </small>

                    <div style={{ display: 'flex', gap: '12px', fontSize: '0.78rem', color: '#94a3b8' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Flame size={13} color="#f59e0b" /> Streak: {u.stats?.streakDays || 1} kun
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Trophy size={13} style={{ color: 'var(--accent-bright)' }} /> Mashqlar: {u.stats?.totalCompleted || 0} ta
                      </span>
                    </div>
                  </div>

                  {/* BOSHQARUV TUGMALARI */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <div>
                      <small style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8', marginBottom: '3px' }}>
                        Ingliz tili darajasi:
                      </small>
                      <select
                        value={currentLvl}
                        disabled={busyId === u.id}
                        onChange={(e) => handleLevelChange(u, e.target.value as ProficiencyLevel)}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '10px',
                          background: 'var(--bg-primary)',
                          border: '1px solid var(--border-accent)',
                          color: 'var(--accent-bright)',
                          fontWeight: 600,
                          fontSize: '0.84rem',
                        }}
                      >
                        {LEVELS.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.label} ({l.badge})
                          </option>
                        ))}
                      </select>
                    </div>

                    {isSuperAdmin && !isSelf && (
                      <div>
                        <small style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8', marginBottom: '3px' }}>
                          Tizimdagi roli:
                        </small>
                        <select
                          value={u.role}
                          disabled={busyId === u.id}
                          onChange={(e) => handleRoleChange(u, e.target.value as UserRole)}
                          style={{
                            padding: '8px 12px',
                            borderRadius: '10px',
                            background: 'var(--bg-primary)',
                            border: '1px solid var(--border-subtle)',
                            color: '#f8fafc',
                            fontSize: '0.84rem',
                          }}
                        >
                          <option value="user">User (O‘quvchi)</option>
                          <option value="admin">Admin</option>
                          <option value="superadmin">Superadmin</option>
                        </select>
                      </div>
                    )}

                    {canManageTarget && (
                      <>
                        <button
                          type="button"
                          className="btn btn--secondary"
                          disabled={busyId === u.id}
                          onClick={() => handleToggleBlock(u)}
                          style={{ marginTop: '14px', padding: '8px 12px', fontSize: '0.82rem' }}
                        >
                          {u.isBlocked ? (
                            <>
                              <CheckCircle2 size={15} color="#34d399" /> Blokdan ochish
                            </>
                          ) : (
                            <>
                              <Ban size={15} color="#fbbf24" /> Bloklash
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => setUserToDelete(u)}
                          title="Foydalanuvchini butunlay o‘chirish"
                          style={{
                            marginTop: '14px',
                            padding: '8px 12px',
                            borderRadius: '10px',
                            background: 'rgba(244, 63, 94, 0.12)',
                            border: '1px solid rgba(244, 63, 94, 0.35)',
                            color: '#fda4af',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <Trash2 size={15} /> O‘chirish
                        </button>
                      </>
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
