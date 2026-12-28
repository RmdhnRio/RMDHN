import { LocalizedText } from './portfolioData';

export const FIGMA_TIMELINE_BOARD_URL =
  'https://www.figma.com/board/Ta32OD3eUaZbShVYvRsU9O/Kita-Bikin-Milestones-Rencana-Kita?node-id=0-1&p=f&t=AecrjHI1VdWWAoOX-0';

export interface TimelineExternalLink {
  label: string;
  url: string;
  kind: 'notion' | 'youtube' | 'web' | 'jobfair';
}

export interface TimelineChecklistItem {
  label: string;
  done: boolean;
  date?: string;
}

export interface JapaneseMilestone {
  id: string;
  code: string; // M01 .. M15
  index: string; // 01 .. 15
  year: 2025 | 2026;
  yearBanner: string;
  monthLabel: LocalizedText;
  weeks: string[];
  /** Authentic milestone title directly from FigJam board */
  milestoneTitle: string;
  /** Concise contextual subtitle / phase tag */
  phaseTag: string;
  /** Authentic FigJam month signature HEX (harmonized as crisp accent line/badge on dark obsidian) */
  themeHex: string;
  accent: 'emerald' | 'amber';
  isMajorCheckpoint?: boolean;
  /** Authentic personal highlight quote / FigPal quip from the board */
  personalQuote?: string;
  /** One-line honest summary grounded strictly in the FigJam board */
  summary: LocalizedText;
  /** Key badges surfaced on the compact card (e.g. exam dates, wins, side quests) */
  highlights: string[];
  /** Authentic 4 FigJam swimlanes */
  swimlanes: {
    milestones: string[];
    tasks: string[];
    stepsAndStrategies: string[];
    results: string[];
  };
  /** Optional real checklist items from FigJam `lil todo` / Review sections */
  checklist?: {
    title: string;
    items: TimelineChecklistItem[];
  };
  /** Optional real links & YouTube videos extracted from the board */
  links?: TimelineExternalLink[];
  /** Authentic Below-Timeline Archive ("Kata Chat GPT" / "Listed New Opportunity") */
  aiArchive?: {
    badge: string;
    title: string;
    summary: string;
    points: string[];
  };
}

export const JAPANESE_ROADMAP_STATS = {
  boardName: 'Kita Bikin Milestones (Rencana Kita)',
  duration: {
    en: '15 Months · Jan 2025 – Mar 2026',
    id: '15 Bulan · Jan 2025 – Mar 2026',
    jp: '15ヶ月間 · 2025年1月〜2026年3月',
  },
  trajectory: 'ZERO KANA → JLPT N4 (JUL 2025) → JLPT N3 (DEC 2025) → Q1 2026 MENSETSU',
  chaptersCount: '15 Milestones',
  swimlanesCount: '4 Swimlanes',
  archiveCount: '8 AI Mentor Logs',
} as const;

export const JAPANESE_TIMELINE_MILESTONES: JapaneseMilestone[] = [
  {
    id: 'm01-jan-2025',
    code: 'M01',
    index: '01',
    year: 2025,
    yearBanner: 'Kita Bikin Milestones Pribadi',
    monthLabel: { en: 'JAN 2025', id: 'JAN 2025', jp: '2025年1月' },
    weeks: ['05/01–11/01', '12/01–18/01', '19/01–25/01', '26/01–01/02'],
    milestoneTitle: 'Fondasi dari Belajar',
    phaseTag: 'ZERO → KANA & PLANNING',
    themeHex: '#DCCCFF',
    accent: 'emerald',
    personalQuote:
      '“Yeyy, in 1 month I managed to memorize Hiragana and Katakana while having to commute to the office, work in the office and still have to be a responsible husband.”',
    summary: {
      en: 'Started from zero: mapped the JLPT 2025 schedule, attended Study & Work Abroad Festival 2025 in Bogor, and memorized Hiragana & Katakana in 1 month.',
      id: 'Memulai dari nol: memetakan jadwal JLPT 2025, menghadiri Study & Work Abroad Festival 2025 di Bogor, dan hafal Hiragana & Katakana dalam 1 bulan.',
      jp: 'ゼロから始動。2025年JLPT日程を整理し、ボゴール留学・就職フェア参加と並行して1ヶ月でひらがな・カタカナを暗記。',
    },
    highlights: ['Hiragana (29 Jan)', 'Katakana (31 Jan)', 'Bogor Festival (25 Jan)'],
    swimlanes: {
      milestones: ['Milestone 1: "Fondasi dari Belajar"'],
      tasks: [
        'Consultation: steps to learn Japanese, independent vs. course, JLPT level target (min N4, Rio aiming for N3), and Japan 2025 dates.',
        'Discuss monthly savings allocation for Japan preparation.',
        'January Target (by Jan 31): Memorize Hiragana, Katakana, and basic Kanji.',
      ],
      stepsAndStrategies: [
        'Saturday discussion session & registered for “Study & Work Abroad Festival 2025” in Bogor (Jan 25).',
        'Commute to office & back home: Duolingo daily practice.',
        'At home: 30 minutes repeat writing Hiragana / Katakana / Kanji + Crunchy Nihongo reading practice.',
      ],
      results: [
        'Decided to study independently together & mapped JLPT Batch 1 (Jul 6, reg ~Mar 7) and Batch 2 (Dec 7).',
        'Completed Hiragana (29 Jan 2025), Katakana (31 Jan 2025), and Beberapa Kanji Mudah.',
        'Documented “Study & Work Abroad Festival 2025” in Bogor (25 Jan 2025) & progress screenshots (Jan 28 – Feb 03).',
      ],
    },
    checklist: {
      title: 'Jan 2025 · lil todo',
      items: [
        { label: 'Hiragana', done: true, date: '29 Jan 2025' },
        { label: 'Katakana', done: true, date: '31 Jan 2025' },
        { label: 'Beberapa Kanji Mudah', done: true },
      ],
    },
    links: [
      {
        label: 'Crunchy Nihongo! — Hiragana Reading Practice',
        url: 'https://crunchynihongo.com/hiragana-reading-practice/',
        kind: 'web',
      },
    ],
    aiArchive: {
      badge: 'KATA CHAT GPT · M01',
      title: '8-Pillar JLPT Study Resources Guide',
      summary:
        'Initial AI mentor breakdown covering Vocab, Kanji, Grammar, Listening, Reading, Speaking, Mock Exams, and Daily Study Plan.',
      points: [
        'Structured self-study roadmap built around commuting + 30-minute home writing drills.',
        'Balanced JLPT Batch 1 (July 6, 2025) and Batch 2 (December 7, 2025) target calendar.',
      ],
    },
  },
  {
    id: 'm02-feb-2025',
    code: 'M02',
    index: '02',
    year: 2025,
    yearBanner: 'Kita Bikin Milestones Pribadi',
    monthLabel: { en: 'FEB 2025', id: 'FEB 2025', jp: '2025年2月' },
    weeks: ['02/02–08/02', '09/02–15/02', '16/02–22/02', '23/02–01/03'],
    milestoneTitle: 'Pedoman Belajar',
    phaseTag: 'MINNA NO NIHONGO CH 1–10',
    themeHex: '#BDE3FF',
    accent: 'amber',
    personalQuote:
      '“Phew, in 1 full month I managed to learn 10 chapters of Minna No Nihongo.”',
    summary: {
      en: 'Purchased Minna no Nihongo, established the YouTube + Kanji Study + Notion re-recording workflow, and cleared Chapters 1–10 while preparing for JLPT registration “WAR”.',
      id: 'Membeli buku Minna no Nihongo, membangun metode belajar YouTube + Kanji Study + catat ulang di Notion, dan menuntaskan Bab 1–10 sambil bersiap “WAR” pendaftaran JLPT.',
      jp: 'みんなの日本語を購入し、YouTube＋Kanji Study＋Notion再整理の学習法を確立。1ヶ月で1〜10課を完走。',
    },
    highlights: ['Minna Ch 1–10 Done', '10 Notion Notes', 'JLPT “WAR” Prep'],
    swimlanes: {
      milestones: ['Milestone 2: "Pedoman Belajar"'],
      tasks: [
        'Start entering the “Minna no Nihongo” textbook.',
        'Prepare for “WAR” to register for the JLPT test (estimated Mar 5 – Mar 28, 2025).',
      ],
      stepsAndStrategies: [
        'During commute: practice Kanji, Hiragana, and Katakana at lighter frequency.',
        'Before/after Duolingo: study Minna no Nihongo via YouTube playlist + “Kanji Study” app.',
        'Re-record every lesson into Notion during free time at the office.',
      ],
      results: [
        'Completed Minna no Nihongo Chapters 1 to 10 (Feb 6 → Feb 27, 2025).',
        'Published 10 full structured lesson notes in Notion (“Minna No Nihongo 1 - 10 Notion”).',
      ],
    },
    checklist: {
      title: 'February · Minna no Nihongo 1–10',
      items: [
        { label: 'Chapter 1 & 2', done: true, date: '6 Feb 2025' },
        { label: 'Chapter 3', done: true, date: '9 Feb 2025' },
        { label: 'Chapter 4 & 5', done: true, date: '17–19 Feb 2025' },
        { label: 'Chapter 6 & 7', done: true, date: '23–25 Feb 2025' },
        { label: 'Chapter 8, 9 & 10', done: true, date: '26–27 Feb 2025' },
      ],
    },
    links: [
      {
        label: 'YouTube — Minna no Nihongo | Lesson 1',
        url: 'https://www.youtube.com/watch?v=1JephUxTHxg',
        kind: 'youtube',
      },
    ],
    aiArchive: {
      badge: 'KATA CHAT GPT · M02',
      title: 'Weekly Study Schedule & 9-Row Resource Frequency Table',
      summary:
        'Cadence blueprint balancing Mon–Fri (2h/day) and Sat–Sun (4h/day) with monthly KPIs.',
      points: [
        'Mon–Fri 2 hours (commute + office Notion notes + evening review).',
        'Sat–Sun 4 hours deep grammar/chapter synthesis & weekly KPI check.',
      ],
    },
  },
  {
    id: 'm03-mar-2025',
    code: 'M03',
    index: '03',
    year: 2025,
    yearBanner: 'Kita Bikin Milestones Pribadi',
    monthLabel: { en: 'MAR 2025', id: 'MAR 2025', jp: '2025年3月' },
    weeks: ['02/03–08/03', '09/03–15/03', '16/03–22/03', '23/03–29/03'],
    milestoneTitle: 'Pendaftaran JLPT',
    phaseTag: 'QUOTA SECURED + CH 11–20',
    themeHex: '#FFE8A3',
    accent: 'emerald',
    personalQuote: '“Successfully got the JLPT quota, Yeyy!!”',
    summary: {
      en: 'Won the March 12 JLPT N4 registration quota, joined Kaiwa Basic N5/N4 class (3×/week), and completed Minna no Nihongo Chapters 11–20 in Notion.',
      id: 'Berhasil mendapatkan kuota pendaftaran JLPT N4 pada 12 Maret, mengikuti kelas Kaiwa Basic N5/N4 (3×/minggu), serta menuntaskan Minna no Nihongo Bab 11–20 di Notion.',
      jp: '3月12日のJLPT N4申込枠を獲得！週3回の初級会話クラスと並行し、みんなの日本語11〜20課をNotionで完走。',
    },
    highlights: ['JLPT Quota Won (12 Mar)', 'Kaiwa Basic 3×/wk', 'Minna Ch 11–20'],
    swimlanes: {
      milestones: ['Milestone 3: "Pendaftaran JLPT"'],
      tasks: [
        'Compete for JLPT 2025A registration opening on March 12th and finalize target N-level (N4).',
        'Attend paid Kaiwa Basic N5/N4 class 3 times a week.',
      ],
      stepsAndStrategies: [
        'Adopted Effective N4 Roadmap: Mar (Ch 11–20 + Rev 1–10), Apr (Ch 21–30 + Rev 11–20), May (Ch 31–40 + N4 drills), Jun (Full Rev 1–40 + mocks), Jul (Listening & exam).',
        'Noted Ch 41–50 lean toward N3 so N4 focus prioritizes total review of Ch 1–40 first.',
        'Flagged Ch 1–10 review backlog to catch up immediately in April.',
      ],
      results: [
        'Successfully secured JLPT N4 quota on 12 Mar 2025!',
        'Completed Minna no Nihongo Chapters 11–20 (Mar 6 → Mar 28, 2025) in Notion.',
      ],
    },
    checklist: {
      title: 'March · Minna no Nihongo 11–20',
      items: [
        { label: 'Chapter 11–14', done: true, date: '6–14 Mar 2025' },
        { label: 'Chapter 15–17', done: true, date: '18–21 Mar 2025' },
        { label: 'Chapter 18–20', done: true, date: '24–28 Mar 2025' },
      ],
    },
    aiArchive: {
      badge: 'LISTED NEW OPPORTUNITY · M03',
      title: 'Japan Tech Career Portals Watchlist',
      summary:
        'Pinned below March with a giant Thumbtack — target Japan engineering job boards & companies.',
      points: [
        'Companies: Woven by Toyota, Rakuten (Fullstack & Android), Money Forward, Mercari.',
        'Portals: RiseFor Career, Indeed JP, Wantedly, Findy Code.',
      ],
    },
  },
  {
    id: 'm04-apr-2025',
    code: 'M04',
    index: '04',
    year: 2025,
    yearBanner: 'Kita Bikin Milestones Pribadi',
    monthLabel: { en: 'APR 2025', id: 'APR 2025', jp: '2025年4月' },
    weeks: ['30/03–05/04', '06/04–12/04', '13/04–19/04', '20/04–26/04', '27/04–03/05'],
    milestoneTitle: 'Strategi Konsistensi Belajar',
    phaseTag: 'ANKI > DUOLINGO + CH 21–30',
    themeHex: '#AFF4C6',
    accent: 'amber',
    personalQuote: '“This month the frequency of studying via Anki is much higher than Duolingo.”',
    summary: {
      en: 'Shifted heavily from Duolingo to Anki SRS, finished Review Chapters 1–10 & 11–20, and pushed through Minna no Nihongo Chapters 21–30 despite an April office module release.',
      id: 'Beralih jauh lebih intens ke Anki dibanding Duolingo, merampungkan Review Bab 1–10 & 11–20, dan menuntaskan Minna no Nihongo Bab 21–30 meski sempat tertekan rilis modul kantor.',
      jp: 'DuolingoからAnki中心へシフト。1〜10課・11〜20課の復習を完了し、業務リリースと並行して21〜30課を推進。',
    },
    highlights: ['Anki > Duolingo', 'Rev Ch 1–20 Done', 'Minna Ch 21–30'],
    swimlanes: {
      milestones: ['Milestone 4: "Strategi Konsistensi Belajar"'],
      tasks: [
        'Add Review Chapters 11–20 to the monthly checklist after catching up on Ch 1–10.',
        'Prioritize Anki SRS study frequency far above Duolingo.',
      ],
      stepsAndStrategies: [
        'Replaced passive app streaks with targeted Anki vocabulary & kanji reviews.',
        'Tracked chapter-by-chapter review checklists alongside new Minna II lessons.',
      ],
      results: [
        'Completed Review Chapter 1–10 & Review Bab 11–20 checklists.',
        'Completed Minna no Nihongo Chapters 21–30 in Notion (4 Apr → 19 May 2025).',
      ],
    },
    checklist: {
      title: 'April · Ch 21–30 & Reviews',
      items: [
        { label: 'Review Chapter 1–10', done: true },
        { label: 'Review Bab 11–20 (10 pills)', done: true },
        { label: 'Minna no Nihongo Ch 21–26', done: true, date: '4–29 Apr 2025' },
        { label: 'Minna no Nihongo Ch 27–30 (catch-up)', done: true, date: '7–19 May 2025' },
      ],
    },
    aiArchive: {
      badge: 'KATA CHAT GPT · M04',
      title: '5-Month Accelerated JLPT N4 Roadmap (Feb → June)',
      summary: 'Tailored pace adjustment specifically designed for full-time working developers.',
      points: [
        'Structured around high-ROI Anki + structured grammar reviews instead of low-yield gamified drills.',
      ],
    },
  },
  {
    id: 'm05-may-2025',
    code: 'M05',
    index: '05',
    year: 2025,
    yearBanner: 'Kita Bikin Milestones Pribadi',
    monthLabel: { en: 'MAY 2025', id: 'MEI 2025', jp: '2025年5月' },
    weeks: ['04/05–10/05', '11/05–17/05', '18/05–24/05', '25/05–31/05'],
    milestoneTitle: 'Harus lebih extra miles',
    phaseTag: 'CHANGE OF PLAN // AI NOTION ENGINE',
    themeHex: '#C6FAF6',
    accent: 'emerald',
    personalQuote: '“Change of Plan! Stop Making Excuses.”',
    summary: {
      en: 'Honest audit of April’s office workload dip led to a breakthrough: engineered a custom ChatGPT Canvas prompt trained on his own Notion Markdown style—clearing Chapters 31–40 in just 11 days!',
      id: 'Evaluasi jujur penurunan April melahirkan terobosan: merancang prompt ChatGPT Canvas sesuai gaya tulisan Notion pribadi—langsung menuntaskan Bab 31–40 hanya dalam 11 hari!',
      jp: '4月の失速を率直に振り返り大転換。自身のNotion書式を学習させたChatGPT Canvasプロンプトを構築し、わずか11日間で31〜40課を完走！',
    },
    highlights: ['Stop Making Excuses', 'GPT→Notion Workflow', 'Ch 31–40 in 11 Days'],
    swimlanes: {
      milestones: ['Milestone 5: "Harus lebih extra miles"'],
      tasks: [
        'May 3–4: Finish Review of Minna no Nihongo Chapters 16–20.',
        'Replace slow YouTube consumption with AI-generated study material matching personal Notion writing style.',
      ],
      stepsAndStrategies: [
        'Post-mortem on April dip: office module release (Apr 17–29), Duolingo inefficiency, and dropped “One sentence a day” routine.',
        'Catch-up plan: Ignore Duolingo ranking, revive “one sentence a day”, ramp up Anki & Notion, Stop Making Excuses.',
        'Engineered custom ChatGPT Canvas prompt with exported Notion .md (3 parts: sentence + inline furigana, romaji, ID translation, syntax rules, 2–3 examples & JLPT tips).',
      ],
      results: [
        'Completed Review Bab 21–30 & generated Notion AI Canvas templates.',
        'Blazed through Minna no Nihongo Chapters 31–40 in Notion from 21 May to 31 May 2025!',
      ],
    },
    checklist: {
      title: 'May · 11-Day Sprint Ch 31–40',
      items: [
        { label: 'Review Bab 21–30', done: true },
        { label: 'Minna Ch 31–35 (AI Notion Template)', done: true, date: '21–24 May 2025' },
        { label: 'Minna Ch 36–40 (AI Notion Template)', done: true, date: '26–31 May 2025' },
      ],
    },
    aiArchive: {
      badge: 'KATA CHAT GPT · M05',
      title: 'Japan Fullstack Developer Salary Benchmark',
      summary:
        'Market research benchmark for 4 yrs experience (C#, Kotlin/Java Android, Flutter, VB.NET, SQL Server, Figma).',
      points: [
        'Target compensation range in Japan: ¥5M – ¥8M / year (~¥416k – ¥666k / month).',
        'Confirmed strong leverage of cross-platform Mobile + Enterprise .NET stack.',
      ],
    },
  },
  {
    id: 'm06-jun-2025',
    code: 'M06',
    index: '06',
    year: 2025,
    yearBanner: 'Kita Bikin Milestones Pribadi',
    monthLabel: { en: 'JUN 2025', id: 'JUN 2025', jp: '2025年6月' },
    weeks: ['01/06–07/06', '08/06–14/06', '15/06–21/06', '22/06–28/06'],
    milestoneTitle: 'Tetap semangat walaupun keteteran',
    phaseTag: 'N4 DRILLS + AI EXAM TUTOR',
    themeHex: '#FFC2EC',
    accent: 'amber',
    personalQuote: '“Make GPTs check your answers & rebuild re-learn materials from every wrong question.”',
    summary: {
      en: 'Deferred Minna Ch 41–50 to July to stay razor-focused on JLPT N4 drills: split morning/evening Anki commute (N4→work, N5→home), built a custom GPT exam grader, and practiced Choukai.',
      id: 'Menunda Minna Bab 41–50 ke Juli agar fokus penuh pada latihan JLPT N4: Anki N4 berangkat / N5 pulang, melatih GPT sebagai korektor soal ujian, dan latihan Choukai YouTube.',
      jp: '41〜50課を7月へ調整しJLPT N4対策へ全集中。出勤Anki N4・帰宅Anki N5、過去問AI添削、聴解YouTube演習を実行。',
    },
    highlights: ['Review Bab 31–40', 'Custom GPT Exam Grader', 'N4 Listening Drills'],
    swimlanes: {
      milestones: ['Milestone 6: "Tetap semangat walaupun keteteran"'],
      tasks: [
        'Complete Review Bab 21–30 and Review Bab 31–40.',
        'Main June focus: JLPT N4 practice questions, Vocab & Kanji, Reading, and Listening.',
        'Moved Minna no Nihongo Ch 41–50 continuation to July.',
      ],
      stepsAndStrategies: [
        'Daily commute split: Going to work → Anki Flashcard N4; Going home → Anki Flashcard N5.',
        'Collected past JLPT N4 test sheets (2023 & 2024 PDFs) and fed them to GPT as personal exam assistant.',
        'Used GPT to correct answers, map missed items back to Minna chapters, and generate targeted re-learn notes.',
        'Practiced JLPT N4 Choukai listening tests via YouTube.',
      ],
      results: [
        'Completed Review Bab 31–40 checklist & past-paper GPT workflow.',
      ],
    },
    links: [
      {
        label: 'LearnJapaneseAZ — JLPT N4 Practice Hub',
        url: 'https://learnjapaneseaz.com/jlpt/jlpt-n4',
        kind: 'web',
      },
      {
        label: 'JLPT N4 — 7/2024 with Answers',
        url: 'https://learnjapaneseaz.com/jlpt-n4-7-2024.html',
        kind: 'web',
      },
      {
        label: 'YouTube — JLPT N4 Listening Practice Test 2025 (ちょうかい)',
        url: 'https://www.youtube.com/watch?v=v38qUhLDFTM',
        kind: 'youtube',
      },
    ],
    aiArchive: {
      badge: 'KATA CHAT GPT · M06',
      title: '3-Part AI Career Strategy & Multi-Focus Matrix',
      summary:
        'Strategic deep dive on Japanese recruiter JLPT evaluation, Kaiwa integration, and AI/LLM portfolio projects.',
      points: [
        'How Japanese recruiters weigh JLPT level vs. sub-scores.',
        'Integrating Kaiwa into N3 preparation alongside a 6-row multi-focus schedule.',
        'Sparked the July side-quest: building real AI/LLM portfolio products.',
      ],
    },
  },
  {
    id: 'm07-jul-2025',
    code: 'M07',
    index: '07',
    year: 2025,
    yearBanner: 'Kita Bikin Milestones Pribadi',
    monthLabel: { en: 'JUL 2025', id: 'JUL 2025', jp: '2025年7月' },
    weeks: ['29/06–05/07', '06/07–12/07', '13/07–19/07', '20/07–26/07', '27/07–02/08'],
    milestoneTitle: 'The Test',
    phaseTag: 'JLPT N4 EXAM (JUL 6) + AI SIDE-QUEST',
    themeHex: '#F24822',
    accent: 'emerald',
    isMajorCheckpoint: true,
    personalQuote: '“JLPT N4 Done, waiting for result...”',
    summary: {
      en: 'Sat for the official JLPT N4 exam on July 6, 2025! While waiting for results and managing peak office workload, sparked a new milestone: building an AI/LLM product on Google Cloud.',
      id: 'Menghadapi ujian resmi JLPT N4 pada 6 Juli 2025! Sembari menunggu hasil dan menghadapi beban kerja kantor, memulai milestone baru: membangun produk integrasi AI/LLM di Google Cloud.',
      jp: '2025年7月6日、JLPT N4本番を受験！結果待ちと繁忙期の合間に、Google Cloudを活用したAI/LLMプロダクト開発に着手。',
    },
    highlights: ['JLPT N4 Exam (6 Jul)', 'Waiting for Result', 'AI / LLM Product Start'],
    swimlanes: {
      milestones: ['Milestone 7: "The Test"'],
      tasks: [
        'JLPT Exam Date: July 6, 2025.',
        'Start learning to build an AI / LLM project using Google Cloud features.',
      ],
      stepsAndStrategies: [
        'New Milestone parallel track: Build a real product integrating AI.',
      ],
      results: [
        'JLPT N4 Exam completed (July 6, 2025) — entered waiting mode (orange capybara + red toque).',
        'Started building the AI product landing page while deferring Ch 41–50 due to primary office workload.',
      ],
    },
    aiArchive: {
      badge: 'KATA CHAT GPT · M07',
      title: 'Complete JLPT N3 Roadmap (Aug → Dec 7, 2025)',
      summary:
        'End-to-end 4-month N3 battle plan built around Nihongo Sou Matome N3 right after finishing N4.',
      points: [
        'Mapped post-N4 transition from August through the December 7, 2025 JLPT N3 exam date.',
      ],
    },
  },
  {
    id: 'm08-aug-2025',
    code: 'M08',
    index: '08',
    year: 2025,
    yearBanner: 'Kita Bikin Milestones Pribadi',
    monthLabel: { en: 'AUG 2025', id: 'AGU 2025', jp: '2025年8月' },
    weeks: ['03/08–09/08', '10/08–16/08', '17/08–23/08', '24/08–30/08'],
    milestoneTitle: 'Hasil dari Kerja keras',
    phaseTag: 'JLPT N4 PASSED + CLOUD AI AGENT',
    themeHex: '#BD1563',
    accent: 'emerald',
    isMajorCheckpoint: true,
    personalQuote: '“Nailed it! Official JLPT N4 Passed (Aug 25) → Immediately registered JLPT N3 (Aug 26)!”',
    summary: {
      en: 'Official JLPT N4 PASSED on August 25, 2025! Registered for December JLPT N3 the very next day (Aug 26), shipped a Cloud LLM Email Auto-Reply Agent, and cleared Minna Ch 41–42.',
      id: 'Resmi LULUS JLPT N4 pada 25 Agustus 2025! Keesokan harinya (26 Agu) langsung mendaftar JLPT N3 Desember, menjalankan Cloud AI/LLM Email Agent, dan menuntaskan Minna Bab 41–42.',
      jp: '8月25日にJLPT N4正式合格！翌26日に12月N3へ即申込。クラウドLLMメール自動返信エージェントも稼働開始。',
    },
    highlights: ['JLPT N4 PASSED (25 Aug)', 'N3 Reg Confirmed (26 Aug)', 'Cloud LLM Email Agent'],
    swimlanes: {
      milestones: ['Milestone 8: "Hasil dari Kerja keras"'],
      tasks: [
        'Finish Minna no Nihongo up to Chapter 50 (resumed Ch 41–42).',
        'Build at least one program integrated with AI / LLM.',
        'Check JLPT N4 result on August 25 & register for December JLPT N3 on August 26.',
      ],
      stepsAndStrategies: [
        'Shipped a real Cloud-side AI Agent processing emails with LLM integration to automate replies.',
        'Decided to finish remaining Minna Ch 43–50 in installments while kicking off N3.',
      ],
      results: [
        'Official JLPT N4 Result Certificate — PASSED! (25 Aug 2025).',
        'Secured JLPT N3 December 2025 Registration (26 Aug 2025).',
        'Cloud Email AI/LLM Agent live & Minna Ch 41–42 completed.',
      ],
    },
    checklist: {
      title: 'August · Major Wins',
      items: [
        { label: 'Official JLPT N4 Passed', done: true, date: '25 Aug 2025' },
        { label: 'JLPT N3 Dec Registration Confirmed', done: true, date: '26 Aug 2025' },
        { label: 'Cloud Email LLM Agent Running', done: true },
        { label: 'Minna no Nihongo Ch 41 & 42', done: true },
      ],
    },
    aiArchive: {
      badge: 'KATA CHAT GPT · M08',
      title: 'Live AI-Generated Notion Grammar Note (Day 24)',
      summary:
        'Saved live example of the custom GPT→Notion grammar note format: 〜つまり / 〜そのため / 〜その結果 / 〜なぜなら.',
      points: [
        'Demonstrated how N3 discourse connectors were synthesized into repeatable daily Notion study pages.',
      ],
    },
  },
  {
    id: 'm09-sep-2025',
    code: 'M09',
    index: '09',
    year: 2025,
    yearBanner: 'Kita Bikin Milestones Pribadi',
    monthLabel: { en: 'SEP 2025', id: 'SEP 2025', jp: '2025年9月' },
    weeks: ['31/08–06/09', '07/09–13/09', '14/09–20/09', '21/09–27/09'],
    milestoneTitle: '1st Month into the N3',
    phaseTag: 'SOU MATOME N3 DAY 1–24',
    themeHex: '#6915BD',
    accent: 'amber',
    personalQuote: '“You better not slacking again next time — I’m currently finished 24 Chapters!”',
    summary: {
      en: 'Launched into JLPT N3 at full speed: registered for private Job Matching classes, ran 40+40 min Anki N3 Kanji commutes, and finished 24 Days of Nihongo Sou Matome N3 in Notion!',
      id: 'Tancap gas ke JLPT N3: daftar kelas privat dengan Job Matching, 40+40 menit Anki Kanji N3 saat pulang-pergi, dan menuntaskan 24 Hari Nihongo Sou Matome N3 di Notion!',
      jp: 'JLPT N3へ本格突入。ジョブマッチング付きプライベート受講、往復40+40分のAnki N3漢字、総まとめN3を24日分Notion完走！',
    },
    highlights: ['Sou Matome Day 1–24', '40+40m Anki Commute', 'Private Job Matching Class'],
    swimlanes: {
      milestones: ['Milestone 9: "1st Month into the N3"'],
      tasks: [
        'Study Japanese more intensively: Nihongo Sou Matome N3, N3 Kanji, optional 7 PM class, re-learn Katakana, and weekend Minna.',
      ],
      stepsAndStrategies: [
        'Registered for private classes with Job Matching to increase Japan relocation odds.',
        '7 PM Nihongo Sou Matome N3 sessions + 40+40 min daily commute N3 Kanji via Anki + Katakana refresh on Duolingo.',
        'Knowledge-base GPT pipeline: fed internet N3 materials + previous Notion notes to generate custom-styled study pages for re-writing.',
      ],
      results: [
        'Completed 24 Notion Day Notes of Nihongo Sou Matome N3 (Day 1 on 2 Sept → Day 24 on 30 Sept 2025)!',
        'Deferred final Minna Ch 43–50 to October (with Angry Egg warning: “You better not slacking again next time”).',
      ],
    },
    checklist: {
      title: 'September · Sou Matome N3',
      items: [
        { label: 'Nihongo Sou Matome N3 · Day 1 – Day 12', done: true, date: '2–15 Sep 2025' },
        { label: 'Nihongo Sou Matome N3 · Day 13 – Day 24', done: true, date: '16–30 Sep 2025' },
        { label: 'Daily 40+40m Commute N3 Kanji (Anki)', done: true },
      ],
    },
  },
  {
    id: 'm10-oct-2025',
    code: 'M10',
    index: '10',
    year: 2025,
    yearBanner: 'Kita Bikin Milestones Pribadi',
    monthLabel: { en: 'OCT 2025', id: 'OKT 2025', jp: '2025年10月' },
    weeks: ['28/09–04/10', '05/10–11/10', '12/10–18/10', '19/10–25/10', '26/10–01/11'],
    milestoneTitle: '2nd Month into the N3',
    phaseTag: 'MINNA DONE + RAKUTEN CV + DOKKAI',
    themeHex: '#FF9E42',
    accent: 'emerald',
    personalQuote: '“Minna Ch 43–50 COMPLETED + Oct 31 Rakuten JobConnect CV Submission!”',
    summary: {
      en: 'Subscribed to GPT Plus for 3 months, finally finished Minna no Nihongo Ch 43–50 (book complete!), cleared Sou Matome Day 25–36 + 3 weeks of Dokkai, and built EN & JP CVs for Rakuten JobConnect (Oct 31).',
      id: 'Berlangganan GPT Plus 3 bulan, menuntaskan tuntas Minna no Nihongo Bab 43–50 (buku selesai!), Sou Matome Hari 25–36 + 3 minggu Dokkai, serta menyusun CV Inggris & Jepang untuk Rakuten JobConnect (31 Okt).',
      jp: 'GPT Plus契約、みんなの日本語43〜50課完全制覇、総まとめ25〜36日＋読解3週間、さらに10/31楽天JobConnect向け日英CV提出まで完遂！',
    },
    highlights: ['Minna Ch 50 Complete!', 'Sou Matome Day 25–36', 'Rakuten CV (31 Oct)'],
    swimlanes: {
      milestones: ['Milestone 10: "2nd Month into the N3"'],
      tasks: [
        'Subscribed to GPT Plus (3 months) for Daily Sentence, Bunpou generation, and Dokkai focus.',
        'Evaluated October sweet spot for English proficiency test (TOEFL/TOEIC) ahead of year-end CV.',
        'URGENT (Oct 31): Build English CV & Japanese CV and submit to jobconnect Rakuten Online Interview!',
      ],
      stepsAndStrategies: [
        'Discussed new opportunity & EN/JP CV building with GPTs and Sensei + Mensetsu prep with Sensei.',
        'Kept morale fun with Halloween touches on the board (Spooky Wolf, Lizard Man ?, Pumpkin Carving).',
      ],
      results: [
        'Completed Minna no Nihongo Chapters 43–50 — ENTIRE 50-CHAPTER TEXTBOOK FINISHED!',
        'Completed Nihongo Sou Matome N3 Part 2 (Day 25–36, Oct 2–8) + 3 Weeks of Dokkai (18 days total).',
        'Completed Rakuten EN/JP CV & interview prep checklist.',
      ],
    },
    checklist: {
      title: 'October · High-Output Stack',
      items: [
        { label: 'Minna no Nihongo Ch 43–50 (Book Complete!)', done: true },
        { label: 'Nihongo Sou Matome N3 · Day 25–36', done: true, date: '2–8 Oct 2025' },
        { label: 'Dokkai Drills · Week 1, 2 & 3 (18 Days)', done: true },
        { label: 'Submit EN & JP CV to Rakuten JobConnect', done: true, date: '31 Oct 2025' },
      ],
    },
  },
  {
    id: 'm11-nov-2025',
    code: 'M11',
    index: '11',
    year: 2025,
    yearBanner: 'Kita Bikin Milestones Pribadi',
    monthLabel: { en: 'NOV 2025', id: 'NOV 2025', jp: '2025年11月' },
    weeks: ['02/11–08/11', '09/11–15/11', '16/11–22/11', '23/11–29/11'],
    milestoneTitle: 'Last Month into the N3',
    phaseTag: '4-WEEK SPRINT + JAPAN JOB FAIR',
    themeHex: '#5AD8CC',
    accent: 'amber',
    personalQuote: '“Me and GPTs decided to build a 4 week sprint to prepare for the exam — Belajar itu susah banget.”',
    summary: {
      en: 'Executed a disciplined 4-Week JLPT N3 Exam Sprint co-designed with GPTs, documented the candid “Belajar itu susah banget” Notion journal, bought a formal suit, and attended the Nov 29 Japan Job Fair.',
      id: 'Menjalankan 4-Week Sprint ujian JLPT N3 bersama GPTs, menulis refleksi jujur “Belajar itu susah banget” di Notion, menyiapkan jas formal, dan menghadiri Japan Job Fair pada 29 November 2025.',
      jp: 'GPTと組んだ4週間N3直前スプリントを完遂。「Belajar itu susah banget」Notion記録、就活用スーツ購入、11/29日本ジョブフェア参加を達成。',
    },
    highlights: ['4-Week N3 Sprint', 'Japan Job Fair (29 Nov)', 'Formal Suit Ready'],
    swimlanes: {
      milestones: ['Milestone 11: "Last Month into the N3"'],
      tasks: [
        'Execute a 4-week intensive exam preparation sprint co-built with GPTs.',
        'Attend Japan Internship Global Job Fair for Indonesians on 29 November 2025 & prepare a formal suit.',
      ],
      stepsAndStrategies: [
        'Followed the 4-Week JLPT N3 Sprint Schedule across four dedicated weekly checklists (Weeks 1–4).',
        'Tracked raw study struggles & breakthroughs in Notion (“Belajar itu susah banget”).',
      ],
      results: [
        'Completed all 4 Weekly N3 Sprint checklists (Week 1 → Week 4 crossing into December).',
        'Secured formal interview suit & attended the Japan Job Fair (Nov 29, 2025).',
      ],
    },
    checklist: {
      title: 'November · 4-Week Exam Sprint',
      items: [
        { label: 'Sprint Week 1 Checklist', done: true },
        { label: 'Sprint Week 2 Checklist', done: true },
        { label: 'Sprint Week 3 Checklist', done: true },
        { label: 'Sprint Week 4 Checklist (into Dec)', done: true },
        { label: 'Formal Suit + Japan Job Fair', done: true, date: '29 Nov 2025' },
      ],
    },
    links: [
      {
        label: 'Notion — “Belajar itu susah banget”',
        url: 'https://www.notion.so/rmdhn-learnings/Belajar-itu-susah-banget-29dd06b0409280f89b7dc2a7eb243fad?source=copy_link',
        kind: 'notion',
      },
      {
        label: 'Japan Internship Global Job Fair (29 Nov 2025)',
        url: 'https://japaninternshipglobal.go.jp/jobfair/forindonesians',
        kind: 'jobfair',
      },
    ],
  },
  {
    id: 'm12-dec-2025',
    code: 'M12',
    index: '12',
    year: 2025,
    yearBanner: 'Kita Bikin Milestones Pribadi',
    monthLabel: { en: 'DEC 2025', id: 'DES 2025', jp: '2025年12月' },
    weeks: ['30/11–06/12', '07/12–13/12', '14/12–20/12', '21/12–27/12', '28/12–03/01'],
    milestoneTitle: 'The Test to Prove Everything',
    phaseTag: 'JLPT N3 EXAM (07 DEC 2025)',
    themeHex: '#FFFFFF',
    accent: 'emerald',
    isMajorCheckpoint: true,
    personalQuote: '“JLPT N3 Done, waiting for result...”',
    summary: {
      en: 'Calm monochrome climax of Year 2025: sat for the decisive JLPT N3 exam on 07 December 2025, then spent the rest of December recharging on work and passion projects while awaiting the verdict.',
      id: 'Klimaks monokrom tahun 2025: menghadapi ujian penentuan JLPT N3 pada 7 Desember 2025, lalu memfokuskan sisa Desember pada pekerjaan dan passion project sembari menanti hasil.',
      jp: '2025年の集大成。12月7日に運命のJLPT N3を受験完了。結果発表を待ちつつ、年末は本業とパッションプロジェクトへ集中。',
    },
    highlights: ['JLPT N3 Exam (07 Dec)', 'Waiting for Verdict', 'Work & Passion Project'],
    swimlanes: {
      milestones: ['Milestone 12: "The Test to Prove Everything"'],
      tasks: [
        'JLPT N3 Official Exam Day — 07/12/2025.',
        'Spend the rest of December focusing on work and Passion Project.',
      ],
      stepsAndStrategies: [
        'Finished Sprint Week 4 cleanly right into Dec 7 exam morning.',
        'Balanced post-exam recovery with creative engineering momentum.',
      ],
      results: [
        'JLPT N3 Exam Completed (07/12/2025) — waiting for result (callback to July’s capybara scene, now with Pink Toque!).',
        'Direct cross-year beam carries straight into January 2026 Certificate Reveal →',
      ],
    },
  },
  {
    id: 'm13-jan-2026',
    code: 'M13',
    index: '13',
    year: 2026,
    yearBanner: 'New Milestones · The Big League',
    monthLabel: { en: 'JAN 2026', id: 'JAN 2026', jp: '2026年1月' },
    weeks: ['04/01–10/01', '11/01–17/01', '18/01–24/01', '25/01–31/01'],
    milestoneTitle: 'The Foundation of Speaking',
    phaseTag: 'JLPT N3 PASSED // SPEAKING OKR',
    themeHex: '#F849C1',
    accent: 'emerald',
    isMajorCheckpoint: true,
    personalQuote: '“The Big League: JLPT N3 Certificate Revealed! Now building real speaking foundations.”',
    summary: {
      en: 'Entered “The Big League” 2026! Celebrated the official JLPT N3 Result Certificate reveal, then shifted into structured OKR pillars: Practice, 自己紹介, Listening Mensetsu, and Rerun Learning.',
      id: 'Memasuki “The Big League” 2026! Merayakan rilis Sertifikat Lulus JLPT N3, lalu beralih ke OKR terstruktur: Practice, 自己紹介, Listening Mensetsu, dan Rerun Learning.',
      jp: '2026年「The Big League」開幕！JLPT N3合格証書を達成し、Practice・自己紹介・面接聴解・復習の4本柱OKRへ移行。',
    },
    highlights: ['JLPT N3 PASSED!', '4 Speaking Pillars', '2x Jiko-Shoukai Recorded'],
    swimlanes: {
      milestones: ['Milestone 13: "The Foundation of Speaking" (New Milestones · The Big League)'],
      tasks: [
        '4 Core OKR Pillars: Practice · 自己紹介 · Listening · Rerun Learning.',
      ],
      stepsAndStrategies: [
        'Daily routine (≥5 days/wk): 10–15m shadowing (Nihongo con Teppei) + 5–10m self-talk.',
        'Draft 5 core Mensetsu Q&As in Notion (JP + romaji + ID) & master 2 Jiko-shoukai versions (30–40s & 60–90s, recorded ≥3× without reading).',
        'Watch ≥8–10 Japanese HR/転職 interview videos + rerun Hiragana/Katakana/Kanji writing.',
      ],
      results: [
        'JLPT N3 Result Certificate Reveal — PASSED! (Sparkles + Thumbs Up Cherries + Ooh celebration!).',
        'Completed Q1 Speaking checklist, curated Japanese podcast videos, and logged Upcoming Project Ideas (Movie Booking, Music/Podcast/Audiobook, Coffee/Burma App).',
      ],
    },
    links: [
      {
        label: 'YouTube — 会話のアドバイス / Get better slowly (Japanese Podcast)',
        url: 'https://www.youtube.com/watch?v=C9VabhxOPbA',
        kind: 'youtube',
      },
      {
        label: 'YouTube — 言語学習に必要なこと / Language training to learn to speak',
        url: 'https://www.youtube.com/watch?v=S3I_sUtcN_E',
        kind: 'youtube',
      },
    ],
  },
  {
    id: 'm14-feb-2026',
    code: 'M14',
    index: '14',
    year: 2026,
    yearBanner: 'New Milestones · The Big League',
    monthLabel: { en: 'FEB 2026', id: 'FEB 2026', jp: '2026年2月' },
    weeks: ['01/02–07/02', '08/02–14/02', '15/02–21/02', '22/02–28/02'],
    milestoneTitle: 'Mensetsu Mentality',
    phaseTag: 'JTC CLASS + 50 MENSETSU Q&A',
    themeHex: '#3DADFF',
    accent: 'amber',
    personalQuote:
      '“19 Jan – 23 Feb JTC Class Done: Draft 1 Rirekisho, Draft 1 Shokureki, 50 Mensetsu Q&A & Etiquette!”',
    summary: {
      en: 'Focused on 3 Mensetsu pillars (Answering, Explaining, Questioning): completed JTC class (Jan 19 – Feb 23), drafted 履歴書 & 職務経歴書, mastered 50 Mensetsu questions, and rehearsed DMS/IPE project stories.',
      id: 'Berfokus pada 3 pilar Mensetsu (Answering, Explaining, Questioning): menuntaskan kelas JTC (19 Jan – 23 Feb), draf 履歴書 & 職務経歴書, 50 pertanyaan Mensetsu, serta cerita proyek DMS/IPE.',
      jp: '面接の3本柱（応答・説明・逆質問）を強化。JTCクラス修了（1/19〜2/23）により履歴書・職務経歴書初稿、面接50問、実務プロジェクト説明を整備。',
    },
    highlights: ['JTC Class Done', '50 Mensetsu Q&A', 'Draft 履歴書 & 職務経歴書'],
    swimlanes: {
      milestones: ['Milestone 14: "Mensetsu Mentality"'],
      tasks: [
        '3 Core OKR Pillars: Answering · Explaining · Questioning.',
      ],
      stepsAndStrategies: [
        'Prepare 10 core Mensetsu Q&As (志望動機, 強み, チームでの役割, 失敗と学び, 5年後) + explain role & tech stack (VB.NET, C#, Flutter, etc.).',
        'Craft 1–2 project stories (DMS internal/IPE, operator incentive/report system) via 「背景 → 役割 → 困ったこと → 対応 → 結果」.',
        'Run ≥2× 15-min recorded mock interviews + prepare reverse questions & “3 worked well / 3 to improve” audits.',
      ],
      results: [
        'Finished JTC Class (19 Jan – 23 Feb): Draft 1 Rirekisho (履歴書), Draft 1 Shokureki (職務経歴書), 50 Mensetsu Questions, and Mensetsu etiquette!',
      ],
    },
    checklist: {
      title: 'February · JTC & Mensetsu Deliverables',
      items: [
        { label: 'Draft 1 Rirekisho (履歴書)', done: true, date: '23 Feb 2026' },
        { label: 'Draft 1 Shokureki (職務経歴書)', done: true, date: '23 Feb 2026' },
        { label: '50 Mensetsu Questions Prepared', done: true },
        { label: 'Japanese Mensetsu Etiquette Mastered', done: true },
      ],
    },
  },
  {
    id: 'm15-mar-2026',
    code: 'M15',
    index: '15',
    year: 2026,
    yearBanner: 'New Milestones · The Big League',
    monthLabel: { en: 'MAR 2026', id: 'MAR 2026', jp: '2026年3月' },
    weeks: ['01/03–07/03', '08/03–14/03', '15/03–21/03', '22/03–28/03', '29/03–31/03'],
    milestoneTitle: 'Real, Fluency and Confidence',
    phaseTag: 'Q1 NORTH STAR // FULL MOCKS',
    themeHex: '#66D575',
    accent: 'emerald',
    isMajorCheckpoint: true,
    personalQuote:
      '“Q1 2026 dianggap sukses jika aku bisa melakukan 20–30 menit mock mensetsu dalam bahasa Jepang dengan percaya diri.”',
    summary: {
      en: 'Final Q1 2026 capstone: 3× full 20–30 minute Japanese mock interviews (Jiko-shoukai, work & project stories, 10+ Q&As without freezing), 10+ hours Keigo listening, and self-assessment toward TOEIC & N2.',
      id: 'Penutup Q1 2026: 3× simulasi penuh mock mensetsu 20–30 menit bahasa Jepang (Jiko-shoukai, cerita kerja & proyek, 10+ Q&A tanpa kaku), 10+ jam listening Keigo, dan evaluasi lanjut menuju TOEIC & N2.',
      jp: '2026年Q1の集大成：20〜30分の本格日本語模擬面接3回、敬語・面接リスニング10時間以上、そしてTOEIC＆次のステップへの最終自己評価。',
    },
    highlights: ['3× Full 30m Mocks', '10h+ Mensetsu Audio', 'Q1 Definition of Done'],
    swimlanes: {
      milestones: ['Milestone 15: "Real, Fluency and Confidence"'],
      tasks: [
        '3 Core OKR Pillars: Full Mock Interview · Refinement · Self-assessment.',
        'Definition of Done: 1–2m 自己紹介 in 丁寧語, 2–3m job intro, ≥10 Q&As without script, 1–2 project stories, ≥3 full 20–30m mocks, ≥70% interviewer comprehension.',
      ],
      stepsAndStrategies: [
        'Run 3× full 20–30m mocks (3–5m intro + 10–15m Q&A + 5m project/closing).',
        'Refine 10 core answers to cut filler (“eee... ano...”) & inject concrete examples (具体的な例).',
        'Log ≥10 hours of Keigo/business interview listening + write final Notion self-assessment (sensei, more mocks, TOEIC).',
      ],
      results: [
        'Completed March Final Readiness checklist & established muscle-memory fluency for real Japan interviews.',
      ],
    },
    checklist: {
      title: 'March · Q1 Definition of Done',
      items: [
        { label: '自己紹介 1–2 min in 丁寧語 (no script)', done: true },
        { label: 'Job & Tech Stack Explanation (2–3 min JP)', done: true },
        { label: '3× Full 20–30m Recorded Mock Interviews', done: true },
        { label: '≥10 Hours Mensetsu & Keigo Listening', done: true },
      ],
    },
  },
];
