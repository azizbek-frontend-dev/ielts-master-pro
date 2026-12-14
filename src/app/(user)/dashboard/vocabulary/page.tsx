'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Volume2,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Brain,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { services } from '@/services/serviceProvider';
import { aiTutorService, type VocabCardItem } from '@/services/ai/aiTutorService';
import styles from './vocabulary.module.scss';

const PRESET_TOPICS = [
  'IELTS Speaking Band 8+ Expressions',
  'Modern Technology & Artificial Intelligence',
  'Career, Leadership & Productivity',
  'Education & Academic Success',
  'Daily Idioms & Natural Conversation',
  'Health, Psychology & Lifestyle',
];

export default function InteractiveVocabularyPage() {
  const { user } = useAuthStore();
  const [topicHint, setTopicHint] = useState('IELTS Speaking Band 8+ Expressions');
  const [cards, setCards] = useState<VocabCardItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Mini-viktorina (Quiz) rejimi
  const [quizMode, setQuizMode] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  const loadSet = useCallback(
    async (customTopic?: string) => {
      if (!user) return;
      const targetTopic = customTopic ?? topicHint;
      setLoading(true);
      setError('');
      setFlipped(false);
      setCurrentIndex(0);
      setMastered({});
      setQuizMode(false);

      try {
        const list = await aiTutorService.generateVocabularySet(
          user.currentLevel || 'elementary',
          targetTopic
        );
        setCards(list);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Lug‘at yuklashda xatolik yuz berdi');
      } finally {
        setLoading(false);
      }
    },
    [user, topicHint]
  );

  useEffect(() => {
    loadSet();
  }, [loadSet]);

  const speakEn = (text: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-GB';
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    }
  };

  const goPrev = useCallback(() => {
    if (cards.length === 0) return;
    setFlipped(false);
    setCurrentIndex((prev) => (prev === 0 ? cards.length - 1 : prev - 1));
  }, [cards.length]);

  const goNext = useCallback(() => {
    if (cards.length === 0) return;
    setFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  }, [cards.length]);

  // Klaviatura (Space, Chap/O'ng strelka) bilan boshqarish
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        quizMode ||
        cards.length === 0
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((p) => !p);
      } else if (e.code === 'ArrowRight') {
        goNext();
      } else if (e.code === 'ArrowLeft') {
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, quizMode, cards.length]);

  const toggleMastered = async () => {
    if (!user) return;
    const nextState = !mastered[currentIndex];
    const updated = { ...mastered, [currentIndex]: nextState };
    setMastered(updated);

    const count = Object.values(updated).filter(Boolean).length;
    if (count === cards.length && cards.length > 0) {
      try {
        await services.study.logModuleActivity(user.id, 'vocabulary');
      } catch {
        // Silent log
      }
    } else if (nextState) {
      goNext();
    }
  };

  const startQuiz = () => {
    setQuizMode(true);
    setQuizIndex(0);
    setQuizSelected(null);
    setQuizScore(0);
  };

  const currentCard = cards[currentIndex];
  const masteredCount = Object.values(mastered).filter(Boolean).length;
  const progressPct = cards.length > 0 ? Math.round((masteredCount / cards.length) * 100) : 0;

  // Quiz uchun 4 ta variant tuzish
  const buildQuizOptions = (idx: number): string[] => {
    const correct = cards[idx]?.meaningUz || '';
    const others = cards
      .filter((_, i) => i !== idx)
      .map((c) => c.meaningUz)
      .slice(0, 3);
    const combined = [correct, ...others];
    return combined.sort((a, b) => a.localeCompare(b));
  };

  return (
    <div className={styles.container}>
      {/* 1. YUQORI BOSHQARUV VA MAVZU TANLASH */}
      <div className="skill-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
          <div>
            <h2 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={21} color="#34d399" /> 3D Interaktiv Lug‘at & Flashcards
            </h2>
            <p className="muted-text" style={{ margin: 0 }}>
              Kartani bosing (yoki <strong>Space</strong> tugmasini bosing) — 180° aylanib tarjima, sinonimlar va misol gap chiqadi
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="badge--level" style={{ color: '#34d399', borderColor: 'rgba(52, 211, 153, 0.35)' }}>
              Yodlandi: {masteredCount} / {cards.length} ({progressPct}%)
            </span>
            {cards.length >= 4 && (
              <button
                type="button"
                className={`btn ${quizMode ? 'btn--primary' : 'btn--secondary'}`}
                onClick={() => (quizMode ? setQuizMode(false) : startQuiz())}
              >
                <Brain size={16} /> {quizMode ? '3D Kartalarga qaytish' : 'Bilimni sinash (Test)'}
              </button>
            )}
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className={styles.progressTrack} style={{ marginBottom: '14px' }}>
          <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
        </div>

        {/* MAVZU INPUT VA GENERATOR */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadSet();
          }}
          style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}
        >
          <input
            type="text"
            value={topicHint}
            onChange={(e) => setTopicHint(e.target.value)}
            placeholder="Istalgan mavzuni yozing (masalan: Business English, IT & AI, Travel)..."
            style={{
              flex: '1 1 260px',
              padding: '11px 14px',
              borderRadius: '12px',
              background: 'rgba(11, 17, 15, 0.9)',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              color: '#f8fafc',
            }}
          />
          <button type="submit" className="btn btn--primary" disabled={loading}>
            <RefreshCw size={16} /> Yangi So‘zlar Yaratish
          </button>
        </form>

        {/* TAYYOR MAVZU CHIPSLARI */}
        <div className={styles.topicChips}>
          {PRESET_TOPICS.map((preset) => (
            <button
              key={preset}
              type="button"
              className={styles.chip}
              onClick={() => {
                setTopicHint(preset);
                loadSet(preset);
              }}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="skill-card" style={{ border: '1px solid #f43f5e', color: '#fda4af' }}>
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div className="skill-card" style={{ textAlign: 'center', padding: '64px 20px' }}>
          <Loader2 size={30} color="#34d399" style={{ marginBottom: '10px' }} />
          <h3>AI darajangizga mos yangi so‘zlar to‘plamini tayyorlamoqda...</h3>
        </div>
      ) : quizMode && cards.length >= 4 ? (
        /* MINI-VIKTORINA REJIMI */
        <div className="skill-card" style={{ maxWidth: '680px', width: '100%', margin: '0 auto', padding: '28px' }}>
          {quizIndex >= cards.length ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <Trophy size={42} color="#fbbf24" style={{ marginBottom: '10px' }} />
              <h2>Viktorina yakunlandi!</h2>
              <p className="muted-text" style={{ fontSize: '1.05rem', marginBottom: '18px' }}>
                Siz <strong>{cards.length}</strong> ta so‘zdan <strong>{quizScore}</strong> tasini to‘g‘ri topdingiz!
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                <button type="button" className="btn btn--primary" onClick={startQuiz}>
                  Qayta topshirish
                </button>
                <button type="button" className="btn btn--secondary" onClick={() => setQuizMode(false)}>
                  3D Kartalarga qaytish
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px' }}>
                <span className="badge--level">
                  Savol {quizIndex + 1} / {cards.length}
                </span>
                <span className="badge--level" style={{ color: '#34d399' }}>
                  Ball: {quizScore}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
                <div>
                  <small className="muted-text">Ushbu so‘zning o‘zbekcha ma’nosini toping:</small>
                  <h2 style={{ margin: '4px 0 0', fontSize: '1.9rem', color: '#34d399' }}>
                    {cards[quizIndex].word}
                  </h2>
                </div>
                <button
                  type="button"
                  className={styles.audioBtn}
                  onClick={() => speakEn(cards[quizIndex].word)}
                >
                  <Volume2 size={17} /> Tinglash
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '18px' }}>
                {buildQuizOptions(quizIndex).map((opt) => {
                  const isCorrect = opt === cards[quizIndex].meaningUz;
                  const isPicked = quizSelected === opt;
                  let borderCol = 'rgba(148, 163, 184, 0.22)';
                  let bgCol = 'rgba(11, 17, 15, 0.85)';

                  if (quizSelected) {
                    if (isCorrect) {
                      borderCol = '#10b981';
                      bgCol = 'rgba(16, 185, 129, 0.16)';
                    } else if (isPicked) {
                      borderCol = '#f43f5e';
                      bgCol = 'rgba(244, 63, 94, 0.16)';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(quizSelected)}
                      onClick={() => {
                        setQuizSelected(opt);
                        if (opt === cards[quizIndex].meaningUz) {
                          setQuizScore((s) => s + 1);
                        }
                      }}
                      style={{
                        textAlign: 'left',
                        padding: '13px 16px',
                        borderRadius: '12px',
                        background: bgCol,
                        border: `1px solid ${borderCol}`,
                        color: '#f8fafc',
                        fontSize: '0.96rem',
                        cursor: quizSelected ? 'default' : 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span>{opt}</span>
                      {quizSelected && isCorrect && <CheckCircle2 size={18} color="#34d399" />}
                      {quizSelected && isPicked && !isCorrect && <XCircle size={18} color="#fda4af" />}
                    </button>
                  );
                })}
              </div>

              {quizSelected && (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => {
                    setQuizSelected(null);
                    setQuizIndex((i) => i + 1);
                  }}
                >
                  Keyingi savol <ChevronRight size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        currentCard && (
          <>
            {/* 3D INTERAKTIV FLIP KARTA */}
            <div className={styles.scene} onClick={() => setFlipped((p) => !p)}>
              <div className={`${styles.cardInner} ${flipped ? styles.flipped : ''}`}>
                {/* OLD YUZ (INGLIZCHA SO'Z) */}
                <div className={`${styles.cardFace} ${styles.cardFront}`}>
                  <div className={styles.faceHeader}>
                    <span className="badge--level">
                      {currentIndex + 1} / {cards.length} • {currentCard.partOfSpeech}
                    </span>

                    <button
                      type="button"
                      className={styles.audioBtn}
                      onClick={(e) => speakEn(currentCard.word, e)}
                    >
                      <Volume2 size={16} /> Talaffuz (UK)
                    </button>
                  </div>

                  <div className={styles.frontCenter}>
                    <h1 className={styles.mainWord}>{currentCard.word}</h1>
                    <span className={styles.phonetic}>{currentCard.phonetic}</span>
                  </div>

                  <div className={styles.faceFooter}>
                    <RotateCw size={15} color="#34d399" />
                    <span>Tarjimasi va misolni ko‘rish uchun kartani bosing</span>
                  </div>
                </div>

                {/* ORQA YUZ (O'ZBEKCHA MA'NO, SINONIM VA MISOL) */}
                <div className={`${styles.cardFace} ${styles.cardBack}`}>
                  <div className={styles.faceHeader}>
                    <span className="badge--level" style={{ color: '#34d399', borderColor: 'rgba(52, 211, 153, 0.35)' }}>
                      O‘zbekcha ma’nosi • {currentCard.word}
                    </span>

                    <button
                      type="button"
                      className={styles.audioBtn}
                      onClick={(e) => speakEn(currentCard.exampleEn, e)}
                    >
                      <Volume2 size={16} /> Gapni tinglash
                    </button>
                  </div>

                  <div className={styles.backBody}>
                    <h3 className={styles.meaningUz}>{currentCard.meaningUz}</h3>

                    {currentCard.synonyms && currentCard.synonyms.length > 0 && (
                      <div className={styles.synonymsRow}>
                        <small style={{ color: '#94a3b8' }}>Sinonimlar:</small>
                        {currentCard.synonyms.map((syn: string) => (
                          <span key={syn} className={styles.synTag}>
                            {syn}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className={styles.exampleBox}>
                      <strong>“{currentCard.exampleEn}”</strong>
                      <small>{currentCard.exampleUz}</small>
                    </div>
                  </div>

                  <div className={styles.faceFooter}>
                    <RotateCw size={15} color="#34d399" />
                    <span>Old tomonga qaytarish uchun bosing</span>
                  </div>
                </div>
              </div>
            </div>

            {/* INDIKATOR NUQTALAR */}
            <div className={styles.dotsRow}>
              {cards.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`${idx + 1}-so‘z`}
                  onClick={() => {
                    setFlipped(false);
                    setCurrentIndex(idx);
                  }}
                  className={`${styles.dot} ${idx === currentIndex ? styles.active : ''} ${
                    mastered[idx] ? styles.mastered : ''
                  }`}
                />
              ))}
            </div>

            {/* BOSHQARUV TUGMALARI */}
            <div className={styles.controlsRow}>
              <button type="button" className="btn btn--secondary" onClick={goPrev}>
                <ChevronLeft size={17} /> Oldingi
              </button>

              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setFlipped((p) => !p)}
              >
                <RotateCw size={16} /> Aylantirish
              </button>

              <button
                type="button"
                className={`btn ${mastered[currentIndex] ? 'btn--primary' : 'btn--secondary'}`}
                onClick={toggleMastered}
              >
                <CheckCircle2 size={17} />
                {mastered[currentIndex] ? 'Yodlangan ✓' : 'Yodladim!'}
              </button>

              <button type="button" className="btn btn--secondary" onClick={goNext}>
                Keyingi <ChevronRight size={17} />
              </button>
            </div>
          </>
        )
      )}
    </div>
  );
}
