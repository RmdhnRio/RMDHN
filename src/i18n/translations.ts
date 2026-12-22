export type Locale = 'en' | 'id' | 'jp';

export type PageId = 'overview' | 'projects' | 'social' | 'notes' | 'about';

export const LOCALE_OPTIONS: Array<{ code: Locale; label: string; native: string; htmlLang: string }> = [
  { code: 'en', label: 'EN', native: 'English', htmlLang: 'en' },
  { code: 'id', label: 'ID', native: 'Indonesia', htmlLang: 'id' },
  { code: 'jp', label: 'JP', native: '日本語', htmlLang: 'ja' },
];

export interface TranslationPack {
  nav: {
    overview: string;
    projects: string;
    social: string;
    notes: string;
    about: string;
    startProject: string;
    skipToContent: string;
    languageLabel: string;
  };
  onboarding: {
    bootSteps: Array<{ at: number; label: string }>;
    hoverCue: string;
    enterCue: string;
    enterAria: string;
    muteAudio: string;
    enableAudio: string;
    whiteBone: string;
    darkMode: string;
  };
  overview: {
    eyebrow: string;
    headline: string;
    descriptionPrefix: string;
    descriptionSuffix: string;
    exploreHardware: string;
    exploreProjects: string;
    replayOnboarding: string;
    specs: {
      meshParts: string;
      inertia: string;
      toeic: string;
      scrollDepth: string;
    };
    scrollHint: string;
    hardwareEyebrow: string;
    hardwareTitle: string;
    hardwareBody: string;
    playgroundEyebrow: string;
    playgroundTitle: string;
    capabilities: Array<{
      num: string;
      accent: 'emerald' | 'amber';
      title: string;
      detail: string;
    }>;
    studioEyebrow: string;
    studioTitle: string;
    studioBody: string;
    studioMeta: string;
    openMailAutomation: string;
  };
  projects: {
    eyebrow: string;
    title: string;
    subtitle: string;
    githubShortcut: string;
    githubProfileCta: string;
    repoSectionLabel: string;
    repoSectionTitle: string;
    featuredTag: string;
    openRepo: string;
    viewAllGithub: string;
    categories: {
      all: string;
      web: string;
      mobile: string;
      apps: string;
    };
    designEyebrow: string;
    designTitle: string;
    designSubtitle: string;
    openDribbble: string;
    openFigma: string;
    inspectShot: string;
  };
  social: {
    eyebrow: string;
    title: string;
    subtitle: string;
    copyEmail: string;
    emailCopied: string;
    startInquiry: string;
    instagramEyebrow: string;
    instagramTitle: string;
    instagramNote: string;
    openInstagram: string;
    reloadEmbed: string;
    embedFallbackHint: string;
    shortcutsEyebrow: string;
    shortcutsTitle: string;
    directLink: string;
    activeChannel: string;
  };
  notes: {
    eyebrow: string;
    title: string;
    subtitle: string;
    trackerEyebrow: string;
    trackerTitle: string;
    searchPlaceholder: string;
    allTopics: string;
    tableColumns: {
      note: string;
      topic: string;
      status: string;
      updated: string;
      read: string;
    };
    statusLabels: {
      published: string;
      inProgress: string;
      evergreen: string;
    };
    emptySearch: string;
    readNote: string;
    closeNote: string;
    keyTakeaways: string;
  };
  about: {
    eyebrow: string;
    title: string;
    subtitle: string;
    jumpRirekisho: string;
    jumpShokumu: string;
    exportRirekisho: string;
    exportShokumu: string;
    exportCombined: string;
    printHint: string;
    expandAll: string;
    collapseAll: string;
    showPhoto: string;
    showAscii: string;
    rirekishoHeader: string;
    rirekishoSub: string;
    shokumuHeader: string;
    shokumuSub: string;
    asOfDate: string;
    sections: {
      identity: string;
      history: string;
      licenses: string;
      motivation: string;
      preferences: string;
      summary: string;
      capabilities: string;
      projects: string;
      languages: string;
      remarks: string;
    };
    fields: {
      furigana: string;
      fullName: string;
      dob: string;
      gender: string;
      address: string;
      phone: string;
      email: string;
      dependents: string;
      spouse: string;
      spouseSupport: string;
      bloodType: string;
      heightWeight: string;
      yearMonth: string;
      record: string;
      educationTag: string;
      careerTag: string;
      company: string;
      period: string;
      employees: string;
      employmentType: string;
      teamSize: string;
      role: string;
      environment: string;
      language: string;
      experience: string;
      proficiency: string;
    };
  };
  inquiry: {
    modalTitle: string;
    modalSubtitle: string;
    targetLabel: string;
    focusLabel: string;
    focusOptions: string[];
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    timelineLabel: string;
    timelineOptions: string[];
    outlineLabel: string;
    outlinePlaceholder: string;
    previewLabel: string;
    subjectPrefix: string;
    launchMailApp: string;
    openGmail: string;
    copyFormatted: string;
    copiedLabel: string;
    noSpamNote: string;
    sendBrief: string;
    sentTitle: string;
    sentBody: string;
    sendAnother: string;
    errors: {
      name: string;
      email: string;
      brief: string;
    };
    closeModal: string;
  };
  footer: {
    tagline: string;
    quickNav: string;
    language: string;
    whiteBoneMode: string;
    darkObsidianMode: string;
    replayBoot: string;
    archiveLabel: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationPack> = {
  en: {
    nav: {
      overview: 'Overview',
      projects: 'Projects',
      social: 'Social',
      notes: 'Notes',
      about: 'About Me',
      startProject: 'Start Project',
      skipToContent: 'Skip to content',
      languageLabel: 'Language',
    },
    onboarding: {
      bootSteps: [
        { at: 0, label: 'Warming CRT cathode filament' },
        { at: 28, label: 'Calibrating Lenis inertia scroll' },
        { at: 58, label: 'Syncing RMDHN 3D hardware chassis' },
        { at: 86, label: 'Locking optical screen portal' },
        { at: 100, label: 'Ready · Click screen or scroll to enter' },
      ],
      hoverCue: 'Click screen to zoom in',
      enterCue: 'Click screen or scroll down',
      enterAria: 'Enter console screen by clicking or scrolling down',
      muteAudio: 'Mute console audio',
      enableAudio: 'Enable console audio',
      whiteBone: 'White Bone',
      darkMode: 'Dark Mode',
    },
    overview: {
      eyebrow: 'Full-Stack Engineer & Interactive Craft · Lenis · Three.js',
      headline: 'Tactile hardware craft meets kinetic web space.',
      descriptionPrefix:
        'Rio Ramadhan (RMDHN) pairs 5+ years of enterprise full-stack architecture with real-time WebGL geometry, playful ASCII micro-interactions, and fluid inertia scrolling. Orbit the live unit or tap its physical',
      descriptionSuffix: 'switch to cycle display modes.',
      exploreHardware: 'Explore Hardware',
      exploreProjects: 'View Projects',
      replayOnboarding: 'Replay Onboarding',
      specs: {
        meshParts: 'Years Full-Stack',
        inertia: 'Japanese (JLPT)',
        toeic: 'English L&R Score',
        scrollDepth: 'Scroll Depth',
      },
      scrollHint: 'Scroll down to explore',
      hardwareEyebrow: 'Industrial Studies · Procedural ASCII Prototype Archive',
      hardwareTitle: 'From monochrome desktop silhouette to living 3D artifact.',
      hardwareBody:
        'Select any glyph plate below to inspect the console proportions, display geometry, and tactile caret switch in real time.',
      playgroundEyebrow: 'Interactive System · ASCII & Spatial Motion',
      playgroundTitle: 'Engineered for smooth motion and effortless accessibility.',
      capabilities: [
        {
          num: '01.',
          accent: 'emerald',
          title: 'Inertia Smooth Scrolling',
          detail:
            'Powered by Lenis with calibrated damping and velocity propagation that links page cadence directly to 3D console rotation and ASCII kinetics.',
        },
        {
          num: '02.',
          accent: 'amber',
          title: 'Procedural Three.js Hardware',
          detail:
            'Constructed from multi-part beveled PBR geometries with studio environment reflections, live CanvasTexture screens, and raycasted switch interaction.',
        },
        {
          num: '03.',
          accent: 'emerald',
          title: 'Playful ASCII Micro-Interactions',
          detail:
            'Cursor-reactive glyph fields, deliberate hover character decoding, and real-time 3D ASCII projections of a Möbius strip and detailed rigged 3D duck mesh.',
        },
        {
          num: '04.',
          accent: 'amber',
          title: 'Enterprise & Spatial Engineering',
          detail:
            'Clean Architecture .NET 8, Go/GORM Hexagonal microservices, Flutter & Android mobile systems, and accessible trilingual web interfaces.',
        },
      ],
      studioEyebrow: 'Collaboration · Automated Mail Dispatch',
      studioTitle: 'Ready to craft your next spatial web or backend system?',
      studioBody:
        'Whether you need a tactile 3D web experience, enterprise .NET / Go architecture, or cross-platform mobile delivery, compose your brief below to generate an instant structured email to Rio.',
      studioMeta: 'Bogor / Jakarta · Japan Relocation Ready · Direct Reply within 24h',
      openMailAutomation: 'Open Full Mail Automation',
    },
    projects: {
      eyebrow: 'Engineering Archive · GitHub & Design Systems',
      title: 'Selected Repositories & Visual Craft.',
      subtitle:
        'Curated public GitHub repositories by Rio Ramadhan—web platforms, Android & mobile apps, and product builds—paired with direct Dribbble and Figma shortcuts.',
      githubShortcut: 'GitHub @RmdhnRio',
      githubProfileCta: 'Open GitHub Profile',
      repoSectionLabel: '01 / Code & Repositories',
      repoSectionTitle: 'GitHub Repository Focus',
      featuredTag: 'Flagship Repo',
      openRepo: 'Open on GitHub',
      viewAllGithub: 'Browse all repositories on GitHub',
      categories: {
        all: 'All Repos (8)',
        web: 'Web & UI',
        mobile: 'Mobile & Fitness',
        apps: 'Apps & Learning',
      },
      designEyebrow: '02 / Dribbble & Figma Showcase',
      designTitle: 'Interface Studies & Design Systems.',
      designSubtitle:
        'Procedural ASCII wireframe previews paired with direct links to live shots on Dribbble and interactive component files on Figma.',
      openDribbble: 'Dribbble @RamadhanRio',
      openFigma: 'Figma @rioramadhan',
      inspectShot: 'Inspect Live',
    },
    social: {
      eyebrow: 'Communications · Live Feeds & Channels',
      title: 'Direct Channels & Social Index.',
      subtitle:
        'Follow ongoing builds, visual experiments, career updates, and engineering notes across Instagram, Threads, LinkedIn, Dribbble, Figma, and GitHub.',
      copyEmail: 'Copy mailrioramadhan@gmail.com',
      emailCopied: 'Email Copied!',
      startInquiry: 'Compose Automated Email',
      instagramEyebrow: 'Live Iframe Feed · @ramadhanrio__',
      instagramTitle: 'Instagram Visual Stream',
      instagramNote:
        'Embedded live preview from Instagram. If your browser blocks third-party cookies inside sandboxes, open the full profile directly.',
      openInstagram: 'Open @ramadhanrio__',
      reloadEmbed: 'Reload Frame',
      embedFallbackHint: 'Direct profile link always available above if Instagram restricts iframe framing.',
      shortcutsEyebrow: 'Quick Dispatch · Verified Links',
      shortcutsTitle: 'Social & Creator Shortcuts',
      directLink: 'Visit Profile',
      activeChannel: 'Verified',
    },
    notes: {
      eyebrow: 'Learning Journey · Notion Knowledge Base',
      title: 'Continuous Engineering & Language Notes.',
      subtitle:
        'Structured study logs documenting JLPT N2 preparation, Go Hexagonal microservice refactoring, .NET 8 Clean Architecture, and spatial Three.js shaders.',
      trackerEyebrow: 'Active Study Sprint · Q4 / Ongoing',
      trackerTitle: 'Learning Progress Trackers',
      searchPlaceholder: 'Filter notes by keyword, stack, or tag…',
      allTopics: 'All Topics',
      tableColumns: {
        note: 'Document Title',
        topic: 'Track',
        status: 'Status',
        updated: 'Updated',
        read: 'Action',
      },
      statusLabels: {
        published: 'Published',
        inProgress: 'In Progress',
        evergreen: 'Evergreen',
      },
      emptySearch: 'No study notes match that filter. Try clearing the search query.',
      readNote: 'Read Note',
      closeNote: 'Close Note',
      keyTakeaways: 'Key Engineering Takeaways',
    },
    about: {
      eyebrow: 'Official Dossier · 履歴書 & 職務経歴書',
      title: 'Rio Ramadhan — Curriculum Vitae & Career History.',
      subtitle:
        'Complete Japanese JIS-standard Rirekisho and Shokumukeirekisho with one-click vector A4 PDF export, collapsible sections, and full trilingual readability.',
      jumpRirekisho: '01. 履歴書 (Rirekisho)',
      jumpShokumu: '02. 職務経歴書 (Career History)',
      exportRirekisho: 'Export Rirekisho PDF',
      exportShokumu: 'Export Shokumukeirekisho PDF',
      exportCombined: 'Export Combined PDF',
      printHint: 'Tip: In the print dialog, choose "Save as PDF" with A4 portrait and enable Background graphics for crisp JIS table borders.',
      expandAll: 'Expand All',
      collapseAll: 'Collapse All',
      showPhoto: 'ID Photo',
      showAscii: 'ASCII Portrait',
      rirekishoHeader: '履歴書 · RIREKISHO',
      rirekishoSub: 'Standard Japanese Personal Resume (JIS Format)',
      shokumuHeader: '職務経歴書 · SHOKUMUKEIREKISHO',
      shokumuSub: 'Detailed Engineering Experience & Project Portfolio',
      asOfDate: 'As of December 2, 2026',
      sections: {
        identity: 'Basic Information & Contact',
        history: 'Education & Work History (学歴・職歴)',
        licenses: 'Licenses, Certifications & Personal Details (免許・資格)',
        motivation: 'Motivation & Career Vision (志望動機)',
        preferences: 'Personal Preferences & Relocation (本人希望記入欄)',
        summary: 'Professional Summary (職務要約)',
        capabilities: 'Core Engineering Capabilities (活かせる経験・知識・技術)',
        projects: 'Project History at PT. Indomobil Sukses Internasional (職務経歴)',
        languages: 'Programming Language Experience (言語別経験年数)',
        remarks: 'Qualifications & Additional Notes (資格・備考)',
      },
      fields: {
        furigana: 'Furigana',
        fullName: 'Full Name',
        dob: 'Date of Birth',
        gender: 'Gender',
        address: 'Current Address',
        phone: 'Phone',
        email: 'Email',
        dependents: 'Dependents (excl. spouse)',
        spouse: 'Spouse',
        spouseSupport: 'Spouse Support Obligation',
        bloodType: 'Blood Type',
        heightWeight: 'Height / Weight',
        yearMonth: 'Year / Month',
        record: 'Record',
        educationTag: 'Education',
        careerTag: 'Work',
        company: 'Company',
        period: 'Period',
        employees: 'Employees',
        employmentType: 'Employment',
        teamSize: 'Team Scale',
        role: 'Role',
        environment: 'Tech Stack & Env',
        language: 'Language / Framework',
        experience: 'Experience',
        proficiency: 'Applied Scope',
      },
    },
    inquiry: {
      modalTitle: 'Start a Project · Mail Automation',
      modalSubtitle: 'Configure your brief below to auto-format a structured inquiry directly to Rio Ramadhan.',
      targetLabel: 'Recipient',
      focusLabel: 'Project Focus',
      focusOptions: ['Interactive 3D Web', 'Backend / Microservices', 'Mobile App', 'UI / Design System'],
      nameLabel: 'Your Name',
      namePlaceholder: 'Alex Tanaka',
      emailLabel: 'Your Email',
      emailPlaceholder: 'name@company.com',
      timelineLabel: 'Target Timeline',
      timelineOptions: ['Immediate (2–4 wks)', 'Q2 / Q3 Launch', 'Full-Time / Japan Role', 'Exploratory'],
      outlineLabel: 'Project Outline / Message',
      outlinePlaceholder: 'Tell me about your product goals, architecture needs, or collaboration scope…',
      previewLabel: 'Automated Email Preview',
      subjectPrefix: '[RMDHN Project Inquiry]',
      launchMailApp: 'Open Mail App',
      openGmail: 'Compose in Gmail',
      copyFormatted: 'Copy Email Text',
      copiedLabel: 'Copied!',
      noSpamNote: 'Target: mailrioramadhan@gmail.com · Direct reply within 24h',
      sendBrief: 'Generate & Send Email',
      sentTitle: 'Automated email package ready,',
      sentBody: 'Your structured inquiry for mailrioramadhan@gmail.com has been prepared. Launch your mail client or Gmail directly below.',
      sendAnother: 'Edit Brief',
      errors: {
        name: 'Please enter your name so I know how to address you.',
        email: 'Please enter a valid email address (e.g., name@company.com).',
        brief: 'Please include at least 10 characters describing your project or inquiry.',
      },
      closeModal: 'Close dialog',
    },
    footer: {
      tagline: 'Rio Ramadhan · Spatial Hardware & Full-Stack Craft',
      quickNav: 'Pages',
      language: 'Language',
      whiteBoneMode: 'White Bone',
      darkObsidianMode: 'Dark Obsidian',
      replayBoot: 'Replay Boot',
      archiveLabel: 'UI Version Archive',
    },
  },

  id: {
    nav: {
      overview: 'Beranda',
      projects: 'Proyek',
      social: 'Sosial',
      notes: 'Catatan',
      about: 'Tentang Saya',
      startProject: 'Mulai Proyek',
      skipToContent: 'Lompat ke konten',
      languageLabel: 'Bahasa',
    },
    onboarding: {
      bootSteps: [
        { at: 0, label: 'Memanaskan filamen CRT katoda' },
        { at: 28, label: 'Mengkalibrasi inersia Lenis scroll' },
        { at: 58, label: 'Menyelaraskan sasis 3D RMDHN' },
        { at: 86, label: 'Mengunci portal optik layar' },
        { at: 100, label: 'Siap · Klik layar atau gulir ke bawah' },
      ],
      hoverCue: 'Klik layar untuk masuk',
      enterCue: 'Klik layar atau gulir ke bawah',
      enterAria: 'Masuk ke layar konsol dengan klik atau gulir ke bawah',
      muteAudio: 'Matikan audio konsol',
      enableAudio: 'Aktifkan audio konsol',
      whiteBone: 'Putih Tulang',
      darkMode: 'Mode Gelap',
    },
    overview: {
      eyebrow: 'Full-Stack Engineer & Interaktif · Lenis · Three.js',
      headline: 'Sentuhan hardware taktil bertemu ruang web kinetik.',
      descriptionPrefix:
        'Rio Ramadhan (RMDHN) memadukan 5+ tahun pengalaman arsitektur full-stack enterprise dengan geometri WebGL real-time, mikro-interaksi ASCII yang playful, dan inersia scroll halus. Putar unit 3D atau tekan tombol',
      descriptionSuffix: 'untuk mengganti mode tampilan.',
      exploreHardware: 'Eksplor Hardware',
      exploreProjects: 'Lihat Proyek',
      replayOnboarding: 'Putar Ulang Boot',
      specs: {
        meshParts: 'Tahun Full-Stack',
        inertia: 'Bahasa Jepang (JLPT)',
        toeic: 'Skor TOEIC L&R',
        scrollDepth: 'Kedalaman Scroll',
      },
      scrollHint: 'Gulir ke bawah untuk menjelajah',
      hardwareEyebrow: 'Studi Industrial · Arsip Prototipe Glyph ASCII',
      hardwareTitle: 'Dari siluet desktop monokrom menjadi artefak 3D hidup.',
      hardwareBody:
        'Pilih salah satu pelat glyph di bawah untuk meninjau proporsi konsol, geometri layar, dan tombol caret khas secara real-time.',
      playgroundEyebrow: 'Sistem Interaktif · ASCII & Gerak Spasial',
      playgroundTitle: 'Dirancang untuk gerak mulus dan aksesibilitas tinggi.',
      capabilities: [
        {
          num: '01.',
          accent: 'emerald',
          title: 'Lenis Smooth Scroll Berinersia',
          detail:
            'Menggunakan Lenis dengan redaman terkalibrasi yang menghubungkan kecepatan scroll langsung ke rotasi konsol 3D dan kinetika ASCII.',
        },
        {
          num: '02.',
          accent: 'amber',
          title: 'Hardware Three.js Prosedural',
          detail:
            'Dibangun dari geometri PBR multi-bagian dengan pantulan pencahayaan studio, layar CanvasTexture live, dan tombol raycasting interaktif.',
        },
        {
          num: '03.',
          accent: 'emerald',
          title: 'Mikro-Interaksi ASCII Playful',
          detail:
            'Bidang glyph reaktif kursor, animasi decoding karakter saat hover, serta proyeksi 3D ASCII real-time pita Möbius dan mesh 3D bebek detail.',
        },
        {
          num: '04.',
          accent: 'amber',
          title: 'Rekayasa Enterprise & Spasial',
          detail:
            'Clean Architecture .NET 8, microservice Go/GORM Hexagonal, aplikasi mobile Flutter & Android, serta antarmuka web multibahasa.',
        },
      ],
      studioEyebrow: 'Kolaborasi · Otomasi Kirim Email',
      studioTitle: 'Siap membangun web spasial atau sistem backend berikutnya?',
      studioBody:
        'Baik untuk pengalaman web 3D interaktif, arsitektur enterprise .NET / Go, maupun aplikasi mobile lintas platform, isi brief singkat di bawah untuk membuat format email otomatis ke Rio.',
      studioMeta: 'Bogor / Jakarta · Siap Relokasi Jepang · Balasan < 24 jam',
      openMailAutomation: 'Buka Otomasi Email Lengkap',
    },
    projects: {
      eyebrow: 'Arsip Rekayasa · GitHub & Sistem Desain',
      title: 'Proyek Pilihan & Eksplorasi Desain.',
      subtitle:
        'Koleksi 8 repositori GitHub pilihan milik Rio Ramadhan—mulai dari web interaktif, aplikasi Android & mobile, hingga platform produk—dengan pintasan langsung ke Dribbble dan Figma.',
      githubShortcut: 'GitHub @RmdhnRio',
      githubProfileCta: 'Buka Profil GitHub',
      repoSectionLabel: '01 / Kode & Repositori',
      repoSectionTitle: 'Fokus Repositori GitHub',
      featuredTag: 'Repo Utama',
      openRepo: 'Buka di GitHub',
      viewAllGithub: 'Lihat semua repositori di GitHub',
      categories: {
        all: 'Semua Repo (8)',
        web: 'Web & UI',
        mobile: 'Mobile & Fitness',
        apps: 'Aplikasi & Edukasi',
      },
      designEyebrow: '02 / Pameran Dribbble & Figma',
      designTitle: 'Studi Antarmuka & Sistem Desain.',
      designSubtitle:
        'Pratinjau wireframe ASCII prosedural yang dipasangkan dengan pintasan langsung ke shot Dribbble dan berkas komponen di Figma.',
      openDribbble: 'Dribbble @RamadhanRio',
      openFigma: 'Figma @rioramadhan',
      inspectShot: 'Lihat Langsung',
    },
    social: {
      eyebrow: 'Komunikasi · Feed Langsung & Kanal',
      title: 'Kanal Langsung & Indeks Sosial.',
      subtitle:
        'Ikuti pembaruan proyek, eksperimen visual, perjalanan karier, dan catatan teknis di Instagram, Threads, LinkedIn, Dribbble, Figma, dan GitHub.',
      copyEmail: 'Salin mailrioramadhan@gmail.com',
      emailCopied: 'Email Tersalin!',
      startInquiry: 'Buat Email Otomatis',
      instagramEyebrow: 'Pratinjau Iframe · @ramadhanrio__',
      instagramTitle: 'Aliran Visual Instagram',
      instagramNote:
        'Pratinjau embed langsung dari Instagram. Jika browser membatasi cookie pihak ketiga di dalam iframe, buka profil penuh secara langsung.',
      openInstagram: 'Buka @ramadhanrio__',
      reloadEmbed: 'Muat Ulang Frame',
      embedFallbackHint: 'Tautan profil langsung selalu tersedia di atas jika Instagram membatasi iframe.',
      shortcutsEyebrow: 'Akses Cepat · Tautan Terverifikasi',
      shortcutsTitle: 'Pintasan Media Sosial & Kreator',
      directLink: 'Kunjungi Profil',
      activeChannel: 'Aktif',
    },
    notes: {
      eyebrow: 'Perjalanan Belajar · Basis Pengetahuan Notion',
      title: 'Catatan Rekayasa & Pembelajaran Berkelanjutan.',
      subtitle:
        'Log belajar terstruktur yang mendokumentasikan persiapan JLPT N2, refactoring microservice Go Hexagonal, Clean Architecture .NET 8, dan shader Three.js.',
      trackerEyebrow: 'Sprint Belajar Aktif · Q4 / Berjalan',
      trackerTitle: 'Pelacak Progres Belajar',
      searchPlaceholder: 'Cari catatan berdasarkan kata kunci, teknologi, atau topik…',
      allTopics: 'Semua Topik',
      tableColumns: {
        note: 'Judul Catatan',
        topic: 'Jalur',
        status: 'Status',
        updated: 'Diperbarui',
        read: 'Aksi',
      },
      statusLabels: {
        published: 'Terbit',
        inProgress: 'Berjalan',
        evergreen: 'Referensi',
      },
      emptySearch: 'Tidak ada catatan yang cocok dengan pencarian tersebut.',
      readNote: 'Baca Catatan',
      closeNote: 'Tutup Catatan',
      keyTakeaways: 'Poin Utama Pembelajaran',
    },
    about: {
      eyebrow: 'Dokumen Resmi · 履歴書 & 職務経歴書',
      title: 'Rio Ramadhan — Daftar Riwayat Hidup & Riwayat Kerja.',
      subtitle:
        'Rirekisho standar JIS Jepang dan Shokumukeirekisho lengkap dengan tombol ekspor PDF A4 berformat resmi, bagian lipat interaktif, dan dukungan penuh tiga bahasa.',
      jumpRirekisho: '01. 履歴書 (Rirekisho)',
      jumpShokumu: '02. 職務経歴書 (Riwayat Kerja)',
      exportRirekisho: 'Ekspor PDF Rirekisho',
      exportShokumu: 'Ekspor PDF Shokumukeirekisho',
      exportCombined: 'Ekspor PDF Gabungan',
      printHint: 'Tips: Di dialog cetak, pilih "Save as PDF" ukuran A4 Portrait dan aktifkan Background graphics agar garis tabel JIS tercetak tajam.',
      expandAll: 'Buka Semua',
      collapseAll: 'Tutup Semua',
      showPhoto: 'Foto Resmi',
      showAscii: 'Potret ASCII',
      rirekishoHeader: '履歴書 · RIREKISHO',
      rirekishoSub: 'Format Resume Pribadi Standar JIS Jepang',
      shokumuHeader: '職務経歴書 · SHOKUMUKEIREKISHO',
      shokumuSub: 'Rincian Pengalaman Rekayasa & Portofolio Proyek',
      asOfDate: 'Per 2 Desember 2026',
      sections: {
        identity: 'Informasi Dasar & Kontak',
        history: 'Riwayat Pendidikan & Pekerjaan (学歴・職歴)',
        licenses: 'Sertifikasi & Data Pribadi (免許・資格)',
        motivation: 'Motivasi & Visi Karier (志望動機)',
        preferences: 'Preferensi Pribadi & Relokasi (本人希望記入欄)',
        summary: 'Ringkasan Profesional (職務要約)',
        capabilities: 'Pengalaman, Pengetahuan & Keahlian Utama (活かせる経験・知識・技術)',
        projects: 'Riwayat Proyek di PT. Indomobil Sukses Internasional (職務経歴)',
        languages: 'Pengalaman Bahasa Pemrograman (言語別経験年数)',
        remarks: 'Kualifikasi & Catatan Tambahan (資格・備考)',
      },
      fields: {
        furigana: 'Furigana',
        fullName: 'Nama Lengkap',
        dob: 'Tanggal Lahir',
        gender: 'Jenis Kelamin',
        address: 'Alamat Saat Ini',
        phone: 'Telepon',
        email: 'Email',
        dependents: 'Tanggungan (selain pasangan)',
        spouse: 'Pasangan',
        spouseSupport: 'Kewajiban Nafkah Pasangan',
        bloodType: 'Golongan Darah',
        heightWeight: 'Tinggi / Berat',
        yearMonth: 'Tahun / Bulan',
        record: 'Keterangan',
        educationTag: 'Pendidikan',
        careerTag: 'Karier',
        company: 'Perusahaan',
        period: 'Periode',
        employees: 'Jumlah Karyawan',
        employmentType: 'Status Kerja',
        teamSize: 'Skala Tim',
        role: 'Peran',
        environment: 'Teknologi & Lingkungan',
        language: 'Bahasa / Framework',
        experience: 'Pengalaman',
        proficiency: 'Cakupan Penerapan',
      },
    },
    inquiry: {
      modalTitle: 'Mulai Proyek · Otomasi Email',
      modalSubtitle: 'Lengkapi detail di bawah untuk menyusun email proyek otomatis ke mailrioramadhan@gmail.com.',
      targetLabel: 'Tujuan Email',
      focusLabel: 'Fokus Proyek',
      focusOptions: ['Web 3D Interaktif', 'Backend / Microservice', 'Aplikasi Mobile', 'UI / Sistem Desain'],
      nameLabel: 'Nama Anda',
      namePlaceholder: 'Budi Santoso',
      emailLabel: 'Alamat Email',
      emailPlaceholder: 'nama@perusahaan.com',
      timelineLabel: 'Target Waktu',
      timelineOptions: ['Segera (2–4 minggu)', 'Rilis Q2 / Q3', 'Rekrutmen / Relokasi Jepang', 'Diskusi Awal'],
      outlineLabel: 'Ringkasan Proyek / Pesan',
      outlinePlaceholder: 'Ceritakan tujuan produk, kebutuhan arsitektur, atau ruang lingkup kolaborasi Anda…',
      previewLabel: 'Pratinjau Format Email Otomatis',
      subjectPrefix: '[Permintaan Proyek RMDHN]',
      launchMailApp: 'Buka Aplikasi Mail',
      openGmail: 'Tulis di Gmail',
      copyFormatted: 'Salin Teks Email',
      copiedLabel: 'Tersalin!',
      noSpamNote: 'Tujuan: mailrioramadhan@gmail.com · Balasan langsung dalam 24 jam',
      sendBrief: 'Buat & Kirim Email',
      sentTitle: 'Format email otomatis siap dikirim,',
      sentBody: 'Pesan terstruktur untuk mailrioramadhan@gmail.com sudah disiapkan. Buka aplikasi email atau Gmail langsung di bawah ini.',
      sendAnother: 'Ubah Brief',
      errors: {
        name: 'Masukkan nama Anda agar saya tahu cara menyapa Anda.',
        email: 'Masukkan alamat email yang valid (contoh: nama@perusahaan.com).',
        brief: 'Tambahkan minimal 10 karakter mengenai proyek atau pesan Anda.',
      },
      closeModal: 'Tutup dialog',
    },
    footer: {
      tagline: 'Rio Ramadhan · Hardware Spasial & Rekayasa Full-Stack',
      quickNav: 'Halaman',
      language: 'Bahasa',
      whiteBoneMode: 'Putih Tulang',
      darkObsidianMode: 'Obsidian Gelap',
      replayBoot: 'Ulangi Boot',
      archiveLabel: 'UI Version Archive',
    },
  },

  jp: {
    nav: {
      overview: 'ホーム',
      projects: 'プロジェクト',
      social: 'ソーシャル',
      notes: '学習ノート',
      about: '履歴書・経歴',
      startProject: 'お問い合わせ',
      skipToContent: '本文へ移動',
      languageLabel: '言語',
    },
    onboarding: {
      bootSteps: [
        { at: 0, label: 'CRTカソードフィラメント予熱中' },
        { at: 28, label: 'Lenis慣性スクロール較正中' },
        { at: 58, label: 'RMDHN 3Dハードウェア同期中' },
        { at: 86, label: '光学スクリーンポータル接続完了' },
        { at: 100, label: '準備完了 · クリックまたはスクロールで入場' },
      ],
      hoverCue: '画面をクリックしてズームイン',
      enterCue: 'クリックまたは下にスクロール',
      enterAria: 'クリックまたはスクロールしてコンソール画面へ入る',
      muteAudio: '音声をミュート',
      enableAudio: '音声を有効にする',
      whiteBone: 'ボーンホワイト',
      darkMode: 'ダークモード',
    },
    overview: {
      eyebrow: 'フルスタック開発者 & インタラクティブ表現 · Lenis · Three.js',
      headline: '触覚的なハードウェア造形と、滑らかなWeb空間。',
      descriptionPrefix:
        'リオ・ラマダン（RMDHN）は、5年以上のエンタープライズ・フルスタック開発経験に、リアルタイムWebGL、遊び心のあるASCIIマイクロインタラクション、Lenis慣性スクロールを融合します。3Dコンソールを回転するか物理キー',
      descriptionSuffix: 'を押して表示モードを切り替えられます。',
      exploreHardware: 'ハードウェアを見る',
      exploreProjects: '制作実績を見る',
      replayOnboarding: '起動画面を再生',
      specs: {
        meshParts: 'フルスタック実務',
        inertia: '日本語能力 (JLPT)',
        toeic: '英語 TOEIC L&R',
        scrollDepth: 'スクロール進捗',
      },
      scrollHint: '下にスクロールして探索',
      hardwareEyebrow: 'インダストリアル研究 · プロシージャルASCII試作アーカイブ',
      hardwareTitle: 'モノクロームの筐体設計から、息づく3Dアーティファクトへ。',
      hardwareBody:
        '下のグリフプレートを選択すると、筐体プロポーション、CRTグリッド表示、特徴的なキャレットキーの詳細を切り替えられます。',
      playgroundEyebrow: 'インタラクティブ基盤 · ASCII & 空間モーション',
      playgroundTitle: '滑らかな動きと高いアクセシビリティを両立。',
      capabilities: [
        {
          num: '01.',
          accent: 'emerald',
          title: 'Lenis 慣性スムーススクロール',
          detail:
            'ダンピングと速度伝播を調整したLenisにより、ページのスクロール感度を3Dコンソール回転やASCII表現と連動させています。',
        },
        {
          num: '02.',
          accent: 'amber',
          title: 'プロシージャル Three.js ハードウェア',
          detail:
            '多層ベベルPBRジオメトリ、スタジオ環境反射、リアルタイムCanvasTexture描画、レイキャスト対応キー操作を実装。',
        },
        {
          num: '03.',
          accent: 'emerald',
          title: '遊び心あるASCIIマイクロインタラクション',
          detail:
            'カーソル反応型グリフフィールド、ホバー時の文字デコード演出、メビウスの輪と精密なリグ付き3DダックメッシュのASCII投影を搭載。',
        },
        {
          num: '04.',
          accent: 'amber',
          title: 'エンタープライズ開発 × 空間表現',
          detail:
            '.NET 8 Clean Architecture、Go/GORMヘキサゴナル移行、Flutter/Android業務アプリ、日英尼3言語UIまで一貫対応。',
        },
      ],
      studioEyebrow: 'コラボレーション · メール自動生成',
      studioTitle: '次のWeb空間表現やシステム開発をご一緒しませんか？',
      studioBody:
        '3DインタラクティブWeb構築、.NET / Goバックエンド設計、モバイル開発、または日本でのエンジニア採用のご相談まで、下記フォームから構造化メールを即座に作成できます。',
      studioMeta: 'インドネシア在住 · 日本移住・長期勤務希望 · 24時間以内に返信',
      openMailAutomation: '詳細メール作成モーダルを開く',
    },
    projects: {
      eyebrow: 'エンジニアリング実績 · GitHub & デザインシステム',
      title: '主要リポジトリ・デザインショーケース。',
      subtitle:
        '厳選した8つのGitHub公開リポジトリ（Web・Android・モバイル・学習系アプリ）を中心に、Dribbble・Figmaのデザイン成果物へ直接アクセスできます。',
      githubShortcut: 'GitHub @RmdhnRio',
      githubProfileCta: 'GitHubプロフィールを開く',
      repoSectionLabel: '01 / コード & リポジトリ',
      repoSectionTitle: 'GitHub リポジトリ一覧',
      featuredTag: '代表リポジトリ',
      openRepo: 'GitHubで見る',
      viewAllGithub: 'GitHubで全リポジトリを見る',
      categories: {
        all: 'すべて (8)',
        web: 'Web・UI',
        mobile: 'モバイル・健康',
        apps: 'アプリ・学習',
      },
      designEyebrow: '02 / Dribbble & Figma ショーケース',
      designTitle: 'インターフェース研究 & デザインシステム。',
      designSubtitle:
        'プロシージャルASCIIワイヤーフレームとともに、Dribbbleの公開ショットおよびFigmaのコンポーネントデータへ直接遷移できます。',
      openDribbble: 'Dribbble @RamadhanRio',
      openFigma: 'Figma @rioramadhan',
      inspectShot: '作品を開く',
    },
    social: {
      eyebrow: 'コミュニケーション · ライブフィード & 各種リンク',
      title: 'ソーシャルリンク・発信チャネル。',
      subtitle:
        'Instagramのビジュアル記録をはじめ、Threads、LinkedIn、Dribbble、Figma、GitHubの最新活動をまとめて確認できます。',
      copyEmail: 'mailrioramadhan@gmail.com をコピー',
      emailCopied: 'コピーしました！',
      startInquiry: '自動フォーマットメールを作成',
      instagramEyebrow: 'Instagram 埋め込みプレビュー · @ramadhanrio__',
      instagramTitle: 'Instagram ビジュアルストリーム',
      instagramNote:
        'Instagramのライブ埋め込みビューです。ブラウザのCookie制限等で表示されない場合は、右上のボタンから直接プロフィールを開けます。',
      openInstagram: '@ramadhanrio__ を開く',
      reloadEmbed: '再読み込み',
      embedFallbackHint: 'Instagram側のiframe制限時は上のボタンから直接アクセスできます。',
      shortcutsEyebrow: 'クイックアクセス · 公式アカウント',
      shortcutsTitle: 'SNS・クリエイターショートカット',
      directLink: 'プロフィールへ',
      activeChannel: '公式',
    },
    notes: {
      eyebrow: '学習記録 · Notion ナレッジベース',
      title: 'エンジニアリング & 日本語学習ノート。',
      subtitle:
        'JLPT N2対策、Goヘキサゴナル／DDD設計、.NET 8 Clean Architecture、Three.js空間表現の学びを体系的に整理しています。',
      trackerEyebrow: '進行中の学習スプリント · Q4 / 継続中',
      trackerTitle: '学習進捗トラッカー',
      searchPlaceholder: 'キーワード・技術スタック・タグで検索…',
      allTopics: 'すべて',
      tableColumns: {
        note: 'ノートタイトル',
        topic: '分野',
        status: '状態',
        updated: '更新日',
        read: '操作',
      },
      statusLabels: {
        published: '公開済',
        inProgress: '学習中',
        evergreen: '継続更新',
      },
      emptySearch: '条件に一致する学習ノートが見つかりませんでした。',
      readNote: 'ノートを読む',
      closeNote: '閉じる',
      keyTakeaways: '重要な設計ポイント',
    },
    about: {
      eyebrow: '公式応募書類 · 履歴書 & 職務経歴書',
      title: 'リオ・ラマダン — 履歴書・職務経歴書。',
      subtitle:
        'JIS規格準拠の日本語履歴書および職務経歴書をWeb上で閲覧でき、印刷用A4レイアウトでそのまま高品質なPDFとして出力できます。',
      jumpRirekisho: '01. 履歴書',
      jumpShokumu: '02. 職務経歴書',
      exportRirekisho: '履歴書をPDF出力',
      exportShokumu: '職務経歴書をPDF出力',
      exportCombined: '2書類まとめてPDF出力',
      printHint: 'ヒント：印刷ダイアログで「PDFに保存」、用紙サイズ「A4（縦）」、背景のグラフィックを有効にするとJIS罫線が鮮明に出力されます。',
      expandAll: 'すべて展開',
      collapseAll: 'すべて折りたたむ',
      showPhoto: '証明写真',
      showAscii: 'ASCII肖像',
      rirekishoHeader: '履歴書 · RIREKISHO',
      rirekishoSub: '日本標準JIS規格フォーマット',
      shokumuHeader: '職務経歴書 · SHOKUMUKEIREKISHO',
      shokumuSub: '開発実績・技術スキル詳細',
      asOfDate: '2026年12月2日現在',
      sections: {
        identity: '基本情報・連絡先',
        history: '学歴・職歴',
        licenses: '免許・資格・その他情報',
        motivation: '志望動機',
        preferences: '本人希望記入欄',
        summary: '職務要約',
        capabilities: '活かせる経験・知識・技術',
        projects: '職務経歴（PT. Indomobil Sukses Internasional）',
        languages: '言語別経験年数',
        remarks: '資格・備考',
      },
      fields: {
        furigana: 'フリガナ',
        fullName: '氏名',
        dob: '生年月日',
        gender: '性別',
        address: '現住所',
        phone: '電話番号',
        email: 'Eメール',
        dependents: '扶養家族数（配偶者を除く）',
        spouse: '配偶者',
        spouseSupport: '配偶者の扶養義務',
        bloodType: '血液型',
        heightWeight: '身長 / 体重',
        yearMonth: '年 / 月',
        record: '内容',
        educationTag: '学歴',
        careerTag: '職歴',
        company: '企業名',
        period: '在籍期間',
        employees: '従業員数',
        employmentType: '雇用形態',
        teamSize: '開発体制',
        role: '担当役割',
        environment: '開発環境・技術',
        language: '言語 / フレームワーク',
        experience: '経験年数',
        proficiency: '主な適用領域',
      },
    },
    inquiry: {
      modalTitle: 'プロジェクト相談 · メール自動フォーマット',
      modalSubtitle: '必要事項を入力すると、mailrioramadhan@gmail.com 宛の整ったメール本文を自動生成します。',
      targetLabel: '送信先',
      focusLabel: 'ご相談種別',
      focusOptions: ['3DインタラクティブWeb', 'バックエンド / MS移行', 'モバイルアプリ開発', 'UI / デザインシステム'],
      nameLabel: 'お名前',
      namePlaceholder: '山田 太郎',
      emailLabel: 'メールアドレス',
      emailPlaceholder: 'name@company.co.jp',
      timelineLabel: '希望時期',
      timelineOptions: ['至急（2〜4週間）', '今期・来期リリース', '正社員採用・日本勤務相談', 'まずは情報交換'],
      outlineLabel: 'ご相談内容・プロジェクト概要',
      outlinePlaceholder: '目的、技術要件、スケジュール、採用ポジションなどの概要をご記入ください…',
      previewLabel: '自動生成メールプレビュー',
      subjectPrefix: '【RMDHN お問い合わせ】',
      launchMailApp: 'メールアプリで開く',
      openGmail: 'Gmailで作成',
      copyFormatted: '本文をコピー',
      copiedLabel: 'コピー済',
      noSpamNote: '送信先: mailrioramadhan@gmail.com · 24時間以内に返信いたします',
      sendBrief: 'メールを生成して準備',
      sentTitle: '自動フォーマットメールの準備が完了しました、',
      sentBody: 'mailrioramadhan@gmail.com 宛の件名・本文を生成しました。下のボタンからメールアプリまたはGmailでそのまま送信できます。',
      sendAnother: '内容を修正する',
      errors: {
        name: 'お名前をご入力ください。',
        email: '有効なメールアドレスをご入力ください（例: name@company.co.jp）。',
        brief: 'ご相談内容を10文字以上でご入力ください。',
      },
      closeModal: 'モーダルを閉じる',
    },
    footer: {
      tagline: 'リオ・ラマダン · 空間ハードウェア & フルスタック開発',
      quickNav: 'ナビゲーション',
      language: '言語切替',
      whiteBoneMode: 'ボーンホワイト',
      darkObsidianMode: 'ダークオブシディアン',
      replayBoot: '起動画面再生',
      archiveLabel: 'UI Version Archive',
    },
  },
};
