
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    BookOpen,
    Sparkles,
    ArrowRight,
    LogIn,
    Volume2,
    RotateCw,
    Headphones,
    PenTool,
    Mic,
    Bot,
    Flame,
    CheckCircle2,
    XCircle,
    Trophy,
    ChevronDown,
    Zap,
    Layers,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

const LIVE_DEMOS = {
    elementary: {
        label: 'Elementary (A2)',
        band: 'Band 4.5',
        uz: 'Men har kuni yangi inglizcha so‘zlarni o‘rganaman.',
        en: 'I learn new English words every single day.',
        formula: 'Subject + V1 (Present Simple)',
    },
    intermediate: {
        label: 'Intermediate (B1+)',
        band: 'Band 6.0',
        uz: 'Agar muntazam mashq qilsam, IELTS natijam albatta oshadi.',
        en: 'If I practice consistently, my IELTS score will definitely improve.',
        formula: 'If + Present Simple, will + V1',
    },
    advanced: {
        label: 'Advanced (C1)',
        band: 'Band 8.0',
        uz: 'Sun’iy intellekt zamonaviy ta’lim tizimini tubdan o‘zgartirmoqda.',
        en: 'Artificial intelligence is fundamentally transforming modern education.',
        formula: 'Adv + Present Continuous (Academic)',
    },
};

const MINI_QUIZ = [
    {
        q: '1. She _____ in London since 2022.',
        options: ['lives', 'has lived', 'is living'],
        correct: 1,
        exp: '“Since 2022” bilan Present Perfect (has lived) ishlatiladi.',
    },
    {
        q: '2. Akademik Writing uchun qaysi so‘z kuchliroq (Band 7.5+)?',
        options: ['very big problem', 'significant challenge', 'bad thing'],
        correct: 1,
        exp: '“Significant challenge” akademik uslubga mos.',
    },
    {
        q: '3. If I _____ you, I would start preparing today.',
        options: ['was', 'am', 'were'],
        correct: 2,
        exp: 'Second Conditional’da barcha shaxslar uchun “were” ishlatiladi.',
    },
];

const MODULE_PREVIEWS = {
    reading: {
        title: 'Academic Reading Lab',
        badge: 'True / False / Not Given',
        desc: 'IELTS imtihoni darajasidagi matnlar va har bir savolning nega to‘g‘ri yoki noto‘g‘ri ekanligini tushuntiruvchi AI tahlil.',
        sampleTitle: 'The Future of Urban Vertical Farming',
        sampleBody:
            'As global urban populations surge, vertical farming offers a sustainable solution by reducing water consumption by up to 95% compared to traditional agriculture...',
    },
    listening: {
        title: 'British Listening Studio',
        badge: 'UK Accent • 0.8x / 1.0x',
        desc: 'Britaniya talaffuzidagi dialog va ma’ruzalarni tinglang, qiyin joylarini sekinlashtiring va transkript bilan solishtiring.',
        sampleTitle: 'Section 3: University Research Discussion',
        sampleBody: '“Good morning, Professor. I have compiled the initial survey data from 300 respondents...”',
    },
    writing: {
        title: 'IELTS Writing Examiner',
        badge: '4 ta Mezon Bo‘yicha Baho',
        desc: 'Task 1 va Task 2 insholaringizni Task Response, Coherence, Lexical Resource va Grammar bo‘yicha soniyalar ichida baholang.',
        sampleTitle: 'Examiner Feedback • Band 7.5',
        sampleBody: '✓ Kuchli kirish qismi va aniq pozitsiya. Tavsiya: “moreover” o‘rniga “furthermore” dan foydalaning.',
    },
    speaking: {
        title: 'Speaking AI Simulator',
        badge: 'Part 1 • Part 2 • Part 3',
        desc: 'Mikrofonga gapiring — AI nutqingizni matnga aylantiradi, grammatik xatolarni tuzatadi va Band 8.0 javob namunasini beradi.',
        sampleTitle: 'Cue Card: Describe a skill you learned recently',
        sampleBody: 'Sizning javobingiz: “I started learning coding...” → Band 7.5 Upgrade: “I embarked on mastering software development...”',
    },
    chat: {
        title: '24/7 Shaxsiy AI Tutor',
        badge: 'O‘zbekcha + Inglizcha',
        desc: 'Tushunmagan istalgan qoidangizni so‘rang yoki AI bilan xuddi chet ellik do‘stingizdek jonli suhbat quring.',
        sampleTitle: 'AI Tutor Suhbat',
        sampleBody: 'User: “Affect va Effect farqi nima?” → AI: “Affect — fe’l (ta’sir qilmoq), Effect — ot (natija/ta’sir)...”',
    },
};

const FAQ_ITEMS = [
    {
        q: 'Ingliz tilini noldan (Elementary) boshlasam ham bo‘ladimi?',
        a: 'Ha! Platformada 5 ta alohida daraja bor. Elementary darajasini tanlasangiz, barcha qoidalar o‘zbek tilida sodda misollar bilan tushuntiriladi.',
    },
    {
        q: 'O‘zim xohlagan mavzuda dars yarata olamanmi?',
        a: 'Albatta. “Ixtiyoriy mavzu yaratish” bo‘limiga istalgan nom yozsangiz (masalan: IT, Sayohat yoki Present Perfect), AI sizning darajangizga mos qoida va mashqlar tuzib beradi.',
    },
    {
        q: 'Natijalarim va o‘rgangan so‘zlarim saqlanib qoladimi?',
        a: 'Ha, Google akkauntingiz bilan kirganingizda barcha mavzular, 3D kartochkalar, xatolar banki va Band statistikangiz bulutda doimiy saqlanadi.',
    },
];

export default function LandingPage() {
    const { user } = useAuthStore();
    const [demoKey, setDemoKey] = useState<'elementary' | 'intermediate' | 'advanced'>('intermediate');
    const [typedEn, setTypedEn] = useState('');
    const [activeModule, setActiveModule] = useState<keyof typeof MODULE_PREVIEWS>('reading');
    const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
    const [dailyMinutes, setDailyMinutes] = useState<number>(45);
    const [cardFlipped, setCardFlipped] = useState<boolean>(false);
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const dashboardHref =
        user?.role === 'admin' || user?.role === 'superadmin' ? '/admin' : '/dashboard';

    const currentDemo = LIVE_DEMOS[demoKey];
    const estimatedMonths = Math.max(2, Math.round(180 / dailyMinutes));

    // Typewriter animatsiyasi
    useEffect(() => {
        setTypedEn('');
        let idx = 0;
        const full = currentDemo.en;
        const timer = setInterval(() => {
            idx += 1;
            setTypedEn(full.slice(0, idx));
            if (idx >= full.length) clearInterval(timer);
        }, 24);
        return () => clearInterval(timer);
    }, [currentDemo.en]);

    const speakText = (text: string, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text);
            u.lang = 'en-GB';
            u.rate = 0.92;
            window.speechSynthesis.speak(u);
        }
    };

    const correctQuizCount = MINI_QUIZ.filter((item, idx) => quizAnswers[idx] === item.correct).length;

    return (
        <div className="saas-bg-wrapper" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* AMBIENT GLOW ORBS */}
            <div
                className="glow-orb"
                style={{ width: '360px', height: '360px', background: 'rgba(5, 150, 105,0.22)', top: '40px', left: '-80px' }}
            />
            <div
                className="glow-orb"
                style={{ width: '340px', height: '340px', background: 'rgba(16, 185, 129,0.18)', top: '420px', right: '-90px', animationDelay: '3s' }}
            />

            {/* STICKY HEADER */}
            <header
                style={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 50,
                    background: 'rgba(6, 11, 25, 0.82)',
                    backdropFilter: 'blur(18px)',
                    borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
                }}
            >
                <div
                    style={{
                        maxWidth: '1200px',
                        margin: '0 auto',
                        padding: '14px 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '16px',
                    }}
                >
                    <Link
                        href="/"
                        style={{ display: 'flex', alignItems: 'center', gap: '11px', textDecoration: 'none', color: '#f8fafc' }}
                    >
                        <div
                            style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                background: 'linear-gradient(135deg, #059669, #34d399)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 6px 20px rgba(5, 150, 105, 0.4)',
                            }}
                        >
                            <BookOpen size={21} color="#fff" />
                        </div>
                        <div>
                            <strong style={{ display: 'block', fontSize: '1.08rem', lineHeight: 1.2 }}>IELTS Master AI</strong>
                            <small style={{ color: '#34d399', fontSize: '0.73rem' }}>Smart EdTech Platform</small>
                        </div>
                    </Link>

                    <nav style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <a href="#modules" style={{ color: '#cbd5e1', textDecoration: 'none', fontSize: '0.9rem' }}>
                            Modullar
                        </a>
                        <a href="#quiz" style={{ color: '#cbd5e1', textDecoration: 'none', fontSize: '0.9rem' }}>
                            Mini-Test
                        </a>
                        <a href="#faq" style={{ color: '#cbd5e1', textDecoration: 'none', fontSize: '0.9rem' }}>
                            Savollar
                        </a>
                        <Link href={user ? dashboardHref : '/login'} className="btn btn--primary">
                            <LogIn size={16} /> {user ? 'Kabinetga kirish' : 'Kirish'}
                        </Link>
                    </nav>
                </div>
            </header>

            {/* HERO SECTION */}
            <section
                style={{
                    position: 'relative',
                    zIndex: 1,
                    maxWidth: '1200px',
                    width: '100%',
                    margin: '0 auto',
                    padding: '52px 24px 48px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))',
                    gap: '38px',
                    alignItems: 'center',
                }}
            >
                <div className="anim-fade-up">
                    <span className="badge--level" style={{ marginBottom: '16px', padding: '6px 14px' }}>
                        <Sparkles size={14} /> Next-Gen AI IELTS Akademiyasi
                    </span>

                    <h1
                        style={{
                            fontSize: 'clamp(2.2rem, 4.4vw, 3.45rem)',
                            fontWeight: 800,
                            lineHeight: 1.13,
                            margin: '0 0 18px',
                        }}
                    >
                        Ingliz tilini <span style={{ color: '#34d399' }}>jonli AI</span> bilan Band 7.0+ darajasiga olib chiqing
                    </h1>

                    <p className="muted-text" style={{ fontSize: '1.04rem', marginBottom: '28px', maxWidth: '510px', lineHeight: 1.7 }}>
                        Zero zerikarli darslar! Darajangizni tanlang — AI sizga mos mavzu, audio mashqlar, 3D
                        kartochkalar va real IELTS imtihoni bahosini 1 soniyada taqdim etadi.
                    </p>

                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '26px' }}>
                        <Link
                            href={user ? dashboardHref : '/login'}
                            className="btn btn--primary anim-glow"
                            style={{ padding: '14px 28px', fontSize: '0.98rem' }}
                        >
                            {user ? 'O‘qishni davom ettirish' : 'Bepul boshlash'} <ArrowRight size={18} />
                        </Link>
                        <a href="#quiz" className="btn btn--secondary" style={{ padding: '14px 22px' }}>
                            <Zap size={16} color="#f59e0b" /> Darajani tekshirish
                        </a>
                    </div>

                    <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                        <div>
                            <strong style={{ fontSize: '1.25rem', color: '#f8fafc' }}>5 ta</strong>
                            <small className="muted-text" style={{ display: 'block' }}>O‘quv darajasi</small>
                        </div>
                        <div>
                            <strong style={{ fontSize: '1.25rem', color: '#34d399' }}>7 ta</strong>
                            <small className="muted-text" style={{ display: 'block' }}>AI O‘quv moduli</small>
                        </div>
                        <div>
                            <strong style={{ fontSize: '1.25rem', color: '#34d399' }}>24/7</strong>
                            <small className="muted-text" style={{ display: 'block' }}>Shaxsiy AI Tutor</small>
                        </div>
                    </div>
                </div>

                {/* JONLI TYPEWRITER AI SANDBOX */}
                <div className="skill-card anim-float" style={{ border: '1px solid rgba(52, 211, 153, 0.36)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <small style={{ color: '#34d399', fontWeight: 700, letterSpacing: '0.05em' }}>
                            JONLI AI GENERATOR — DARAJANI TANLANG:
                        </small>
                        <span className="badge--level">{currentDemo.band}</span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                        {(Object.keys(LIVE_DEMOS) as Array<keyof typeof LIVE_DEMOS>).map((k) => (
                            <button
                                key={k}
                                type="button"
                                className={`btn ${demoKey === k ? 'btn--primary' : 'btn--secondary'}`}
                                style={{ padding: '7px 13px', fontSize: '0.82rem' }}
                                onClick={() => setDemoKey(k)}
                            >
                                {LIVE_DEMOS[k].label}
                            </button>
                        ))}
                    </div>

                    <div
                        style={{
                            background: 'rgba(11, 17, 15, 0.88)',
                            borderRadius: '16px',
                            padding: '18px',
                            border: '1px solid rgba(148, 163, 184, 0.16)',
                        }}
                    >
                        <small className="muted-text">O‘zbekcha vazifa:</small>
                        <p style={{ margin: '4px 0 14px', fontWeight: 600 }}>{currentDemo.uz}</p>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                            <div style={{ minHeight: '54px' }}>
                                <small style={{ color: '#34d399', fontWeight: 600 }}>AI Tarjima (Jonli):</small>
                                <p style={{ margin: '4px 0 0', fontWeight: 700, color: '#f8fafc', fontSize: '1.05rem' }}>
                                    “{typedEn}
                                    <span style={{ color: '#34d399' }}>|</span>”
                                </p>
                            </div>
                            <button
                                type="button"
                                className="btn btn--secondary"
                                style={{ padding: '10px' }}
                                onClick={() => speakText(currentDemo.en)}
                                title="Britaniya talaffuzida tinglash"
                            >
                                <Volume2 size={18} color="#34d399" />
                            </button>
                        </div>
                    </div>

                    <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <code style={{ fontSize: '0.78rem', color: '#6ee7b7', background: 'rgba(16, 24, 22,0.9)', padding: '4px 10px', borderRadius: '8px' }}>
                            {currentDemo.formula}
                        </code>
                        <small style={{ color: '#94a3b8' }}>🔊 Ovozli talaffuz faol</small>
                    </div>
                </div>
            </section>

            {/* HARAKATLANUVCHI MAVZULAR LENTASI (MARQUEE) */}
            <div className="marquee-strip">
                <div className="marquee-track">
                    {[
                        '🎯 IELTS Band 7.0+ Roadmap',
                        '🎧 British Accent Listening',
                        '✍️ Task 1 & Task 2 AI Examiner',
                        '🗣️ Speaking Part 1–3 Simulator',
                        '🃏 3D Spaced Repetition Flashcards',
                        '🤖 24/7 O‘zbekcha AI Tutor',
                        '📚 Elementary dan Advanced gacha',
                        '🎯 IELTS Band 7.0+ Roadmap',
                        '🎧 British Accent Listening',
                        '✍️ Task 1 & Task 2 AI Examiner',
                        '🗣️ Speaking Part 1–3 Simulator',
                        '🃏 3D Spaced Repetition Flashcards',
                    ].map((tag, idx) => (
                        <span key={idx} style={{ color: '#cbd5e1', fontSize: '0.88rem', fontWeight: 600 }}>
                            {tag}
                        </span>
                    ))}
                </div>
            </div>

            {/* INTERAKTIV 5 TA MODUL SHOWCASE */}
            <section id="modules" style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '60px 24px 36px' }}>
                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                    <h2 style={{ fontSize: '1.9rem', marginBottom: '8px' }}>Platforma Ichidagi Interaktiv Muhit</h2>
                    <p className="muted-text">Bo‘limlardan birini bosing va u qanday ishlashini jonli ko‘ring</p>
                </div>

                {/* Modul Tablari */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '24px' }}>
                    {[
                        { id: 'reading', label: 'Reading', icon: BookOpen },
                        { id: 'listening', label: 'Listening', icon: Headphones },
                        { id: 'writing', label: 'Writing', icon: PenTool },
                        { id: 'speaking', label: 'Speaking', icon: Mic },
                        { id: 'chat', label: 'AI Suhbat', icon: Bot },
                    ].map((tab) => {
                        const Icon = tab.icon;
                        const active = activeModule === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                className={`btn ${active ? 'btn--primary' : 'btn--secondary'}`}
                                onClick={() => setActiveModule(tab.id as keyof typeof MODULE_PREVIEWS)}
                                style={{ padding: '10px 18px' }}
                            >
                                <Icon size={17} /> {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Tanlangan Modul Maketi */}
                <div
                    className="skill-card landing-card-hover"
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                        gap: '24px',
                        alignItems: 'center',
                        border: '1px solid rgba(52, 211, 153, 0.28)',
                    }}
                >
                    <div>
                        <span className="badge--level" style={{ marginBottom: '12px' }}>
                            {MODULE_PREVIEWS[activeModule].badge}
                        </span>
                        <h3 style={{ fontSize: '1.45rem', margin: '0 0 10px' }}>{MODULE_PREVIEWS[activeModule].title}</h3>
                        <p className="muted-text" style={{ lineHeight: 1.7, marginBottom: '18px' }}>
                            {MODULE_PREVIEWS[activeModule].desc}
                        </p>
                        <Link href={user ? dashboardHref : '/login'} className="btn btn--primary">
                            Ushbu bo‘limni sinab ko‘rish <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div
                        style={{
                            background: 'rgba(11, 17, 15, 0.9)',
                            border: '1px solid rgba(148, 163, 184, 0.16)',
                            borderRadius: '16px',
                            padding: '20px',
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                            <strong style={{ color: '#34d399', fontSize: '0.92rem' }}>
                                {MODULE_PREVIEWS[activeModule].sampleTitle}
                            </strong>
                            {(activeModule === 'listening' || activeModule === 'speaking') && (
                                <div className="sound-wave">
                                    <span /><span /><span /><span /><span />
                                </div>
                            )}
                        </div>
                        <p style={{ margin: 0, color: '#e2e8f0', fontSize: '0.94rem', lineHeight: 1.65 }}>
                            {MODULE_PREVIEWS[activeModule].sampleBody}
                        </p>
                    </div>
                </div>
            </section>

            {/* JONLI MINI-TEST + 3D FLASHCARD + BAND KALKULYATOR */}
            <section id="quiz" style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '24px 24px 56px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '22px' }}>
                    {/* 1. Jonli 3-Savolli Mini-Test */}
                    <div className="skill-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Trophy size={19} color="#f59e0b" /> 30-Soniyalik IELTS Mini-Test
                            </h3>
                            <span className="badge--level">
                                {correctQuizCount} / {MINI_QUIZ.length}
                            </span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            {MINI_QUIZ.map((item, qIdx) => {
                                const chosen = quizAnswers[qIdx];
                                return (
                                    <div key={qIdx} style={{ paddingBottom: '10px', borderBottom: '1px solid rgba(148,163,184,0.1)' }}>
                                        <p style={{ margin: '0 0 8px', fontWeight: 600, fontSize: '0.9rem' }}>{item.q}</p>
                                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                            {item.options.map((opt, oIdx) => {
                                                let cls = 'quiz-opt';
                                                if (chosen !== undefined) {
                                                    if (oIdx === item.correct) cls += ' is-correct';
                                                    else if (oIdx === chosen) cls += ' is-wrong';
                                                }
                                                return (
                                                    <button
                                                        key={oIdx}
                                                        type="button"
                                                        className={cls}
                                                        style={{ width: 'auto', flex: '1 1 auto', padding: '7px 11px', fontSize: '0.82rem' }}
                                                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                                                    >
                                                        {opt}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {chosen !== undefined && (
                                            <small
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '5px',
                                                    marginTop: '6px',
                                                    color: chosen === item.correct ? '#34d399' : '#fda4af',
                                                }}
                                            >
                                                {chosen === item.correct ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                                                {item.exp}
                                            </small>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* 2. 3D Flashcard + Band Kalkulyator */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div className="demo-flip-wrap" onClick={() => setCardFlipped((p) => !p)}>
                            <div className={`demo-flip-inner ${cardFlipped ? 'flipped' : ''}`} style={{ minHeight: '200px' }}>
                                <div className="demo-flip-side">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span className="badge--level">
                                            <Layers size={13} /> 3D Lug‘at Kartasi (Bosing!)
                                        </span>
                                        <button
                                            type="button"
                                            className="btn btn--secondary"
                                            style={{ padding: '6px 10px' }}
                                            onClick={(e) => speakText('Ubiquitous', e)}
                                        >
                                            <Volume2 size={15} />
                                        </button>
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <h2 style={{ margin: '0 0 4px', fontSize: '1.9rem' }}>Ubiquitous</h2>
                                        <small style={{ color: '#34d399' }}>/juːˈbɪk.wɪ.təs/ • Band 8.0 Academic</small>
                                    </div>
                                    <small className="muted-text" style={{ textAlign: 'center' }}>
                                        <RotateCw size={13} /> Ma’nosini ko‘rish uchun kartani aylantiring
                                    </small>
                                </div>

                                <div className="demo-flip-side back">
                                    <strong style={{ color: '#34d399', fontSize: '1.2rem' }}>
                                        Hamma joyda uchraydigan, keng tarqalgan
                                    </strong>
                                    <p style={{ margin: '8px 0', fontSize: '0.94rem' }}>
                                        “Smartphones have become <strong>ubiquitous</strong> in modern society.”
                                    </p>
                                    <small className="muted-text">Orqaga qaytarish uchun yana bosing</small>
                                </div>
                            </div>
                        </div>

                        <div className="skill-card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <strong style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                                    <Flame size={18} color="#f59e0b" /> Kunlik mashq vaqtingiz:
                                </strong>
                                <span className="badge--level">{dailyMinutes} daqiqa / kun</span>
                            </div>

                            <input
                                type="range"
                                min={15}
                                max={120}
                                step={15}
                                value={dailyMinutes}
                                onChange={(e) => setDailyMinutes(Number(e.target.value))}
                                style={{ width: '100%', accentColor: '#34d399', cursor: 'pointer', margin: '18px 0' }}
                            />

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span className="muted-text">Band 7.0+ ga yetish vaqti:</span>
                                <strong style={{ color: '#34d399', fontSize: '1.2rem' }}>~{estimatedMonths} oyda</strong>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ AKKORDEON */}
            <section id="faq" style={{ maxWidth: '860px', width: '100%', margin: '0 auto', padding: '10px 24px 68px' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '22px' }}>Ko‘p Beriladigan Savollar</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {FAQ_ITEMS.map((item, idx) => {
                        const isOpen = openFaq === idx;
                        return (
                            <div
                                key={idx}
                                className="skill-card"
                                style={{ padding: '16px 20px', cursor: 'pointer' }}
                                onClick={() => setOpenFaq(isOpen ? null : idx)}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                                    <strong>{item.q}</strong>
                                    <ChevronDown
                                        size={18}
                                        style={{
                                            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                            transition: 'transform 0.25s ease',
                                            color: '#34d399',
                                        }}
                                    />
                                </div>
                                {isOpen && (
                                    <p className="muted-text" style={{ margin: '10px 0 0', lineHeight: 1.65 }}>
                                        {item.a}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* FOOTER */}
            <footer
                style={{
                    borderTop: '1px solid rgba(148, 163, 184, 0.14)',
                    padding: '22px 24px',
                    textAlign: 'center',
                    color: '#94a3b8',
                    fontSize: '0.85rem',
                }}
            >
                © {new Date().getFullYear()} IELTS Master AI — Sun’iy Intellekt Asosidagi O‘quv Platforma
            </footer>
        </div>
    );
}
