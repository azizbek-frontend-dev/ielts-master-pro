'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BookOpen,
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { ConfirmationResult } from 'firebase/auth';
import { useAuthStore } from '@/store/useAuthStore';

type AuthMode = 'login' | 'register' | 'forgot';
type RecoveryChannel = 'email' | 'phone';

export default function LoginPage() {
  const router = useRouter();
  const {
    loginWithIdentifier,
    registerWithCredentials,
    loginWithGoogle,
    sendEmailPasswordReset,
    sendPhoneRecoveryCode,
    confirmPhoneAndResetPassword,
  } = useAuthStore();

  const [mode, setMode] = useState<AuthMode>('login');
  const [recoveryChannel, setRecoveryChannel] = useState<RecoveryChannel>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('+998');
  const [regPassword, setRegPassword] = useState('');

  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryPhone, setRecoveryPhone] = useState('+998');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [smsCode, setSmsCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError('');
    setInfoMsg('');
    setConfirmationResult(null);
    setSmsCode('');
  };

  const redirectByRole = (role: string) => {
    if (role === 'admin' || role === 'superadmin') {
      router.push('/admin');
    } else {
      router.push('/dashboard');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await loginWithIdentifier(identifier, password);
      redirectByRole(user.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login yoki parol noto‘g‘ri.');
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (regPassword.length < 6) {
      setError('Parol kamida 6 ta belgidan iborat bo‘lishi kerak.');
      return;
    }
    setBusy(true);
    try {
      const user = await registerWithCredentials({
        fullName,
        email: regEmail,
        phone: regPhone,
        password: regPassword,
      });
      redirectByRole(user.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ro‘yxatdan o‘tishda xatolik.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setBusy(true);
    try {
      const user = await loginWithGoogle();
      redirectByRole(user.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google orqali kirishda xatolik.');
    } finally {
      setBusy(false);
    }
  };

  const handleSendEmailReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setBusy(true);
    try {
      await sendEmailPasswordReset(recoveryEmail);
      setInfoMsg(
        `${recoveryEmail.trim()} pochtasiga parolni tiklash havolasi yuborildi! Pochtangizni (Spam papkasini ham) tekshiring.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Email yuborishda xatolik. Email manzilingiz to‘g‘riligini tekshiring.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSendSms = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setBusy(true);
    try {
      const conf = await sendPhoneRecoveryCode(recoveryPhone, 'recaptcha-container');
      setConfirmationResult(conf);
      setInfoMsg(`${recoveryPhone} raqamiga 6 xonali SMS kod yuborildi.`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'SMS yuborishda xatolik. Email orqali tiklash usulidan foydalaning.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmSms = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult) return;
    setError('');
    if (newPassword.length < 6) {
      setError('Yangi parol kamida 6 ta belgidan iborat bo‘lishi kerak.');
      return;
    }
    setBusy(true);
    try {
      const user = await confirmPhoneAndResetPassword(
        confirmationResult,
        smsCode,
        newPassword
      );
      redirectByRole(user.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SMS kod noto‘g‘ri.');
    } finally {
      setBusy(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '11px 14px 11px 38px',
    borderRadius: '11px',
    background: 'var(--bg-elevated, #14201d)',
    border: '1px solid var(--border-subtle, rgba(148, 163, 184, 0.22))',
    color: '#f8fafc',
    fontSize: '0.92rem',
    outline: 'none',
  };

  const iconStyle: React.CSSProperties = {
    position: 'absolute',
    left: '13px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#94a3b8',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-primary, #090d0c)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div id="recaptcha-container" />

      <div
        className="skill-card"
        style={{
          width: '100%',
          maxWidth: '440px',
          padding: '28px',
          borderRadius: '22px',
          border: '1px solid var(--border-accent, rgba(52, 211, 153, 0.3))',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '11px', textDecoration: 'none', color: '#f8fafc' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, var(--accent-primary, #059669), var(--accent-bright, #34d399))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
              }}
            >
              <BookOpen size={20} />
            </div>
            <div>
              <strong style={{ display: 'block', fontSize: '1.08rem' }}>IELTS Master AI</strong>
              <small style={{ color: 'var(--accent-bright, #34d399)', fontSize: '0.76rem' }}>
                Smart EdTech Platform
              </small>
            </div>
          </Link>

          <Link href="/" className="muted-text" style={{ fontSize: '0.82rem', textDecoration: 'none' }}>
            ← Bosh sahifa
          </Link>
        </div>

        {mode !== 'forgot' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px',
              padding: '5px',
              borderRadius: '12px',
              background: 'var(--bg-primary, #090d0c)',
              border: '1px solid var(--border-subtle)',
              marginBottom: '20px',
            }}
          >
            <button
              type="button"
              onClick={() => switchMode('login')}
              style={{
                padding: '9px',
                borderRadius: '9px',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                background: mode === 'login' ? 'var(--accent-primary, #059669)' : 'transparent',
                color: mode === 'login' ? '#fff' : '#94a3b8',
              }}
            >
              Kirish (Login)
            </button>

            <button
              type="button"
              onClick={() => switchMode('register')}
              style={{
                padding: '9px',
                borderRadius: '9px',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                background: mode === 'register' ? 'var(--accent-primary, #059669)' : 'transparent',
                color: mode === 'register' ? '#fff' : '#94a3b8',
              }}
            >
              Ro‘yxatdan o‘tish
            </button>
          </div>
        )}

        {error && (
          <div
            style={{
              padding: '11px 13px',
              borderRadius: '11px',
              background: 'rgba(244, 63, 94, 0.14)',
              border: '1px solid rgba(244, 63, 94, 0.45)',
              color: '#fda4af',
              fontSize: '0.84rem',
              marginBottom: '14px',
            }}
          >
            ⚠️ {error}
          </div>
        )}

        {infoMsg && (
          <div
            style={{
              padding: '11px 13px',
              borderRadius: '11px',
              background: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid rgba(52, 211, 153, 0.45)',
              color: '#6ee7b7',
              fontSize: '0.84rem',
              marginBottom: '14px',
            }}
          >
            <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
            {infoMsg}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
            <h2 style={{ margin: '0 0 2px', fontSize: '1.35rem' }}>Platformaga kirish</h2>
            <p className="muted-text" style={{ margin: '0 0 6px', fontSize: '0.85rem' }}>
              Email yoki telefon raqamingiz hamda parolingizni kiriting
            </p>

            <div style={{ position: 'relative' }}>
              <Mail size={16} style={iconStyle} />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Email yoki telefon (+998901234567)"
                required
                style={inputStyle}
              />
            </div>

            <div style={{ position: 'relative' }}>
              <Lock size={16} style={iconStyle} />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Parolingiz"
                required
                style={{ ...inputStyle, paddingRight: '40px' }}
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                style={{
                  position: 'absolute',
                  right: '11px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                }}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--accent-bright, #34d399)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Login yoki parolni unutdingizmi?
              </button>
            </div>

            <button
              type="submit"
              className="btn btn--primary"
              disabled={busy}
              style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '0.95rem' }}
            >
              {busy ? 'Tekshirilmoqda...' : 'Tizimga kirish'}
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{ margin: '0 0 2px', fontSize: '1.35rem' }}>Yangi akkaunt yaratish</h2>
            <p className="muted-text" style={{ margin: '0 0 4px', fontSize: '0.84rem' }}>
              Email va telefon raqamingiz akkauntni tiklash uchun saqlanadi
            </p>

            <div style={{ position: 'relative' }}>
              <UserIcon size={16} style={iconStyle} />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ism va familiyangiz"
                required
                style={inputStyle}
              />
            </div>

            <div style={{ position: 'relative' }}>
              <Phone size={16} style={iconStyle} />
              <input
                type="tel"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
                required
                style={inputStyle}
              />
            </div>

            <div style={{ position: 'relative' }}>
              <Mail size={16} style={iconStyle} />
              <input
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="Email manzilingiz (login)"
                required
                style={inputStyle}
              />
            </div>

            <div style={{ position: 'relative' }}>
              <Lock size={16} style={iconStyle} />
              <input
                type={showPass ? 'text' : 'password'}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Parol o‘ylab toping (kamida 6 belgi)"
                required
                style={inputStyle}
              />
            </div>

            <button
              type="submit"
              className="btn btn--primary"
              disabled={busy}
              style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '0.95rem' }}
            >
              {busy ? 'Yaratilmoqda...' : 'Ro‘yxatdan o‘tish'}
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <div>
            <button
              type="button"
              onClick={() => switchMode('login')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'none',
                border: 'none',
                color: 'var(--accent-bright, #34d399)',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
                marginBottom: '12px',
                padding: 0,
              }}
            >
              <ArrowLeft size={15} /> Kirish oynasiga qaytish
            </button>

            <h2 style={{ margin: '0 0 6px', fontSize: '1.3rem' }}>Parolni qayta tiklash</h2>
            <p className="muted-text" style={{ margin: '0 0 14px', fontSize: '0.84rem' }}>
              Tiklash usulini tanlang: Email pochtangizga havola orqali yoki telefon raqamga SMS kod orqali.
            </p>

            {/* TIKLASH USULINI TANLASH (EMAIL / TELEFON) */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '6px',
                padding: '4px',
                borderRadius: '11px',
                background: 'var(--bg-primary, #090d0c)',
                border: '1px solid var(--border-subtle)',
                marginBottom: '14px',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setRecoveryChannel('email');
                  setError('');
                  setInfoMsg('');
                }}
                style={{
                  padding: '8px',
                  borderRadius: '8px',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  background: recoveryChannel === 'email' ? 'var(--accent-primary, #059669)' : 'transparent',
                  color: recoveryChannel === 'email' ? '#fff' : '#94a3b8',
                }}
              >
                <Mail size={14} /> Email orqali
              </button>

              <button
                type="button"
                onClick={() => {
                  setRecoveryChannel('phone');
                  setError('');
                  setInfoMsg('');
                }}
                style={{
                  padding: '8px',
                  borderRadius: '8px',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  background: recoveryChannel === 'phone' ? 'var(--accent-primary, #059669)' : 'transparent',
                  color: recoveryChannel === 'phone' ? '#fff' : '#94a3b8',
                }}
              >
                <Phone size={14} /> SMS kod orqali
              </button>
            </div>

            {recoveryChannel === 'email' ? (
              <form onSubmit={handleSendEmailReset} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={iconStyle} />
                  <input
                    type="email"
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    placeholder="Ro‘yxatdan o‘tgan email manzilingiz"
                    required
                    style={inputStyle}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={busy}
                  style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
                >
                  {busy ? 'Yuborilmoqda...' : 'Emailga tiklash havolasini yuborish'}
                </button>
              </form>
            ) : !confirmationResult ? (
              <form onSubmit={handleSendSms} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={iconStyle} />
                  <input
                    type="tel"
                    value={recoveryPhone}
                    onChange={(e) => setRecoveryPhone(e.target.value)}
                    placeholder="+998 90 123 45 67"
                    required
                    style={inputStyle}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={busy}
                  style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
                >
                  {busy ? 'SMS yuborilmoqda...' : 'SMS kod yuborish'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleConfirmSms} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ position: 'relative' }}>
                  <KeyRound size={16} style={iconStyle} />
                  <input
                    type="text"
                    value={smsCode}
                    onChange={(e) => setSmsCode(e.target.value)}
                    placeholder="Telefonga kelgan 6 xonali kod"
                    maxLength={6}
                    required
                    style={inputStyle}
                  />
                </div>

                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={iconStyle} />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Yangi parol kiriting (kamida 6 belgi)"
                    required
                    style={inputStyle}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={busy}
                  style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
                >
                  {busy ? 'Tasdiqlanmoqda...' : 'Tasdiqlash va kirish'}
                </button>
              </form>
            )}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            margin: '18px 0',
            color: '#64748b',
            fontSize: '0.78rem',
          }}
        >
          <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
          <span>yoki</span>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={busy}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '12px',
            background: '#ffffff',
            color: '#0f172a',
            border: 'none',
            fontWeight: 700,
            fontSize: '0.94rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
          }}
        >
          <span>G</span>
          <span>Google orqali davom etish</span>
        </button>

        <div
          style={{
            marginTop: '16px',
            textAlign: 'center',
            fontSize: '0.78rem',
            color: '#94a3b8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <ShieldCheck size={14} style={{ color: 'var(--accent-bright, #34d399)' }} />
          <span>RBAC (User / Admin) & Email / SMS himoyasi bilan ta’minlangan</span>
        </div>
      </div>
    </div>
  );
}
