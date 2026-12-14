import type { ProficiencyLevel } from '@/types/domain';

export interface SyllabusSeedItem {
  title: string;
  formula: string;
  explanationUz: string;
  examples: { en: string; uz: string }[];
}

export const DEFAULT_CURRICULUM: Record<ProficiencyLevel, SyllabusSeedItem[]> = {
  elementary: [
    {
      title: 'Verb "To Be" (am / is / are)',
      formula: 'Subject + am/is/are + Noun/Adjective',
      explanationUz:
        'Ingliz tilida shaxs, kasb, yosh va holatni ifodalash uchun "to be" fe’li ishlatiladi. I bilan "am", He/She/It bilan "is", You/We/They bilan "are" qo‘llaniladi.',
      examples: [
        { en: 'I am a software engineer in Tashkent.', uz: 'Men Toshkentda dasturchiman.' },
        { en: 'She is very motivated to pass IELTS.', uz: 'U IELTS topshirishga juda ishtiyoqli.' },
      ],
    },
    {
      title: 'Present Simple Tense',
      formula: 'Subject + V1 (s/es) | Do/Does + Subject + V1',
      explanationUz:
        'Doimiy takrorlanuvchi odatlar, umumiy haqiqatlar va jadval asosidagi harakatlar uchun ishlatiladi. Uchinchi shaxs birlikda (he, she, it) fe’lga -s yoki -es qo‘shiladi.',
      examples: [
        { en: 'He studies English for three hours every day.', uz: 'U har kuni uch soat ingliz tilini o‘rganadi.' },
        { en: 'Water boils at 100 degrees Celsius.', uz: 'Suv 100 daraja Selsiyda qaynaydi.' },
      ],
    },
    {
      title: 'Present Continuous Tense',
      formula: 'Subject + am/is/are + V-ing',
      explanationUz:
        'Ayni nutq so‘zlanayotgan paytda sodir bo‘layotgan ish-harakatlar va vaqtinchalik jarayonlarni bildirish uchun qo‘llaniladi.',
      examples: [
        { en: 'They are preparing for their speaking test right now.', uz: 'Ular hozir speaking imtihoniga tayyorlanishmoqda.' },
        { en: 'I am currently reading an interesting book.', uz: 'Men hozirgi kunda qiziqarli kitob o‘qiyapman.' },
      ],
    },
    {
      title: 'Past Simple (Regular & Irregular Verbs)',
      formula: 'Subject + V2 / -ed | Did + Subject + V1',
      explanationUz:
        'O‘tgan zamonda aniq bir vaqtda (yesterday, last week, in 2024) boshlanib tugallangan harakatlarni ifodalaydi.',
      examples: [
        { en: 'We visited Samarkand last summer.', uz: 'Biz o‘tgan yozda Samarqandga bordik.' },
        { en: 'She wrote three essays yesterday.', uz: 'U kecha uchta insho yozdi.' },
      ],
    },
    {
      title: 'Articles: A, An, The',
      formula: 'a/an (birinchi marta, birlik) | the (aniq, ma’lum)',
      explanationUz:
        'Sanaladigan birlikdagi ot birinchi marta tilga olinganda "a" (undosh oldidan) yoki "an" (unli oldidan) ishlatiladi. Ikkinchi marta yoki suhbatdoshga aniq narsa haqida gapirilganda "the" qo‘yiladi.',
      examples: [
        { en: 'I bought a laptop yesterday. The laptop is very fast.', uz: 'Men kecha noutbuk sotib oldim. Noutbuk juda tez.' },
        { en: 'She is an honest person.', uz: 'U halol inson.' },
      ],
    },
    {
      title: 'Countable & Uncountable Nouns (Much / Many)',
      formula: 'How many + countable | How much + uncountable',
      explanationUz:
        'Sanaladigan otlar (books, ideas, students) ko‘plik shaklga ega bo‘ladi va "many" bilan keladi. Sanalmaydigan otlar (information, advice, water) birlikda keladi va "much" bilan ishlatiladi.',
      examples: [
        { en: 'How many students are in the classroom?', uz: 'Sinfxonada nechta talaba bor?' },
        { en: 'We do not have much time left.', uz: 'Bizda ko‘p vaqt qolmadi.' },
      ],
    },
  ],
  'pre-intermediate': [
    {
      title: 'Present Perfect vs Past Simple',
      formula: 'have/has + V3 (natija) vs V2 + aniq vaqt',
      explanationUz:
        'Present Perfect o‘tmishda sodir bo‘lgan, lekin natijasi hozirga ta’sir qiladigan harakatlar uchun (vaqt ko‘rsatilmaganda), Past Simple esa aniq tugagan vaqt (yesterday, in 2022) bilan ishlatiladi.',
      examples: [
        { en: 'I have already finished my homework.', uz: 'Men uy vazifamni allaqachon tugatdim.' },
        { en: 'I finished my homework two hours ago.', uz: 'Men uy vazifamni ikki soat oldin tugatdim.' },
      ],
    },
    {
      title: 'Future Forms: Will vs Be Going To',
      formula: 'am/is/are going to + V1 | will + V1',
      explanationUz:
        'Oldindan rejalashtirilgan niyatlar va aniq dalilga asoslangan taxminlar uchun "be going to", suhbat paytida qabul qilingan tezkor qaror va va’dalar uchun "will" ishlatiladi.',
      examples: [
        { en: 'I am going to take the IELTS exam next month.', uz: 'Men kelasi oy IELTS imtihonini topshirmoqchiman.' },
        { en: 'The phone is ringing — I will answer it.', uz: 'Telefon jiringlayapti — men javob beraman.' },
      ],
    },
    {
      title: 'Modal Verbs: Must, Have to, Should',
      formula: 'Subject + must / have to / should + V1',
      explanationUz:
        '"Must" — ichki majburiyat va qat’iy qoida; "have to" — tashqi sharoit talab qiladigan zarurat; "should" — maslahat va tavsiya berish uchun qo‘llaniladi.',
      examples: [
        { en: 'Candidates must bring their passport to the exam.', uz: 'Nomzodlar imtihonga pasportlarini olib kelishlari shart.' },
        { en: 'You should expand your academic vocabulary.', uz: 'Siz akademik lug‘atingizni kengaytirishingiz kerak.' },
      ],
    },
    {
      title: 'Comparatives & Superlatives',
      formula: '-er / more + than | the -est / the most',
      explanationUz:
        'Ikki narsani solishtirishda qisqa sifatlarga "-er", uzun sifatlarga "more" qo‘shiladi. Eng yuqori darajani ko‘rsatishda "the -est" yoki "the most" ishlatiladi.',
      examples: [
        { en: 'Reading in English is easier than writing essays.', uz: 'Ingliz tilida o‘qish insho yozishdan osonroq.' },
        { en: 'This is the most effective method for learning.', uz: 'Bu o‘rganish uchun eng samarali usul.' },
      ],
    },
    {
      title: 'First Conditional (Real Future)',
      formula: 'If + Present Simple, will + V1',
      explanationUz:
        'Kelajakda amalga oshishi haqiqatga yaqin bo‘lgan shart va uning natijasini ifodalaydi. "If" qismida kelasi zamon (will) ishlatilmaydi.',
      examples: [
        { en: 'If you practice every day, you will achieve Band 7.5.', uz: 'Agar har kuni mashq qilsangiz, Band 7.5 ga erishasiz.' },
        { en: 'We will stay at home if it rains tomorrow.', uz: 'Agar ertaga yomg‘ir yog‘sa, uyda qolamiz.' },
      ],
    },
  ],
  intermediate: [
    {
      title: 'Second Conditional (Unreal Present)',
      formula: 'If + Past Simple, would + V1',
      explanationUz:
        'Hozirgi yoki kelajakdagi hayoliy, haqiqatdan yiroq vaziyatlarni tasvirlash uchun ishlatiladi. Barcha shaxslar uchun "was" o‘rniga "were" ishlatish akademik uslubda afzal.',
      examples: [
        { en: 'If I had more free time, I would learn another language.', uz: 'Agar bo‘sh vaqtim ko‘proq bo‘lganida, yana bir til o‘rganardim.' },
        { en: 'If I were you, I would start preparing early.', uz: 'Sizning o‘rningizda bo‘lganimda, tayyorgarlikni ertaroq boshlardim.' },
      ],
    },
    {
      title: 'Passive Voice (All Main Tenses)',
      formula: 'Subject + be (tense) + V3 (+ by agent)',
      explanationUz:
        'Harakatni kim bajarganidan ko‘ra harakatning o‘zi va natijasi muhimroq bo‘lganda (ayniqsa IELTS Writing Task 1 jarayon tasvirida) qo‘llaniladi.',
      examples: [
        { en: 'Thousands of electric cars are produced every month.', uz: 'Har oyda minglab elektromobillar ishlab chiqariladi.' },
        { en: 'The new bridge was built in 2025.', uz: 'Yangi ko‘prik 2025-yilda qurilgan.' },
      ],
    },
    {
      title: 'Defining & Non-Defining Relative Clauses',
      formula: 'Noun + who / which / that / whose + clause',
      explanationUz:
        'Ikki sodda gapni bitta murakkab gapga birlashtirib, ot haqida qo‘shimcha ma’lumot berish uchun ishlatiladi. IELTS Writing va Speaking ballini oshirishda muhim.',
      examples: [
        { en: 'Students who read regularly perform better in IELTS.', uz: 'Muntazam kitob o‘qiydigan talabalar IELTS da yaxshiroq natija ko‘rsatadi.' },
        { en: 'Tashkent, which is the capital of Uzbekistan, is growing rapidly.', uz: 'O‘zbekiston poytaxti bo‘lgan Toshkent jadal rivojlanmoqda.' },
      ],
    },
    {
      title: 'Used to vs Would (Past Habits)',
      formula: 'Subject + used to + V1',
      explanationUz:
        'O‘tmishda muntazam bajarilgan, ammo hozir to‘xtagan odat va holatlarni ifodalaydi. Holat fe’llari (live, be, know) bilan faqat "used to" ishlatiladi.',
      examples: [
        { en: 'I used to live in a small town before moving here.', uz: 'Bu yerga ko‘chishdan oldin kichik shaharchada yashardim.' },
        { en: 'She used to play the piano when she was a child.', uz: 'U bolaligida pianino chalar edi.' },
      ],
    },
    {
      title: 'Reported Speech (Indirect Statements)',
      formula: 'He said (that) + backshifted tense',
      explanationUz:
        'Birovning aytgan gapini o‘zlashtirib yetkazganda zamonlar bir pog‘ona o‘tgan zamonga suriladi (Present -> Past, will -> would).',
      examples: [
        { en: 'She said that she was preparing for her thesis.', uz: 'U dissertatsiyasiga tayyorlanayotganini aytdi.' },
        { en: 'The teacher told us that the test would start at 9 AM.', uz: 'O‘qituvchi bizga test soat 9:00 da boshlanishini aytdi.' },
      ],
    },
  ],
  'upper-intermediate': [
    {
      title: 'Third & Mixed Conditionals',
      formula: 'If + had V3, would have V3',
      explanationUz:
        'O‘tmishda sodir bo‘lmagan vaziyat va uning o‘tmishdagi yoki hozirgi natijasi haqida afsuslanish va tahlil bildirish uchun ishlatiladi.',
      examples: [
        { en: 'If they had invested in renewable energy earlier, pollution would have decreased.', uz: 'Agar ular qayta tiklanadigan energiyaga ertaroq sarmoya kiritganlarida, ifloslanish kamaygan bo‘lar edi.' },
        { en: 'If I had studied harder at school, I would be at university now.', uz: 'Maktabda qattiqroq o‘qiganimda, hozir universitetda bo‘lardim.' },
      ],
    },
    {
      title: 'Past Perfect vs Past Perfect Continuous',
      formula: 'had + V3 vs had been + V-ing',
      explanationUz:
        'O‘tmishdagi bir voqeadan oldin yakunlangan natija uchun Past Perfect, o‘sha voqeagacha ma’lum muddat davom etgan jarayon uchun Past Perfect Continuous ishlatiladi.',
      examples: [
        { en: 'By the time the train arrived, we had already bought the tickets.', uz: 'Poyezd kelgunicha biz chiptalarni allaqachon sotib olgan edik.' },
        { en: 'She was exhausted because she had been working for ten hours.', uz: 'U o‘n soat davomida ishlagani uchun holdan toygan edi.' },
      ],
    },
    {
      title: 'Modals of Deduction in the Past',
      formula: 'must have / might have / can’t have + V3',
      explanationUz:
        'O‘tmishdagi voqeaga dalillar asosida mantiqiy xulosa ("must have" — aniq shunday bo‘lgan) yoki taxmin ("might have") bildirish uchun ishlatiladi.',
      examples: [
        { en: 'The streets are wet; it must have rained heavily last night.', uz: 'Ko‘chalar ho‘l; kecha tunda kuchli yomg‘ir yog‘gan bo‘lsa kerak.' },
        { en: 'He can’t have forgotten the meeting; I reminded him.', uz: 'U uchrashuvni unutgan bo‘lishi mumkin emas; men unga eslatgandim.' },
      ],
    },
    {
      title: 'Participle Clauses (-ing / -ed)',
      formula: 'Having + V3, Main Clause | V-ing..., Main Clause',
      explanationUz:
        'IELTS Writing Task 2 da murakkab va ixcham akademik jumlalar tuzish uchun bir xil egaga tegishli ikki harakatni sifatdosh oboroti bilan birlashtiradi.',
      examples: [
        { en: 'Having analyzed the data, researchers reached a clear conclusion.', uz: 'Ma’lumotlarni tahlil qilib bo‘lgach, tadqiqotchilar aniq xulosaga kelishdi.' },
        { en: 'Faced with rising costs, many companies adopted remote work.', uz: 'O‘sib borayotgan xarajatlarga duch kelgan ko‘plab kompaniyalar masofaviy ishga o‘tdi.' },
      ],
    },
  ],
  advanced: [
    {
      title: 'Negative Inversion for Emphasis',
      formula: 'Not only / Seldom / Rarely + Auxiliary + S + V',
      explanationUz:
        'Gap boshiga inkor yoki cheklovchi ravishlarni olib chiqib, so‘roq gap tartibini qo‘llash orqali akademik nutqqa kuchli urg‘u beriladi (Band 8.0+ strukturasi).',
      examples: [
        { en: 'Not only does technology improve efficiency, but it also reduces human error.', uz: 'Texnologiya nafaqat samaradorlikni oshiradi, balki inson xatosini ham kamaytiradi.' },
        { en: 'Rarely have we seen such rapid urbanization in developing nations.', uz: 'Rivojlanayotgan mamlakatlarda bunday tezkor urbanizatsiyani kamdan-kam ko‘rganmiz.' },
      ],
    },
    {
      title: 'Cleft Sentences (It & What Clauses)',
      formula: 'What + S + V + is/was... | It is X that...',
      explanationUz:
        'Gapning eng muhim qismini alohida ajratib ko‘rsatish uchun ishlatiladi. IELTS Speaking Part 3 va Writing Task 2 da fikrni aniq ifodalashga yordam beradi.',
      examples: [
        { en: 'What governments need to prioritize is long-term educational reform.', uz: 'Hukumatlar birinchi o‘ringa qo‘yishi kerak bo‘lgan narsa bu uzoq muddatli ta’lim islohotidir.' },
        { en: 'It is personal discipline that ultimately determines success.', uz: 'Oxir-oqibat muvaffaqiyatni belgilaydigan narsa bu shaxsiy intizomdir.' },
      ],
    },
    {
      title: 'Subjunctive Mood in Formal English',
      formula: 'It is essential / vital that + S + V (bare infinitive)',
      explanationUz:
        'Rasmiy talab, zarurat va tavsiyalarni bildiruvchi sifatlardan keyin fe’l hech qanday qo‘shimchasiz (hatto he/she uchun ham -s siz) ishlatiladi.',
      examples: [
        { en: 'It is vital that every citizen have access to quality healthcare.', uz: 'Har bir fuqaro sifatli tibbiy xizmatdan foydalanish imkoniyatiga ega bo‘lishi muhimdir.' },
        { en: 'The committee recommended that the policy be implemented immediately.', uz: 'Qo‘mita siyosatni zudlik bilan amalga oshirishni tavsiya qildi.' },
      ],
    },
    {
      title: 'Nominalization & Hedging in IELTS Band 8+',
      formula: 'Verb phrase -> Noun phrase | It appears likely that...',
      explanationUz:
        'Akademik ingliz tilida harakatlarni ot so‘z turkumiga aylantirish (nominalization) va keskin hukm o‘rniga ehtiyotkor ilmiy iboralar (hedging) ishlatish yuqori ball keltiradi.',
      examples: [
        { en: 'The rapid expansion of cities has led to severe traffic congestion.', uz: 'Shaharlarni jadal kengayishi jiddiy tirbandliklarga olib keldi.' },
        { en: 'It appears plausible that automation will reshape global labor markets.', uz: 'Avtomatlashtirish global mehnat bozorlarini qayta shakllantirishi ehtimoldan xoli emas.' },
      ],
    },
  ],
};