import type { ProficiencyLevel, LevelTopic } from '@/types/domain';

export interface PracticeTask {
  id: number;
  type: 'translate' | 'choice';
  promptUz: string;
  options?: string[];
  hint?: string;
}

export interface PracticeEvaluation {
  isCorrect: boolean;
  score: number;
  correctAnswer: string;
  feedbackUz: string;
}

export interface VocabCardItem {
  synonyms?: string[];
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaningUz: string;
  exampleEn: string;
  exampleUz: string;
}

export interface ReadingPassageData {
  title: string;
  levelLabel: string;
  paragraphs: string[];
  questions: {
    id: number;
    question: string;
    options: string[];
    correctIndex: number;
    explanationUz: string;
  }[];
}

export interface ListeningExerciseData {
  title: string;
  contextUz: string;
  transcript: string;
  questions: {
    id: number;
    question: string;
    options: string[];
    correctIndex: number;
    explanationUz: string;
  }[];
}

export interface WritingEvaluationResult {
  overallBand: number;
  criteria: {
    taskResponse: number;
    coherence: number;
    lexical: number;
    grammar: number;
  };
  feedbackUz: string;
  corrections: { original: string; improved: string; reasonUz: string }[];
  band8Sample: string;
}

export interface SpeakingEvaluationResult {
  overallBand: number;
  fluencyScore: number;
  vocabularyScore: number;
  grammarScore: number;
  feedbackUz: string;
  improvedAnswer: string;
}

let cachedModelId: string | null = null;

async function resolveActiveGroqModel(apiKey: string): Promise<string[]> {
  if (cachedModelId) return [cachedModelId];

  try {
    const res = await fetch('https://api.groq.com/openai/v1/models', {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (res.ok) {
      const json = await res.json();
      const ids: string[] = (json.data || [])
        .map((m: { id?: string }) => m.id || '')
        .filter(
          (id: string) =>
            id &&
            !id.includes('whisper') &&
            !id.includes('guard') &&
            !id.includes('tts') &&
            !id.includes('safeguard')
        );

      const preferred = [
        'llama-3.3-70b-versatile',
        'llama-3.1-8b-instant',
        'openai/gpt-oss-120b',
        'openai/gpt-oss-20b',
        'qwen/qwen3-32b',
      ];

      const ordered = [
        ...preferred.filter((p) => ids.includes(p)),
        ...ids.filter((id) => !preferred.includes(id)),
      ];

      if (ordered.length > 0) return ordered;
    }
  } catch {
    // Fallback ro'yxatga o'tish
  }

  return ['llama-3.1-8b-instant', 'llama-3.3-70b-versatile', 'openai/gpt-oss-20b'];
}

async function callGroq(
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  jsonMode = false
) {
  const apiKey = (process.env.NEXT_PUBLIC_GROQ_API_KEY || '').trim();
  if (!apiKey || apiKey.includes('BU_YERGA')) {
    throw new Error('GROQ API kaliti (.env.local faylida NEXT_PUBLIC_GROQ_API_KEY) kiritilmagan.');
  }

  const candidateModels = await resolveActiveGroqModel(apiKey);
  let lastError = '';

  for (const model of candidateModels) {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.55,
        ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
      }),
    });

    if (res.ok) {
      cachedModelId = model;
      const data = await res.json();
      return data.choices?.[0]?.message?.content || '';
    }

    const errBody = await res.text().catch(() => '');
    lastError = `[${model}] ${res.status}: ${errBody}`;

    if (res.status !== 404 && res.status !== 400) {
      break;
    }
  }

  throw new Error(`Groq API xatosi -> ${lastError}`);
}

export const aiTutorService = {
  async generateCustomTopic(
    topicName: string,
    level: ProficiencyLevel,
    userId: string
  ): Promise<Omit<LevelTopic, 'id' | 'createdAt'>> {
    const prompt = `Siz o'zbek tilida dars beruvchi professional IELTS o'qituvchisiz.
Talaba darajasi: "${level}".
Talaba so'ragan mavzu: "${topicName}".

Quyidagi JSON formatida javob qaytaring:
{
  "title": "Mavzuning aniq inglizcha/o'zbekcha nomi",
  "formula": "Asosiy grammatik formula yoki kalit qolip",
  "explanationUz": "O'zbek tilida sodda, tushunarli va batafsil tushuntirish (3-5 gap)",
  "examples": [
    { "en": "1-inglizcha misol gap", "uz": "O'zbekcha tarjimasi" },
    { "en": "2-inglizcha misol gap", "uz": "O'zbekcha tarjimasi" },
    { "en": "3-inglizcha misol gap", "uz": "O'zbekcha tarjimasi" }
  ]
}`;

    const raw = await callGroq([{ role: 'user', content: prompt }], true);
    const parsed = JSON.parse(raw);

    return {
      level,
      title: parsed.title || topicName,
      formula: parsed.formula || '',
      explanationUz: parsed.explanationUz || '',
      examples: Array.isArray(parsed.examples) ? parsed.examples : [],
      isCustomAI: true,
      createdBy: userId,
    };
  },

  async generatePracticeTasks(topic: LevelTopic): Promise<PracticeTask[]> {
    const prompt = `Siz professional IELTS o'qituvchisisiz. Quyidagi mavzu bo'yicha 4 ta amaliy mashq tuzing:
Mavzu: "${topic.title}"
Daraja: "${topic.level}"
Formula: "${topic.formula}"

QAT'IY QOIDALAR:
1. 1-va 2-topshiriq ("type": "translate") bo'lsin: "promptUz" maydonida o'zbek tilida tabiiy gap bering va "Quyidagi gapni ingliz tiliga tarjima qiling: ..." deb yozing.
2. 3-va 4-topshiriq ("type": "choice") bo'lsin: "promptUz" maydonidagi gap ALBATTA TO'LIQ INGLIZ TILIDA bo'lsin va faqat bitta so'z/ibora o'rniga "_____" (bo'sh joy) qoldirilsin! HECH QACHON o'zbekcha gapning ichiga inglizcha variant qo'ymang!
Misol (TO'G'RI): "Choose the correct option: How _____ money do you have in your wallet?" -> options: ["much", "many", "a few"]
Misol (NOTO'G'RI - BUNDAY QILMANG): "Sizda _____ pul bor?"

Faqat quyidagi JSON formatida javob qaytaring:
{
  "tasks": [
    {
      "id": 1,
      "type": "translate",
      "promptUz": "Quyidagi gapni ingliz tiliga tarjima qiling: Men har kuni uch soat ingliz tilini o'rganaman.",
      "hint": "Present Simple"
    },
    {
      "id": 2,
      "type": "translate",
      "promptUz": "Quyidagi gapni ingliz tiliga tarjima qiling: Uning sumkasida ko'p kitoblar bor.",
      "hint": "Countable noun"
    },
    {
      "id": 3,
      "type": "choice",
      "promptUz": "Choose the correct option: How _____ coffee do you drink every morning?",
      "options": ["much", "many", "a few"],
      "hint": "Uncountable noun"
    },
    {
      "id": 4,
      "type": "choice",
      "promptUz": "Choose the correct option: There are _____ students in the library today.",
      "options": ["many", "much", "a little"],
      "hint": "Countable plural noun"
    }
  ]
}`;

    const raw = await callGroq([{ role: "user", content: prompt }], true);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.tasks) ? parsed.tasks : [];
  },

  async evaluatePracticeAnswer(
    topic: LevelTopic,
    task: PracticeTask,
    userAnswer: string
  ): Promise<PracticeEvaluation> {
    const prompt = `Siz IELTS o'qituvchisisiz. Talabaning javobini tekshiring:
Mavzu: "${topic.title}" (${topic.level})
Topshiriq: "${task.promptUz}"
Talabaning javobi: "${userAnswer}"

Faqat quyidagi JSON formatida javob bering:
{
  "isCorrect": true yoki false,
  "score": 0 dan 100 gacha ball,
  "correctAnswer": "Eng tabiiy va to'g'ri inglizcha javob",
  "feedbackUz": "O'zbek tilida qisqa va aniq tahlil"
}`;

    const raw = await callGroq([{ role: 'user', content: prompt }], true);
    const parsed = JSON.parse(raw);
    return {
      isCorrect: Boolean(parsed.isCorrect),
      score: typeof parsed.score === 'number' ? parsed.score : parsed.isCorrect ? 100 : 40,
      correctAnswer: parsed.correctAnswer || '',
      feedbackUz: parsed.feedbackUz || '',
    };
  },

  async generateVocabularySet(
    level: ProficiencyLevel,
    topicHint = "IELTS Speaking & Modern Communication"
  ): Promise<VocabCardItem[]> {
    const prompt = `Siz professional IELTS lug'at o'qituvchisisiz. "${level}" darajasi va "${topicHint}" mavzusi uchun 8 ta eng foydali, zamonaviy va imtihonda ko'p uchraydigan inglizcha so'z yoki ibora (collocation) tayyorlang.
Oddiy maktab so'zlarini (cat, book, pollution kabi) bermang — o'quvchining nutqini boyitadigan haqiqiy foydali so'zlar bering!

Faqat quyidagi JSON formatida javob bering:
{
  "words": [
    {
      "word": "Crucial",
      "phonetic": "/ˈkruː.ʃəl/",
      "partOfSpeech": "adjective",
      "meaningUz": "O'ta muhim, hal qiluvchi ahamiyatga ega",
      "synonyms": ["essential", "vital", "pivotal"],
      "exampleEn": "Time management plays a crucial role in achieving a high IELTS score.",
      "exampleUz": "Vaqtni to'g'ri boshqarish yuqori IELTS ball olishda hal qiluvchi rol o'ynaydi."
    }
  ]
}`;
    const raw = await callGroq([{ role: "user", content: prompt }], true);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.words) ? parsed.words : [];
  },

  async generateReadingExercise(
    level: ProficiencyLevel,
    theme = 'Technology and Education'
  ): Promise<ReadingPassageData> {
    const prompt = `Siz IELTS Reading imtihon tuzuvchisisiz. "${level}" darajasiga mos "${theme}" mavzusida 3 paragrafli qiziqarli inglizcha matn va 4 ta test savoli (A/B/C/D) tuzing.
Faqat quyidagi JSON formatida javob qaytaring:
{
  "title": "Matn sarlavhasi",
  "levelLabel": "${level}",
  "paragraphs": ["1-paragraflar...", "2-paragraf...", "3-paragraf..."],
  "questions": [
    {
      "id": 1,
      "question": "Savol matni?",
      "options": ["Variant A", "Variant B", "Variant C", "Variant D"],
      "correctIndex": 0,
      "explanationUz": "Nima uchun bu javob to'g'ri ekanining o'zbekcha izohi"
    }
  ]
}`;
    const raw = await callGroq([{ role: 'user', content: prompt }], true);
    const parsed = JSON.parse(raw);
    return {
      title: parsed.title || 'IELTS Reading Practice',
      levelLabel: parsed.levelLabel || level,
      paragraphs: Array.isArray(parsed.paragraphs) ? parsed.paragraphs : [],
      questions: Array.isArray(parsed.questions) ? parsed.questions : [],
    };
  },

  async generateListeningExercise(
    level: ProficiencyLevel,
    scenario = 'University Campus & Library Registration'
  ): Promise<ListeningExerciseData> {
    const prompt = `Siz IELTS Listening imtihon tuzuvchisisiz. "${level}" darajasiga mos "${scenario}" vaziyati bo'yicha 120-160 so'zlik tabiiy inglizcha monolog yoki suhbat (transcript) hamda 4 ta test savoli tuzing.
Faqat quyidagi JSON formatida javob bering:
{
  "title": "Listening mavzusi",
  "contextUz": "Vaziyatning o'zbekcha qisqa tavsifi",
  "transcript": "To'liq inglizcha audio matni...",
  "questions": [
    {
      "id": 1,
      "question": "Savol matni?",
      "options": ["Variant A", "Variant B", "Variant C", "Variant D"],
      "correctIndex": 1,
      "explanationUz": "O'zbekcha tushuntirish"
    }
  ]
}`;
    const raw = await callGroq([{ role: 'user', content: prompt }], true);
    const parsed = JSON.parse(raw);
    return {
      title: parsed.title || 'IELTS Listening Practice',
      contextUz: parsed.contextUz || '',
      transcript: parsed.transcript || '',
      questions: Array.isArray(parsed.questions) ? parsed.questions : [],
    };
  },

  async evaluateWriting(
    taskType: 'Task 1' | 'Task 2',
    promptText: string,
    essayText: string,
    level: ProficiencyLevel
  ): Promise<WritingEvaluationResult> {
    const prompt = `Siz rasmiy IELTS Writing Examiner (imtihon oluvchi) siz.
Talabaning joriy darajasi: ${level}.
Topshiriq turi: ${taskType}
Mavzu: "${promptText}"
Talabaning yozgan matni:
"""
${essayText}
"""

Matnni 4 ta rasmiy IELTS mezoni bo'yicha baholang va o'zbek tilida batafsil tahlil bering.
Faqat quyidagi JSON formatida javob qaytaring:
{
  "overallBand": 6.5,
  "criteria": {
    "taskResponse": 6.5,
    "coherence": 6.5,
    "lexical": 6.0,
    "grammar": 6.5
  },
  "feedbackUz": "O'zbek tilida umumiy kuchli va kuchsiz tomonlar tahlili (3-5 gap)",
  "corrections": [
    {
      "original": "Talaba yozgan xato yoki oddiy gap",
      "improved": "Band 8.0 darajasidagi akademik variant",
      "reasonUz": "O'zbek tilida tushuntirish"
    }
  ],
  "band8Sample": "Shu mavzu bo'yicha qisqa va mukammal Band 8.0+ namunaviy insho"
}`;

    const raw = await callGroq([{ role: 'user', content: prompt }], true);
    const parsed = JSON.parse(raw);
    return {
      overallBand: Number(parsed.overallBand) || 5.5,
      criteria: {
        taskResponse: Number(parsed.criteria?.taskResponse) || 5.5,
        coherence: Number(parsed.criteria?.coherence) || 5.5,
        lexical: Number(parsed.criteria?.lexical) || 5.5,
        grammar: Number(parsed.criteria?.grammar) || 5.5,
      },
      feedbackUz: parsed.feedbackUz || '',
      corrections: Array.isArray(parsed.corrections) ? parsed.corrections : [],
      band8Sample: parsed.band8Sample || '',
    };
  },

  async evaluateSpeaking(
    part: string,
    question: string,
    transcript: string,
    level: ProficiencyLevel
  ): Promise<SpeakingEvaluationResult> {
    const prompt = `Siz rasmiy IELTS Speaking Examiner (imtihon oluvchi) siz.
Talaba darajasi: ${level}.
Bo'lim: ${part}
Savol: "${question}"
Talabaning javobi: "${transcript}"

Javobni IELTS mezonlari bo'yicha baholang. Faqat quyidagi JSON formatida javob bering:
{
  "overallBand": 6.5,
  "fluencyScore": 6.5,
  "vocabularyScore": 6.0,
  "grammarScore": 6.5,
  "feedbackUz": "O'zbek tilida aniq tavsiyalar va xatolar tahlili",
  "improvedAnswer": "Xuddi shu fikrning tabiiy, idiomatik Band 8.0+ inglizcha varianti"
}`;

    const raw = await callGroq([{ role: 'user', content: prompt }], true);
    const parsed = JSON.parse(raw);
    return {
      overallBand: Number(parsed.overallBand) || 5.5,
      fluencyScore: Number(parsed.fluencyScore) || 5.5,
      vocabularyScore: Number(parsed.vocabularyScore) || 5.5,
      grammarScore: Number(parsed.grammarScore) || 5.5,
      feedbackUz: parsed.feedbackUz || '',
      improvedAnswer: parsed.improvedAnswer || '',
    };
  },

  async chatWithTutor(
    history: { role: 'user' | 'assistant'; content: string }[],
    level: ProficiencyLevel
  ): Promise<string> {
    const systemPrompt = `Siz IELTS Master AI platformasining 24/7 shaxsiy o'qituvchisisiz.
Talabaning joriy darajasi: ${level}.
Qoidalar:
1. Agar talaba o'zbek tilida qoida yoki so'z so'rasa, o'zbek tilida sodda misollar bilan tushuntiring.
2. Agar talaba ingliz tilida suhbat boshlasa, uning darajasiga mos ingliz tilida javob bering va agar xato bo'lsa, oxirida "💡 Kichik tuzatish:" deb to'g'ri variantini ko'rsating.`;

    return callGroq([{ role: 'system', content: systemPrompt }, ...history], false);
  },
};