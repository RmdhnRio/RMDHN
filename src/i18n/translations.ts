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
      eyebrow: 'Rio Ramadhan · Full-Stack Engineer',
      headline: 'Full-Stack & UI Engineer.',
      descriptionPrefix: '5+ years at PT. Indomobil Sukses Internasional. Tap',
      descriptionSuffix: 'to cycle display modes.',
      exploreHardware: '3D Console',
      exploreProjects: 'Projects',
      replayOnboarding: 'Replay Intro',
      specs: {
        meshParts: 'Experience',
        inertia: 'Japanese',
        toeic: 'TOEIC L&R',
        scrollDepth: 'Scroll',
      },
      scrollHint: 'Scroll',
      hardwareEyebrow: 'Interactive Console',
      hardwareTitle: 'Live 3D & ASCII Viewport.',
      hardwareBody: 'Drag to orbit · click cards for specs.',
      playgroundEyebrow: 'Interactive Lab',
      playgroundTitle: 'ASCII & Spatial Playground.',
      capabilities: [
        { num: '01', accent: 'emerald', title: '.NET 8 & C#', detail: 'Clean Architecture · Dapper · SQL Server' },
        { num: '02', accent: 'amber', title: 'Go & Microservices', detail: 'GORM · Hexagonal · Legacy Migration' },
        { num: '03', accent: 'emerald', title: 'Flutter & Android', detail: 'Mobile DMS · Offline POS · FCM' },
        { num: '04', accent: 'amber', title: 'Web & 3D UI', detail: 'React · TypeScript · Three.js' },
      ],
      studioEyebrow: 'Contact',
      studioTitle: 'Direct Mail & Relocation.',
      studioBody: 'Bogor / Jakarta · Tokyo · Osaka · Fukuoka.',
      studioMeta: 'mailrioramadhan@gmail.com',
      openMailAutomation: 'Compose Email',
    },
    projects: {
      eyebrow: 'Projects',
      title: 'Repositories & Design.',
      subtitle: '8 public GitHub repos · Dribbble · Figma.',
      githubShortcut: 'GitHub @RmdhnRio',
      githubProfileCta: 'GitHub Profile',
      repoSectionLabel: '01 · GitHub',
      repoSectionTitle: 'Public Repositories',
      featuredTag: 'Primary',
      openRepo: 'Open GitHub',
      viewAllGithub: 'All Repositories',
      categories: {
        all: 'All (8)',
        web: 'Web',
        mobile: 'Mobile',
        apps: 'Apps',
      },
      designEyebrow: '02 · Design',
      designTitle: 'Dribbble & Figma.',
      designSubtitle: 'Direct profile links.',
      openDribbble: 'Dribbble',
      openFigma: 'Figma',
      inspectShot: 'Open',
    },
    social: {
      eyebrow: 'Social',
      title: 'Channels & Links.',
      subtitle: 'Direct contact and verified accounts.',
      copyEmail: 'Copy Email',
      emailCopied: 'Copied',
      startInquiry: 'Send Email',
      instagramEyebrow: 'Instagram · @ramadhanrio__',
      instagramTitle: 'Instagram Feed',
      instagramNote: 'Direct profile link available if embed is restricted.',
      openInstagram: '@ramadhanrio__',
      reloadEmbed: 'Reload',
      embedFallbackHint: 'Open profile directly if blocked.',
      shortcutsEyebrow: 'Accounts',
      shortcutsTitle: 'Verified Profiles',
      directLink: 'Open',
      activeChannel: 'Active',
    },
    notes: {
      eyebrow: 'Notes',
      title: 'Japanese & Knowledge Graph.',
      subtitle: 'Notion Nikki-Kotoba · 0 → N3 Timeline · Mensetsu Audio.',
      trackerEyebrow: 'Timeline',
      trackerTitle: 'Japanese 0 → N3',
      searchPlaceholder: 'Search…',
      allTopics: 'All',
      tableColumns: {
        note: 'Title',
        topic: 'Topic',
        status: 'Status',
        updated: 'Date',
        read: 'Action',
      },
      statusLabels: {
        published: 'Done',
        inProgress: 'Active',
        evergreen: 'Ref',
      },
      emptySearch: 'No matches.',
      readNote: 'Details',
      closeNote: 'Close',
      keyTakeaways: 'Highlights',
    },
    about: {
      eyebrow: '履歴書 · 職務経歴書',
      title: 'Rio Ramadhan — Resume.',
      subtitle: 'Official JIS Rirekisho & Shokumukeirekisho with A4 PDF export.',
      jumpRirekisho: '01. 履歴書',
      jumpShokumu: '02. 職務経歴書',
      exportRirekisho: 'PDF Rirekisho',
      exportShokumu: 'PDF Shokumu',
      exportCombined: 'Combined PDF',
      printHint: 'Save as PDF · A4 Portrait · Background graphics on.',
      expandAll: 'Expand',
      collapseAll: 'Collapse',
      showPhoto: 'Photo',
      showAscii: 'ASCII',
      rirekishoHeader: '履歴書 · RIREKISHO',
      rirekishoSub: 'JIS Personal Resume',
      shokumuHeader: '職務経歴書 · SHOKUMUKEIREKISHO',
      shokumuSub: 'Career & Project History',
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
      eyebrow: 'Rio Ramadhan · Full-Stack Engineer',
      headline: 'Full-Stack & UI Engineer.',
      descriptionPrefix: '5+ tahun di PT. Indomobil Sukses Internasional. Tekan',
      descriptionSuffix: 'untuk ganti mode layar.',
      exploreHardware: 'Konsol 3D',
      exploreProjects: 'Proyek',
      replayOnboarding: 'Ulangi Intro',
      specs: {
        meshParts: 'Pengalaman',
        inertia: 'Bahasa Jepang',
        toeic: 'TOEIC L&R',
        scrollDepth: 'Scroll',
      },
      scrollHint: 'Gulir',
      hardwareEyebrow: 'Konsol Interaktif',
      hardwareTitle: 'Viewport 3D & ASCII.',
      hardwareBody: 'Geser untuk putar · klik kartu untuk detail.',
      playgroundEyebrow: 'Lab Interaktif',
      playgroundTitle: 'ASCII & Spasial.',
      capabilities: [
        { num: '01', accent: 'emerald', title: '.NET 8 & C#', detail: 'Clean Architecture · Dapper · SQL Server' },
        { num: '02', accent: 'amber', title: 'Go & Microservices', detail: 'GORM · Hexagonal · Migrasi Legacy' },
        { num: '03', accent: 'emerald', title: 'Flutter & Android', detail: 'Mobile DMS · POS Offline · FCM' },
        { num: '04', accent: 'amber', title: 'Web & 3D UI', detail: 'React · TypeScript · Three.js' },
      ],
      studioEyebrow: 'Kontak',
      studioTitle: 'Email & Relokasi.',
      studioBody: 'Bogor / Jakarta · Tokyo · Osaka · Fukuoka.',
      studioMeta: 'mailrioramadhan@gmail.com',
      openMailAutomation: 'Tulis Email',
    },
    projects: {
      eyebrow: 'Proyek',
      title: 'Repositori & Desain.',
      subtitle: '8 repo GitHub publik · Dribbble · Figma.',
      githubShortcut: 'GitHub @RmdhnRio',
      githubProfileCta: 'Profil GitHub',
      repoSectionLabel: '01 · GitHub',
      repoSectionTitle: 'Repositori Publik',
      featuredTag: 'Utama',
      openRepo: 'Buka GitHub',
      viewAllGithub: 'Semua Repositori',
      categories: {
        all: 'Semua (8)',
        web: 'Web',
        mobile: 'Mobile',
        apps: 'Aplikasi',
      },
      designEyebrow: '02 · Desain',
      designTitle: 'Dribbble & Figma.',
      designSubtitle: 'Tautan profil langsung.',
      openDribbble: 'Dribbble',
      openFigma: 'Figma',
      inspectShot: 'Buka',
    },
    social: {
      eyebrow: 'Sosial',
      title: 'Kanal & Tautan.',
      subtitle: 'Kontak langsung dan akun terverifikasi.',
      copyEmail: 'Salin Email',
      emailCopied: 'Tersalin',
      startInquiry: 'Kirim Email',
      instagramEyebrow: 'Instagram · @ramadhanrio__',
      instagramTitle: 'Feed Instagram',
      instagramNote: 'Buka profil langsung jika pratinjau dibatasi browser.',
      openInstagram: '@ramadhanrio__',
      reloadEmbed: 'Muat Ulang',
      embedFallbackHint: 'Buka profil langsung di atas jika diblokir.',
      shortcutsEyebrow: 'Akun',
      shortcutsTitle: 'Profil Terverifikasi',
      directLink: 'Buka',
      activeChannel: 'Aktif',
    },
    notes: {
      eyebrow: 'Catatan',
      title: 'Bahasa Jepang & Graf.',
      subtitle: 'Notion Nikki-Kotoba · Timeline 0 → N3 · Audio Mensetsu.',
      trackerEyebrow: 'Timeline',
      trackerTitle: 'Bahasa Jepang 0 → N3',
      searchPlaceholder: 'Cari…',
      allTopics: 'Semua',
      tableColumns: {
        note: 'Judul',
        topic: 'Topik',
        status: 'Status',
        updated: 'Tanggal',
        read: 'Aksi',
      },
      statusLabels: {
        published: 'Selesai',
        inProgress: 'Aktif',
        evergreen: 'Ref',
      },
      emptySearch: 'Tidak ditemukan.',
      readNote: 'Detail',
      closeNote: 'Tutup',
      keyTakeaways: 'Poin Utama',
    },
    about: {
      eyebrow: '履歴書 · 職務経歴書',
      title: 'Rio Ramadhan — Resume.',
      subtitle: 'Rirekisho JIS & Shokumukeirekisho resmi dengan ekspor PDF A4.',
      jumpRirekisho: '01. 履歴書',
      jumpShokumu: '02. 職務経歴書',
      exportRirekisho: 'PDF Rirekisho',
      exportShokumu: 'PDF Shokumu',
      exportCombined: 'PDF Gabungan',
      printHint: 'Pilih "Save as PDF" · A4 Portrait · Aktifkan Background graphics.',
      expandAll: 'Buka Semua',
      collapseAll: 'Tutup Semua',
      showPhoto: 'Foto',
      showAscii: 'ASCII',
      rirekishoHeader: '履歴書 · RIREKISHO',
      rirekishoSub: 'Resume Standar JIS Jepang',
      shokumuHeader: '職務経歴書 · SHOKUMUKEIREKISHO',
      shokumuSub: 'Riwayat Kerja & Proyek',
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
      eyebrow: 'リオ・ラマダン · フルスタック開発者',
      headline: 'Full-Stack & UI Engineer.',
      descriptionPrefix: 'PT. Indomobil Sukses Internasional 5年以上の開発経験。',
      descriptionSuffix: 'キーで表示切替。',
      exploreHardware: '3Dコンソール',
      exploreProjects: '制作実績',
      replayOnboarding: '起動演出を再生',
      specs: {
        meshParts: '実務経験',
        inertia: '日本語',
        toeic: 'TOEIC L&R',
        scrollDepth: 'スクロール',
      },
      scrollHint: 'スクロール',
      hardwareEyebrow: 'インタラクティブ筐体',
      hardwareTitle: '3D・ASCII ビューポート',
      hardwareBody: 'ドラッグで回転 · カードクリックで詳細。',
      playgroundEyebrow: 'インタラクティブラボ',
      playgroundTitle: 'ASCII・空間表現',
      capabilities: [
        { num: '01', accent: 'emerald', title: '.NET 8 & C#', detail: 'Clean Architecture · Dapper · SQL Server' },
        { num: '02', accent: 'amber', title: 'Go & Microservices', detail: 'GORM · ヘキサゴナル · レガシー刷新' },
        { num: '03', accent: 'emerald', title: 'Flutter & Android', detail: 'モバイルDMS · オフラインPOS · FCM' },
        { num: '04', accent: 'amber', title: 'Web & 3D UI', detail: 'React · TypeScript · Three.js' },
      ],
      studioEyebrow: '連絡先',
      studioTitle: 'お問い合わせ・日本勤務',
      studioBody: '東京・大阪・福岡 移住勤務希望。',
      studioMeta: 'mailrioramadhan@gmail.com',
      openMailAutomation: 'メール作成',
    },
    projects: {
      eyebrow: 'プロジェクト',
      title: 'リポジトリ・デザイン',
      subtitle: '公開リポジトリ8件 · Dribbble · Figma',
      githubShortcut: 'GitHub @RmdhnRio',
      githubProfileCta: 'GitHubへ',
      repoSectionLabel: '01 · GitHub',
      repoSectionTitle: '公開リポジトリ',
      featuredTag: '代表',
      openRepo: 'GitHubで開く',
      viewAllGithub: '全リポジトリ',
      categories: {
        all: 'すべて (8)',
        web: 'Web',
        mobile: 'モバイル',
        apps: 'アプリ',
      },
      designEyebrow: '02 · デザイン',
      designTitle: 'Dribbble・Figma',
      designSubtitle: '公式プロフィールリンク',
      openDribbble: 'Dribbble',
      openFigma: 'Figma',
      inspectShot: '開く',
    },
    social: {
      eyebrow: 'ソーシャル',
      title: '各種リンク・連絡先',
      subtitle: '公式アカウント一覧',
      copyEmail: 'メールをコピー',
      emailCopied: 'コピー済',
      startInquiry: 'メール作成',
      instagramEyebrow: 'Instagram · @ramadhanrio__',
      instagramTitle: 'Instagram フィード',
      instagramNote: '表示制限時はプロフィールを直接開けます。',
      openInstagram: '@ramadhanrio__',
      reloadEmbed: '再読込',
      embedFallbackHint: '制限時は上のリンクからアクセスしてください。',
      shortcutsEyebrow: 'アカウント',
      shortcutsTitle: '公式リンク',
      directLink: '開く',
      activeChannel: '公式',
    },
    notes: {
      eyebrow: '学習ノート',
      title: '日本語学習・ナレッジグラフ',
      subtitle: 'Notion 日記・語彙 · 0→N3タイムライン · 面接音声',
      trackerEyebrow: 'タイムライン',
      trackerTitle: '日本語 0 → N3',
      searchPlaceholder: '検索…',
      allTopics: 'すべて',
      tableColumns: {
        note: 'タイトル',
        topic: '分野',
        status: '状態',
        updated: '日付',
        read: '操作',
      },
      statusLabels: {
        published: '完了',
        inProgress: '進行中',
        evergreen: '参照',
      },
      emptySearch: '該当なし。',
      readNote: '詳細',
      closeNote: '閉じる',
      keyTakeaways: '要点',
    },
    about: {
      eyebrow: '履歴書 · 職務経歴書',
      title: 'リオ・ラマダン — 履歴書・経歴',
      subtitle: 'JIS規格履歴書・職務経歴書（A4 PDF出力対応）',
      jumpRirekisho: '01. 履歴書',
      jumpShokumu: '02. 職務経歴書',
      exportRirekisho: '履歴書 PDF',
      exportShokumu: '経歴書 PDF',
      exportCombined: 'まとめて PDF',
      printHint: 'PDF保存 · A4縦 · 背景のグラフィック有効。',
      expandAll: 'すべて開く',
      collapseAll: 'すべて閉じる',
      showPhoto: '写真',
      showAscii: 'ASCII',
      rirekishoHeader: '履歴書 · RIREKISHO',
      rirekishoSub: 'JIS規格 履歴書',
      shokumuHeader: '職務経歴書 · SHOKUMUKEIREKISHO',
      shokumuSub: '開発実績・スキル一覧',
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
