'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
    BookOpen,
    Plus,
    Pencil,
    Trash2,
    Save,
    X,
    Sparkles,
    Layers,
    Loader2,
    CheckCircle2,
} from 'lucide-react';
import { services } from '@/services/serviceProvider';
import { useAuthStore } from '@/store/useAuthStore';
import { DEFAULT_CURRICULUM } from '@/constants/curriculum';
import type { LevelTopic, ProficiencyLevel } from '@/types/domain';

const LEVELS: { id: ProficiencyLevel; label: string }[] = [
    { id: 'elementary', label: 'Elementary (A2)' },
    { id: 'pre-intermediate', label: 'Pre-Intermediate (B1)' },
    { id: 'intermediate', label: 'Intermediate (B1+)' },
    { id: 'upper-intermediate', label: 'Upper-Intermediate (B2)' },
    { id: 'advanced', label: 'Advanced / IELTS 7.0+ (C1)' },
];

export default function AdminContentManagementPage() {
    const { user } = useAuthStore();
    const [selectedLevel, setSelectedLevel] = useState<ProficiencyLevel>('elementary');
    const [topics, setTopics] = useState<LevelTopic[]>([]);
    const [loading, setLoading] = useState(true);
    const [seeding, setSeeding] = useState(false);

    // Yangi mavzu qo'shish formasi
    const [title, setTitle] = useState('');
    const [formula, setFormula] = useState('');
    const [explanationUz, setExplanationUz] = useState('');
    const [exampleEn, setExampleEn] = useState('');
    const [exampleUz, setExampleUz] = useState('');
    const [creating, setCreating] = useState(false);

    // Tahrirlash (Edit) rejimi
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editTitle, setEditTitle] = useState('');
    const [editFormula, setEditFormula] = useState('');
    const [editExplanation, setEditExplanation] = useState('');
    const [editExampleEn, setEditExampleEn] = useState('');
    const [editExampleUz, setEditExampleUz] = useState('');
    const [savingEdit, setSavingEdit] = useState(false);

    const loadOfficialTopics = useCallback(async () => {
        setLoading(true);
        try {
            const list = await services.study.getTopicsByLevel(selectedLevel);
            setTopics(list.filter((t) => !t.isCustomAI));
        } finally {
            setLoading(false);
        }
    }, [selectedLevel]);

    useEffect(() => {
        loadOfficialTopics();
        setEditingId(null);
    }, [loadOfficialTopics]);

    // Tayyor dasturdagi barcha mavzularni Firestore'ga bir klikda yuklash
    const handleSeedDefaultCurriculum = async () => {
        if (!user || seeding) return;
        setSeeding(true);
        try {
            const defaults = DEFAULT_CURRICULUM[selectedLevel] || [];
            for (const item of defaults) {
                const exists = topics.some(
                    (t) => t.title.toLowerCase().trim() === item.title.toLowerCase().trim()
                );
                if (!exists) {
                    await services.admin.createOfficialTopic({
                        level: selectedLevel,
                        title: item.title,
                        formula: item.formula,
                        explanationUz: item.explanationUz,
                        examples: item.examples,
                        isCustomAI: false,
                        createdBy: user.id,
                    });
                }
            }
            await loadOfficialTopics();
        } finally {
            setSeeding(false);
        }
    };

    const handleCreateTopic = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !title.trim() || !explanationUz.trim()) return;
        setCreating(true);
        try {
            await services.admin.createOfficialTopic({
                level: selectedLevel,
                title: title.trim(),
                formula: formula.trim(),
                explanationUz: explanationUz.trim(),
                examples:
                    exampleEn.trim() || exampleUz.trim()
                        ? [{ en: exampleEn.trim(), uz: exampleUz.trim() }]
                        : [],
                isCustomAI: false,
                createdBy: user.id,
            });
            setTitle('');
            setFormula('');
            setExplanationUz('');
            setExampleEn('');
            setExampleUz('');
            await loadOfficialTopics();
        } finally {
            setCreating(false);
        }
    };

    const startEditing = (topic: LevelTopic) => {
        setEditingId(topic.id);
        setEditTitle(topic.title);
        setEditFormula(topic.formula || '');
        setEditExplanation(topic.explanationUz || '');
        setEditExampleEn(topic.examples?.[0]?.en || '');
        setEditExampleUz(topic.examples?.[0]?.uz || '');
    };

    const handleSaveEdit = async (topicId: string) => {
        if (!editTitle.trim() || !editExplanation.trim()) return;
        setSavingEdit(true);
        try {
            const existingTopic = topics.find((t) => t.id === topicId);
            const restExamples = existingTopic?.examples?.slice(1) || [];
            const updatedExamples =
                editExampleEn.trim() || editExampleUz.trim()
                    ? [{ en: editExampleEn.trim(), uz: editExampleUz.trim() }, ...restExamples]
                    : restExamples;

            await services.admin.updateTopic(topicId, {
                title: editTitle.trim(),
                formula: editFormula.trim(),
                explanationUz: editExplanation.trim(),
                examples: updatedExamples,
            });
            setEditingId(null);
            await loadOfficialTopics();
        } finally {
            setSavingEdit(false);
        }
    };

    const handleDelete = async (topicId: string) => {
        await services.study.deleteTopic(topicId);
        setTopics((prev) => prev.filter((t) => t.id !== topicId));
    };

    const currentLevelLabel = LEVELS.find((l) => l.id === selectedLevel)?.label || selectedLevel;
    const defaultListCount = (DEFAULT_CURRICULUM[selectedLevel] || []).length;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* 1. DARAJA TANLASH PANELI */}
            <div className="skill-card">
                <h2 style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BookOpen size={21} color="#34d399" /> Darajalar va Rasmiy Mavzular Boshqaruvi
                </h2>
                <p className="muted-text" style={{ margin: '0 0 14px' }}>
                    Har bir daraja uchun o‘quv mavzularini yarating, tahrirlang yoki o‘chiring. Bu yerda kiritilgan mavzular o‘quvchi kabinetida darhol ko‘rinadi.
                </p>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {LEVELS.map((lvl) => {
                        const active = selectedLevel === lvl.id;
                        return (
                            <button
                                key={lvl.id}
                                type="button"
                                onClick={() => setSelectedLevel(lvl.id)}
                                className={`btn ${active ? 'btn--primary' : 'btn--secondary'}`}
                            >
                                {lvl.label}
                                {active && <CheckCircle2 size={14} />}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* 2. YANGI MAVZU QO'SHISH FORMASI */}
            <div className="skill-card">
                <h3 style={{ margin: '0 0 14px' }}>Yangi mavzu qo‘shish ({currentLevelLabel})</h3>

                <form onSubmit={handleCreateTopic} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Mavzu nomi (masalan: Present Perfect vs Past Simple)"
                            required
                            style={{
                                padding: '11px 14px',
                                borderRadius: '10px',
                                background: 'rgba(11, 17, 15, 0.9)',
                                border: '1px solid rgba(148, 163, 184, 0.25)',
                                color: '#f8fafc',
                            }}
                        />
                        <input
                            type="text"
                            value={formula}
                            onChange={(e) => setFormula(e.target.value)}
                            placeholder="Formula (masalan: Subject + have/has + V3)"
                            style={{
                                padding: '11px 14px',
                                borderRadius: '10px',
                                background: 'rgba(11, 17, 15, 0.9)',
                                border: '1px solid rgba(148, 163, 184, 0.25)',
                                color: '#f8fafc',
                            }}
                        />
                    </div>

                    <textarea
                        value={explanationUz}
                        onChange={(e) => setExplanationUz(e.target.value)}
                        placeholder="O'zbek tilida qoida tushuntirishi..."
                        rows={3}
                        required
                        style={{
                            width: '100%',
                            padding: '11px 14px',
                            borderRadius: '10px',
                            background: 'rgba(11, 17, 15, 0.9)',
                            border: '1px solid rgba(148, 163, 184, 0.25)',
                            color: '#f8fafc',
                            resize: 'vertical',
                        }}
                    />

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
                        <input
                            type="text"
                            value={exampleEn}
                            onChange={(e) => setExampleEn(e.target.value)}
                            placeholder="Misol gap (Inglizcha): I have lived in Tashkent for 5 years."
                            style={{
                                padding: '11px 14px',
                                borderRadius: '10px',
                                background: 'rgba(11, 17, 15, 0.9)',
                                border: '1px solid rgba(148, 163, 184, 0.25)',
                                color: '#f8fafc',
                            }}
                        />
                        <input
                            type="text"
                            value={exampleUz}
                            onChange={(e) => setExampleUz(e.target.value)}
                            placeholder="Tarjimasi (O'zbekcha): Men 5 yildan beri Toshkentda yashayman."
                            style={{
                                padding: '11px 14px',
                                borderRadius: '10px',
                                background: 'rgba(11, 17, 15, 0.9)',
                                border: '1px solid rgba(148, 163, 184, 0.25)',
                                color: '#f8fafc',
                            }}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button type="submit" className="btn btn--primary" disabled={creating}>
                            <Plus size={16} /> {creating ? 'Saqlanmoqda...' : 'Rasmiy mavzu sifatida qo‘shish'}
                        </button>

                        {topics.length < defaultListCount && (
                            <button
                                type="button"
                                className="btn btn--secondary"
                                disabled={seeding}
                                onClick={handleSeedDefaultCurriculum}
                            >
                                {seeding ? (
                                    <>
                                        <Loader2 size={15} /> Tayyor dastur yuklanmoqda...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles size={15} color="#34d399" /> Tayyor {defaultListCount} ta mavzuni bazaga yuklash
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* 3. USHBU DARAJADAGI MAVZULAR RO'YXATI (TAHRIRLASH VA O'CHIRISH BILAN) */}
            <div className="skill-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                    <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Layers size={19} color="#34d399" /> Ushbu darajadagi mavzular ({topics.length})
                    </h3>
                </div>

                {loading ? (
                    <p className="muted-text">Mavzular yuklanmoqda...</p>
                ) : topics.length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center', background: 'rgba(11, 17, 15, 0.6)', borderRadius: '12px' }}>
                        <p className="muted-text" style={{ marginBottom: '12px' }}>
                            Bu darajada hali bazaga saqlangan mavzu yo‘q. Yuqoridan yangi qo‘shishingiz yoki tayyor o‘quv dasturini bir klikda yuklashingiz mumkin:
                        </p>
                        <button
                            type="button"
                            className="btn btn--primary"
                            disabled={seeding}
                            onClick={handleSeedDefaultCurriculum}
                        >
                            <Sparkles size={15} /> {currentLevelLabel} uchun tayyor {defaultListCount} ta mavzuni yuklash
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {topics.map((topic, index) => {
                            const isEditing = editingId === topic.id;

                            return (
                                <div
                                    key={topic.id}
                                    style={{
                                        padding: '16px',
                                        borderRadius: '14px',
                                        background: 'rgba(11, 17, 15, 0.85)',
                                        border: isEditing
                                            ? '1px solid #34d399'
                                            : '1px solid rgba(148, 163, 184, 0.16)',
                                    }}
                                >
                                    {isEditing ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                                                <input
                                                    type="text"
                                                    value={editTitle}
                                                    onChange={(e) => setEditTitle(e.target.value)}
                                                    placeholder="Mavzu nomi"
                                                    style={{
                                                        padding: '10px 12px',
                                                        borderRadius: '10px',
                                                        background: '#090d0c',
                                                        border: '1px solid rgba(52, 211, 153, 0.4)',
                                                        color: '#f8fafc',
                                                    }}
                                                />
                                                <input
                                                    type="text"
                                                    value={editFormula}
                                                    onChange={(e) => setEditFormula(e.target.value)}
                                                    placeholder="Formula"
                                                    style={{
                                                        padding: '10px 12px',
                                                        borderRadius: '10px',
                                                        background: '#090d0c',
                                                        border: '1px solid rgba(52, 211, 153, 0.4)',
                                                        color: '#f8fafc',
                                                    }}
                                                />
                                            </div>

                                            <textarea
                                                value={editExplanation}
                                                onChange={(e) => setEditExplanation(e.target.value)}
                                                rows={3}
                                                placeholder="Qoida tushuntirishi..."
                                                style={{
                                                    width: '100%',
                                                    padding: '10px 12px',
                                                    borderRadius: '10px',
                                                    background: '#090d0c',
                                                    border: '1px solid rgba(52, 211, 153, 0.4)',
                                                    color: '#f8fafc',
                                                }}
                                            />

                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                                                <input
                                                    type="text"
                                                    value={editExampleEn}
                                                    onChange={(e) => setEditExampleEn(e.target.value)}
                                                    placeholder="Misol (EN)"
                                                    style={{
                                                        padding: '10px 12px',
                                                        borderRadius: '10px',
                                                        background: '#090d0c',
                                                        border: '1px solid rgba(148, 163, 184, 0.3)',
                                                        color: '#f8fafc',
                                                    }}
                                                />
                                                <input
                                                    type="text"
                                                    value={editExampleUz}
                                                    onChange={(e) => setEditExampleUz(e.target.value)}
                                                    placeholder="Tarjima (UZ)"
                                                    style={{
                                                        padding: '10px 12px',
                                                        borderRadius: '10px',
                                                        background: '#090d0c',
                                                        border: '1px solid rgba(148, 163, 184, 0.3)',
                                                        color: '#f8fafc',
                                                    }}
                                                />
                                            </div>

                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    type="button"
                                                    className="btn btn--primary"
                                                    disabled={savingEdit}
                                                    onClick={() => handleSaveEdit(topic.id)}
                                                >
                                                    <Save size={15} /> {savingEdit ? 'Saqlanmoqda...' : 'O‘zgarishlarni saqlash'}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn--secondary"
                                                    onClick={() => setEditingId(null)}
                                                >
                                                    <X size={15} /> Bekor qilish
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '14px', flexWrap: 'wrap' }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                                                    <span className="badge--level">{index + 1}-mavzu</span>
                                                    {topic.formula && (
                                                        <code style={{ color: '#6ee7b7', fontSize: '0.8rem' }}>{topic.formula}</code>
                                                    )}
                                                </div>
                                                <h4 style={{ margin: '0 0 6px', fontSize: '1.08rem', color: '#f8fafc' }}>
                                                    {topic.title}
                                                </h4>
                                                <p className="muted-text" style={{ margin: '0 0 8px', fontSize: '0.9rem', lineHeight: 1.55 }}>
                                                    {topic.explanationUz}
                                                </p>
                                                {topic.examples?.[0] && (
                                                    <small style={{ color: '#94a3b8' }}>
                                                        <strong>Misol:</strong> {topic.examples[0].en} — <em>{topic.examples[0].uz}</em>
                                                    </small>
                                                )}
                                            </div>

                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    type="button"
                                                    className="btn btn--secondary"
                                                    onClick={() => startEditing(topic)}
                                                    title="Tahrirlash"
                                                >
                                                    <Pencil size={15} color="#34d399" /> Tahrirlash
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn--secondary"
                                                    onClick={() => handleDelete(topic.id)}
                                                    title="O‘chirish"
                                                >
                                                    <Trash2 size={15} color="#fda4af" /> O‘chirish
                                                </button>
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