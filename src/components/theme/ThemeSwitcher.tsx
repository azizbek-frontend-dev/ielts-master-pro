'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Palette, Check } from 'lucide-react';

export type AppThemeId = 'emerald' | 'ocean' | 'violet' | 'amber';

export const THEME_OPTIONS: {
  id: AppThemeId;
  name: string;
  swatch: string;
  ring: string;
}[] = [
  { id: 'emerald', name: 'Emerald Yashil', swatch: '#10b981', ring: 'rgba(16, 185, 129, 0.35)' },
  { id: 'ocean', name: 'Ocean Ko‘k', swatch: '#38bdf8', ring: 'rgba(56, 189, 248, 0.35)' },
  { id: 'violet', name: 'Royal Binafsha', swatch: '#8b5cf6', ring: 'rgba(139, 92, 246, 0.35)' },
  { id: 'amber', name: 'Sunset Oltin', swatch: '#f59e0b', ring: 'rgba(245, 158, 11, 0.35)' },
];

const STORAGE_KEY = 'ielts_master_theme';

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<AppThemeId>('emerald');
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const saved = (typeof window !== 'undefined'
      ? localStorage.getItem(STORAGE_KEY)
      : null) as AppThemeId | null;
    const valid = THEME_OPTIONS.some((t) => t.id === saved) ? saved! : 'emerald';
    setTheme(valid);
    document.documentElement.setAttribute('data-theme', valid);
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const selectTheme = (id: AppThemeId) => {
    setTheme(id);
    document.documentElement.setAttribute('data-theme', id);
    localStorage.setItem(STORAGE_KEY, id);
    setOpen(false);
  };

  const activeOpt = THEME_OPTIONS.find((t) => t.id === theme) || THEME_OPTIONS[0];

  return (
    <div ref={boxRef} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-label="Rang mavzusini tanlash"
        title="Platforma rangini o‘zgartirish"
        style={{
          height: '40px',
          padding: '0 12px',
          borderRadius: '12px',
          background: 'var(--bg-elevated, rgba(16, 24, 22, 0.92))',
          border: '1px solid var(--border-accent, rgba(52, 211, 153, 0.3))',
          color: 'var(--text-main, #f8fafc)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          fontSize: '0.82rem',
          fontWeight: 600,
        }}
      >
        <span
          style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: activeOpt.swatch,
            boxShadow: `0 0 8px ${activeOpt.swatch}`,
          }}
        />
        <Palette size={16} style={{ color: 'var(--accent-bright, #34d399)' }} />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: '48px',
            width: '215px',
            padding: '10px',
            borderRadius: '14px',
            background: 'var(--bg-surface, #101816)',
            border: '1px solid var(--border-accent, rgba(52, 211, 153, 0.35))',
            boxShadow: '0 18px 45px rgba(0, 0, 0, 0.65)',
            zIndex: 110,
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          <div
            style={{
              fontSize: '0.73rem',
              fontWeight: 700,
              color: '#94a3b8',
              padding: '2px 6px 4px',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Rang uslubini tanlang
          </div>

          {THEME_OPTIONS.map((opt) => {
            const isSelected = opt.id === theme;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => selectTheme(opt.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 10px',
                  borderRadius: '10px',
                  border: isSelected
                    ? `1px solid ${opt.swatch}`
                    : '1px solid transparent',
                  background: isSelected ? opt.ring : 'rgba(255, 255, 255, 0.03)',
                  color: '#f8fafc',
                  fontSize: '0.85rem',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                  <span
                    style={{
                      width: '14px',
                      height: '14px',
                      borderRadius: '50%',
                      background: opt.swatch,
                      boxShadow: `0 0 8px ${opt.swatch}`,
                    }}
                  />
                  {opt.name}
                </span>
                {isSelected && <Check size={15} color={opt.swatch} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
