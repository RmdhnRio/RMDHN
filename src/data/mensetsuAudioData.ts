import { Locale } from '../i18n/translations';

export type TranscriptSpeaker = 'interviewer' | 'candidate';

export interface AudioTranscriptCue {
  id: number;
  start: number;
  end: number;
  speaker: TranscriptSpeaker;
  text: string;
}

export interface AudioStudyNote {
  id: string;
  code: string;
  audioSrc: string;
  durationSec: number;
  recordedDate: string;
  language: string;
  isDefault?: boolean;
  eyebrow: Record<Locale, string>;
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  speakerLabels: Record<Locale, Record<TranscriptSpeaker, string>>;
  cues: AudioTranscriptCue[];
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function splitJapaneseCueForProgress(
  text: string,
  progress: number
): { spoken: string; active: string; upcoming: string } {
  const chars = Array.from(text);
  const total = chars.length;
  if (total === 0) return { spoken: '', active: '', upcoming: '' };

  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped <= 0) {
    return { spoken: '', active: '', upcoming: text };
  }
  if (clamped >= 1) {
    return { spoken: text, active: '', upcoming: '' };
  }

  // Group into natural Japanese phrase segments (split after punctuation or every ~4-6 chars)
  const cursor = Math.min(total - 1, Math.floor(clamped * total));
  const windowSize = Math.min(5, Math.max(2, Math.round(total * 0.08)));

  let activeStart = cursor;
  let activeEnd = Math.min(total, cursor + windowSize);

  // Snap activeStart back slightly to avoid splitting mid-alphanumeric token
  while (
    activeStart > 0 &&
    /[A-Za-z0-9./_-]/.test(chars[activeStart - 1]) &&
    /[A-Za-z0-9./_-]/.test(chars[activeStart])
  ) {
    activeStart -= 1;
  }

  // Snap activeEnd forward across alphanumeric tokens or stop neatly at punctuation
  while (
    activeEnd < total &&
    /[A-Za-z0-9./_-]/.test(chars[activeEnd - 1]) &&
    /[A-Za-z0-9./_-]/.test(chars[activeEnd])
  ) {
    activeEnd += 1;
  }

  // Avoid leaving a solitary punctuation mark dangling right after the active highlight
  if (activeEnd < total && /[、。「」！？]/.test(chars[activeEnd])) {
    activeEnd += 1;
  }

  return {
    spoken: chars.slice(0, activeStart).join(''),
    active: chars.slice(activeStart, activeEnd).join(''),
    upcoming: chars.slice(activeEnd).join(''),
  };
}

export const TECHNOPRO_AUDIO_NOTE: AudioStudyNote = {
  id: 'technopro-it-mensetsu-prep-01',
  code: 'AUD-01',
  audioSrc: '/assets/aistudio/Generated_Audio_December_30__2026_-_4_02PM_36ff73df.ogg',
  durationSec: 1579.93,
  recordedDate: '2026-12',
  language: 'JA (N3–N2)',
  isDefault: true,
  eyebrow: {
    en: 'Audio Study Notes · Mensetsu Preparation',
    id: 'Catatan Audio · Persiapan Mensetsu',
    jp: '音声学習ノート · 面接対策',
  },
  title: {
    en: 'TechnoPro IT Co. — Full Japanese Mock Interview',
    id: 'TechnoPro IT (株式会社テクノプロ・IT社) — Simulasi Mensetsu Lengkap',
    jp: '株式会社テクノプロ・IT社 — 模擬面接フルセッション',
  },
  subtitle: {
    en: '29-part Japanese interview drill covering Web/Open systems, .NET 8 Clean Architecture CMS release, Go microservices migration, Indostation Retail Web, POSv2 & Flutter apps, SQL Server tuning, CI/CD, and CDA career plan — synchronized verbatim with audio.',
    id: 'Latihan wawancara kerja Jepang 29 sesi seputar sistem Web/Open, rilis CMS .NET 8 Clean Architecture, migrasi microservices Go, Indostation Retail Web, aplikasi POSv2 & Flutter, tuning SQL Server, CI/CD, dan rencana karier CDA — transkrip sinkron langsung dengan audio.',
    jp: 'Web・オープン系志望動機、.NET 8 Clean Architecture CMS本番リリース、Goマイクロサービス移行、Indostation Retail Web、POSv2・Flutterアプリ開発、SQL改善、CI/CD、CDAキャリア計画まで全29パートを収録。音声と完全同期するリード・アロング字幕付き。',
  },
  speakerLabels: {
    en: {
      interviewer: 'Interviewer · TechnoPro IT',
      candidate: 'Rio Ramadhan',
    },
    id: {
      interviewer: 'Pewawancara · TechnoPro IT',
      candidate: 'Rio Ramadhan',
    },
    jp: {
      interviewer: '面接官 · テクノプロ・IT社',
      candidate: 'リオ・ラマダン',
    },
  },
  // Exact verbatim 58-cue SRT transcript from TechnoPro_IT_Mensetsu_JP_Only_987f19e8.srt
  cues: [
    {
      id: 1,
      start: 0.0,
      end: 9.63,
      speaker: 'interviewer',
      text: '本日はお忙しい中、株式会社テクノプロ・IT社の面接にお越しいただき、ありがとうございます。リラックスしてお話しくださいね。ではまず、自己紹介をお願いします。',
    },
    {
      id: 2,
      start: 10.17,
      end: 39.73,
      speaker: 'candidate',
      text: 'リオ・ラマダンと申します。インドモービル・グループで5年間、フルスタック開発者として働いております。グループ各社向けに、C#・.NETやSQL ServerのWeb・業務システム、Android・Flutterアプリ、さらにGo APIやCI/CDまで、設計からリリースまで一貫して担当しております。これまで5年間の経験と新しい技術への適応力を、御社のWeb・オープン系プロジェクトで活かしたいと考えております。本日はよろしくお願いいたします。',
    },
    {
      id: 3,
      start: 39.97,
      end: 47.28,
      speaker: 'interviewer',
      text: 'ありがとうございます。なぜ日本で働きたいですか。今の会社から転職する理由も教えてください。',
    },
    {
      id: 4,
      start: 47.62,
      end: 86.03,
      speaker: 'candidate',
      text: '結論から申し上げますと、ルールや社会マナーを大切にする日本の環境で長く働き、暮らしたいと考えているからです。もともとアニメをきっかけに日本に興味を持ち、大学の日本文化コミュニティでの活動を通して、日本の文化や規律にさらに魅力を感じるようになりました。さらに、私の5年間の開発経験が御社の求めるスキルとよく合っており、入社後の日本語研修も整っているため、今が日本で挑戦する最良のタイミングだと考えております。',
    },
    {
      id: 5,
      start: 86.27,
      end: 93.68,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。数あるIT企業の中で、なぜテクノプロ・IT社に応募されましたか。',
    },
    {
      id: 6,
      start: 93.92,
      end: 139.18,
      speaker: 'candidate',
      text: '一番の理由は、御社のエンジニア向け長期成長サポートに強く惹かれ、私のスキル・業界経験・価値観とも高く一致していると感じたからです。最初は知り合いの開発者からご紹介いただき、その後自分でVOICEや社員インタビューなどを詳しく調べました。「徹底的にエンジニア」という姿勢や、CDA制度・日本語研修・資格支援、さらに約900社の案件がある点に魅力を感じ、C#・.NETやSQLの経験を活かして長く貢献したいと考えております。',
    },
    {
      id: 7,
      start: 139.52,
      end: 149.23,
      speaker: 'interviewer',
      text: '承知しました。社員のボギー・スティアワンさんからのご紹介ですね。どのようなご関係で、どのような経緯で応募されましたか。',
    },
    {
      id: 8,
      start: 149.42,
      end: 179.78,
      speaker: 'candidate',
      text: 'ボギーさんは、SNSを通じて知り合った同じ開発者の知り合いです。SNSでDMをお送りしたのをきっかけに、メールで履歴書と職務経歴書をお渡しし、御社のポジションをご紹介いただきました。その後、自分でも御社のVOICEや採用サイトを調べ、エンジニアの成長支援と私の経験がよく合うと確信し、応募いたしました。',
    },
    {
      id: 9,
      start: 180.17,
      end: 192.68,
      speaker: 'interviewer',
      text: 'ありがとうございます。自社開発の会社ではなく、なぜ客先常駐（派遣・請負）の当社を選びましたか。',
    },
    {
      id: 10,
      start: 192.87,
      end: 249.28,
      speaker: 'candidate',
      text: '現在のインドモービルでの仕事も、グループ内の各社へITソリューションを提供する立場であり、御社の客先常駐モデルと非常に相性が良いと考えているからです。実際に5年間、小売・店舗・法務・採用・B2B営業など様々な部門からの依頼を受け、要件整理から開発・改善まで対応してまいりました。この経験を活かし、御社の営業や技術チーム・CDAのサポートのもとで、日本の様々なクライアント案件に貢献していきたいと考えております。',
    },
    {
      id: 11,
      start: 249.67,
      end: 268.83,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。履歴書に「Web・オープン系」が第一希望とありますが、なぜですか。業務系の案件は大丈夫ですか。',
    },
    {
      id: 12,
      start: 268.87,
      end: 314.53,
      speaker: 'candidate',
      text: '私の5年間の中心経験がWebアプリ・API・モバイル開発であるためWeb・オープン系を第一希望としておりますが、業務系の案件も問題なく対応できます。実際にC#・.NET 8のCMSやGoのAPI・Android・Flutterアプリに加え、採用・研修管理、法務文書管理、インセンティブ計算などの業務システムも4年間担当しております。Web・オープン系を軸にしつつ、これまで培ったスキルを最大限活かせる業務系プロジェクトについても柔軟にご相談したいと考えております。',
    },
    {
      id: 13,
      start: 314.77,
      end: 327.93,
      speaker: 'interviewer',
      text: '承知しました。勤務地は東京・大阪がご希望ですね。もしほかの地域のプロジェクトになった場合はどうですか。',
    },
    {
      id: 14,
      start: 328.07,
      end: 358.38,
      speaker: 'candidate',
      text: '東京と大阪を第一希望としておりますが、プロジェクトの内容によっては他の地域も柔軟にご相談したいと考えております。理由は、Web・オープン系の案件が多く、今後家族と暮らす上でも生活環境が整っているためです。スキルを活かせて成長できる案件であれば、周辺地域やリモートワークを含めて前向きに検討いたします。',
    },
    {
      id: 15,
      start: 358.92,
      end: 365.73,
      speaker: 'interviewer',
      text: 'ありがとうございます。あなたの長所と短所は何ですか。',
    },
    {
      id: 16,
      start: 365.87,
      end: 404.53,
      speaker: 'candidate',
      text: '長所は、5年間のプログラミング経験を土台に、どんな新しい技術でも早く覚えて仕事に適応できることです。例えば、Goは未経験から短期間で習得し、マイクロサービス移行でDB設計と4機能のAPI開発を担当いたしました。一方で短所は、慎重すぎて全ての確認に時間をかけすぎる点ですが、現在はAIによるダブルチェックを取り入れ、品質を守りながらスピードも改善しております。',
    },
    {
      id: 17,
      start: 405.17,
      end: 414.48,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。チームで働いた経験はありますか。もしチームで意見が違った時はどうしますか。',
    },
    {
      id: 18,
      start: 414.87,
      end: 450.93,
      speaker: 'candidate',
      text: 'はい、これまで常に3名から5名のチームで開発を行っており、他チームとの仕様調整も含め早めの報連相を心掛けております。もし意見が違った場合は、まず相手の背景や考えをしっかり聞いた上で、感情ではなく事実・データ・図を用いて丁寧に説明いたします。最終的にはチームで決まった方針を大切にし、プロジェクト成功に向けてプロとして協力しております。',
    },
    {
      id: 19,
      start: 451.42,
      end: 455.68,
      speaker: 'interviewer',
      text: '承知しました。今までの仕事の経験を教えてください。',
    },
    {
      id: 20,
      start: 455.92,
      end: 509.03,
      speaker: 'candidate',
      text: 'インドモービル・グループで5年間、開発主担当として、C#・.NETとSQL Serverの基幹Webシステム、Android・Flutterのモバイルアプリ、さらにJenkinsのCI/CD基盤まで一貫して担当しております。前半は店舗向けPOS・FCM通知・チケット管理や採用・法務・インセンティブ計算システムを構築し、2026年は.NET 8（Clean Architecture）のCMS本番リリースと、レガシーDMSのGoマイクロサービス移行を担当しております。3名から5名のチームで、業務分析・DB設計・バックエンド開発・自動デプロイまで一貫して推進できる点が強みです。',
    },
    {
      id: 21,
      start: 509.52,
      end: 522.23,
      speaker: 'interviewer',
      text: 'ありがとうございます。志望動機にある「.NET 8（Clean Architecture）のCMS本番リリース」について詳しく教えてください。',
    },
    {
      id: 22,
      start: 522.42,
      end: 574.73,
      speaker: 'candidate',
      text: '5名のチームで開発主担当として、警備巡回スケジュールを管理するWeb CMS（Indomobil MCA）を.NET 8（ASP.NET Core MVC）で開発し、2026年10月21日に本番リリースいたしました。古いモノリスからClean Architectureの4層（Domain・Application・Infrastructure・Presentation）へ分離し、従業員・シフト・拠点などのマスタ画面、DapperによるSQL Server連携、Microsoft GraphのOneDrive保管機能を実装しております。結果として、Docker（CMS・APIの2コンテナ）とJenkinsの自動デプロイに対応した保守しやすい構成へ移行でき、今後の機能追加に向けた開発ガイドラインも整備いたしました。',
    },
    {
      id: 23,
      start: 575.02,
      end: 586.88,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。レガシーシステムのマイクロサービス移行（Go・BA兼務）では、どんな課題をどう解決しましたか。',
    },
    {
      id: 24,
      start: 587.17,
      end: 639.78,
      speaker: 'candidate',
      text: '2026年7月から3名のチームでBAとバックエンドを兼務し、.NET Framework 3.5のモノリスからGo（DDD・Hexagonal）のマイクロサービスへ、B2B注文の4機能を移行しております。1つ直すと他に影響が出る課題に対し、中心のストアドプロシージャ5本を分析してフローチャート化し、同じ税金計算が3か所で重なっている点を特定いたしました。その後ステータス分離した新DBとGORM・Go API（PO・SO・Item PO・監視）を設計・実装しております。現在は4機能の開発を終え、旧データと100%合うことを確認する内部テストとバグ修正の段階にあり、完了後にUATへ進む予定です。',
    },
    {
      id: 25,
      start: 640.22,
      end: 649.28,
      speaker: 'interviewer',
      text: '承知しました。Javaの経験が3年とありますが、Web開発（Spring Bootなど）ですか、それともAndroidですか。',
    },
    {
      id: 26,
      start: 649.62,
      end: 691.28,
      speaker: 'candidate',
      text: '正直に申し上げますと、実務のJava3年間はAndroidのPOSアプリ開発であり、Spring BootなどのJava Webはまだ実務経験がありません。ただ、WebバックエンドはC#・.NETを4年間担当しており、さらにインドモービル入社前もPHPフレームワークを使ったOOP設計のプロジェクトを複数経験しております。オブジェクト指向・MVC・API・DIの考え方は共通しており、5年間の開発経験でGoも短期間で習得できたため、Java Web案件でも早く適応できる自信があります。',
    },
    {
      id: 27,
      start: 691.42,
      end: 700.63,
      speaker: 'interviewer',
      text: 'ありがとうございます。CI/CDの構築経験や、バグ・リリースミスを防ぐために気をつけていることは何ですか。',
    },
    {
      id: 28,
      start: 700.92,
      end: 749.13,
      speaker: 'candidate',
      text: '手作業のリリースミスを減らすため、2026年3月にGitHub EnterpriseとJenkinsを連携し、オンプレミスサーバー3台とGoogle Playへの自動デプロイを構築いたしました。開発中はSQLの変更をローカルに記録してリリース前に本番と比較し、GitHubのブランチを分けてメインコードを常に正しい1つに保っております。結果としてデプロイ工数とミスを大幅に削減でき、リリース前のAIコードチェックと継続的な改善によって品質を守っております。',
    },
    {
      id: 29,
      start: 749.47,
      end: 757.33,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。今までで一番成功したプロジェクトは何ですか。',
    },
    {
      id: 30,
      start: 757.62,
      end: 817.58,
      speaker: 'candidate',
      text: '一番成功したプロジェクトは、現場の問題を報告するチケット管理と、無料で導入しやすいFirebase（FCM）の通知基盤をゼロから構築した案件です。2022年から2023年に5名のチームで主担当として、スマホのトークン登録による大量・個別通知API、管理Web、Node.js＋PM2スケジューラー、Android（Java・Kotlin）連携を一貫して実装いたしました。その結果、担当者への連絡時間が1日から1秒に短縮され、問題の一元管理や別の担当への迅速な引き継ぎを実現いたしました。',
    },
    {
      id: 31,
      start: 817.87,
      end: 831.03,
      speaker: 'interviewer',
      text: '承知しました。SQL Serverの経験が4年ありますね。データベース設計や重いSQLの改善はどうしていますか。',
    },
    {
      id: 32,
      start: 831.32,
      end: 875.83,
      speaker: 'candidate',
      text: '設計では拡張しやすいテーブル分離を重視し、性能改善では実行計画を根拠にボトルネックを特定しております。例えばDMS移行ではステータスを別マスターに分け、大量集計やレポート画面で重いSQLが出た際は、実行計画を確認してインデックスを追加し、必要なカラムだけ取得するよう改善いたしました。また、注文や計算など大切な処理はトランザクションとロックを使い、データのズレや破損を防いでおります。',
    },
    {
      id: 33,
      start: 876.27,
      end: 887.53,
      speaker: 'interviewer',
      text: 'ありがとうございます。得意なスキルは何ですか。また、AWSやPython、AIなどまだ経験が少ない技術の案件はどう対応しますか。',
    },
    {
      id: 34,
      start: 887.82,
      end: 930.73,
      speaker: 'candidate',
      text: '一番の強みは、5年間のWeb・モバイル・API・DBの実用開発経験と、AIを活用して開発と検証を速く進められる点です。正直に申し上げますと、AWSやPython、AIシステムの本番開発はまだ経験がありませんが、強く興味を持っております。5年間のプログラミング経験があるため、新しい技術でも基礎から素早く理解できます。TOEIC840点を活かして英語の公式ドキュメントを読み、小さく実装してAIで確認すれば、これまでのGoやFlutterと同様に短期間で現場に適用できます。',
    },
    {
      id: 35,
      start: 931.07,
      end: 944.38,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。職務経歴書にある「Indostation Retail Web」（2024〜2025年）の業務システムについて詳しく教えてください。',
    },
    {
      id: 36,
      start: 944.77,
      end: 989.38,
      speaker: 'candidate',
      text: '2024年から2025年に5名のチームで開発主担当として、C#・.NET FrameworkとSQL Serverを使い、採用研修・法務・インセンティブ計算の3つの基幹モジュールを構築いたしました。具体的には、候補者・クラス・評価ダッシュボードの設計、法務向けRoleベース権限管理・NAS連携・更新メール通知、さらに出勤データと連動する大量インセンティブ一括計算ロジックとSQL最適化を担当しております。結果として、各部門のデータ一元管理と法務の更新漏れ防止を実現し、インセンティブ計算の手作業と時間を大幅に短縮いたしました。',
    },
    {
      id: 37,
      start: 989.77,
      end: 1002.78,
      speaker: 'interviewer',
      text: '承知しました。モバイルアプリ開発（POSv2の非同期処理やFlutterの営業アプリ）について、詳しく教えてください。',
    },
    {
      id: 38,
      start: 1003.07,
      end: 1081.73,
      speaker: 'candidate',
      text: 'Android（Java・Kotlin）とFlutterの両方で、店舗POSからB2B営業支援アプリまで、フロント画面とC#・SQLのAPI連携を一貫して開発しております。2022年は店舗POSv2で非同期処理によるバウチャー利用・取引履歴・バリデーションをAndroid JavaとSQLiteで実装し、2025年はディーゼル・潤滑油営業向けDMSアプリをFlutterで作り、顧客訪問記録（MoM）とOffering Letter生成機能を構築いたしました。その結果、店舗キャンペーン（特にMogas販売）の売上向上と、B2B営業活動の可視化・新規顧客獲得効率の改善に貢献いたしました。',
    },
    {
      id: 39,
      start: 1082.07,
      end: 1092.28,
      speaker: 'interviewer',
      text: 'ありがとうございます。学歴や大学時代に一番がんばったこと・誇りに思っていることを教えてください。',
    },
    {
      id: 40,
      start: 1092.72,
      end: 1138.08,
      speaker: 'candidate',
      text: '高校でソフトウェア工学、ジャカルタ国立大学で情報工学を専攻し、一番誇りに思っているのは卒業論文で高校生の食事をゲーム形式で管理するアプリを作ったことです。当時まだ新しくチュートリアルもほとんどなかったFlutterを選び、英語の公式ドキュメントを自分で調べながら最後まで完成させました。この経験が新しい技術を素早く習得する土台になり、仕事と両立してのN3合格やTOEIC840点取得にもつながっております。',
    },
    {
      id: 41,
      start: 1138.27,
      end: 1150.58,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。仕事で大変だった経験や失敗はありますか。ストレスやプレッシャーはどう対処していますか。',
    },
    {
      id: 42,
      start: 1150.87,
      end: 1205.93,
      speaker: 'candidate',
      text: '入社したばかりの頃、進捗共有が遅れて期限に間に合わなかった失敗があり、それ以降は早めの報連相と優先順位付けを徹底しております。プレッシャーがかかる場面でも、一度落ち着いて冷静に課題を整理し、「改善のチャンス」と前向きに捉えるようにしております。また、作業中は音楽で集中し、休日はガンプラ制作などで気分転換をして、常に安定して働けるようストレスをコントロールしております。',
    },
    {
      id: 43,
      start: 1206.12,
      end: 1218.13,
      speaker: 'interviewer',
      text: '承知しました。日本語は今N3ですね。クライアント先での会話や、N2に向けての勉強はどうしていますか。',
    },
    {
      id: 44,
      start: 1218.62,
      end: 1288.73,
      speaker: 'candidate',
      text: '正直に申し上げますと、速いビジネス会話はまだ完璧ではありませんが、フルタイムで働きながら毎日学習を続け、1年でJLPT N3に合格いたしました。現在は通勤中の単語やAI教材に加え、日本語で文章を組み立てるジャーナリングや、ポッドキャストを使ったリスニング・スピーキング練習を毎日続けております。クライアント先では重要な仕様を必ず復唱してチャットや図に残して確認し、入社後の1ヶ月の日本語研修も最大限活かして一日も早くN2合格を目指してまいります。',
    },
    {
      id: 45,
      start: 1288.77,
      end: 1300.38,
      speaker: 'interviewer',
      text: 'ありがとうございます。新しい常駐先に入った時、どうやって環境に慣れてお客様とコミュニケーションを取りますか。',
    },
    {
      id: 46,
      start: 1300.92,
      end: 1332.93,
      speaker: 'candidate',
      text: '新しい現場に入った際は、まず先輩やメンバーに積極的に質問し、現場固有のルールや仕事の進め方を早く覚えるようにしております。これまで採用・法務・店舗のスタッフと直接やり取りをしてまいりましたので、難しい専門用語を避け、図や画面デモを用いて分かりやすく伝えております。また、不安や課題があれば御社の営業担当の方にも早めに相談し、お客様と良好な信頼関係を築いてまいります。',
    },
    {
      id: 47,
      start: 1333.32,
      end: 1342.58,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。入社後のキャリアプランや、5年後にどんなエンジニアになりたいか教えてください。',
    },
    {
      id: 48,
      start: 1342.97,
      end: 1376.23,
      speaker: 'candidate',
      text: '入社後の最初の目標は、まず配属されたチームに早く慣れ、これまでの開発経験を活かしてしっかり貢献することです。仕事で結果を出しながら、並行して日本語をさらに深く学び、早めにJLPT N2を取得したいと考えております。その上で、御社のCDA制度や資格支援も活かしながら設計や上流工程にも挑戦し、早く「チームから頼りにされる存在」になりたいと考えております。',
    },
    {
      id: 49,
      start: 1376.82,
      end: 1386.23,
      speaker: 'interviewer',
      text: '承知しました。入社時期のご希望と、ご家族の日本への引っ越しについて教えていただけますか。',
    },
    {
      id: 50,
      start: 1386.62,
      end: 1420.53,
      speaker: 'candidate',
      text: '現在の会社の引き継ぎに1〜2ヶ月ほどかかりますが、ビザの手続きに合わせて柔軟に調整可能です。家族につきましては、できるだけ早く妻を家族滞在ビザで日本へ呼ぶことが一番の希望です。必要な書類や手続きの流れについても、すでに自分でしっかり調べて学んでおります。ビザや渡航・社宅・1ヶ月研修など海外サポートに感謝しており、御社の規定に合わせて相談しながら、家族と一緒に日本で長く働きたいと考えております。',
    },
    {
      id: 51,
      start: 1421.07,
      end: 1427.88,
      speaker: 'interviewer',
      text: 'ありがとうございます。ご希望の給与・年収はどのくらいですか。',
    },
    {
      id: 52,
      start: 1428.52,
      end: 1460.23,
      speaker: 'candidate',
      text: '結論から申し上げますと、月給28万円から32万円、ボーナス込みで年収450万円から500万円を希望しております。5年間のC#・.NET、SQL Server、モバイル、CI/CD、さらに業務分析からリリースまで担当してきた経験を踏まえて設定いたしました。もちろん御社の評価制度や規定に合わせて、詳しい条件はメールでも改めてご相談できれば嬉しいです。',
    },
    {
      id: 53,
      start: 1460.47,
      end: 1469.53,
      speaker: 'interviewer',
      text: 'ありがとうございます。最後に、何かご質問はありますか。',
    },
    {
      id: 54,
      start: 1469.82,
      end: 1518.73,
      speaker: 'candidate',
      text: '私のようなC#・.NETやSQLの経験と日本語N3のエンジニアは、最初はどのようなWeb・オープン系案件に入ることが多いですか。御社の先輩と同じ現場に入ることもありますか。案件を選ぶ時やクライアント面談の前に、営業担当の方やCDAとはどのように進めていきますか。入社後の1ヶ月の日本語研修や現場で、外国人エンジニアが早く活躍するために大切なポイントは何でしょうか。',
    },
    {
      id: 55,
      start: 1518.82,
      end: 1524.63,
      speaker: 'interviewer',
      text: 'ありがとうございます。もし他にも確認しておきたいご質問があれば、ぜひどうぞ。',
    },
    {
      id: 56,
      start: 1524.92,
      end: 1554.53,
      speaker: 'candidate',
      text: '配属後、営業担当の方やメンターとのフォロー面談はどのくらいの頻度で行われますか。TOEIC840点を持っておりますが、英語やグローバル環境を活かせるプロジェクトもありますでしょうか。資格取得支援の制度をぜひ活かしたいと考えておりますが、Web・オープン系エンジニアにおすすめの資格はありますか。',
    },
    {
      id: 57,
      start: 1554.77,
      end: 1566.48,
      speaker: 'interviewer',
      text: 'ありがとうございます。こちらからの質問は以上になります。今後の選考結果につきましては、採用担当の日名子よりメールにてご連絡いたします。本日は本当にありがとうございました。',
    },
    {
      id: 58,
      start: 1566.67,
      end: 1579.93,
      speaker: 'candidate',
      text: '本日は貴重なお時間をいただき、本当にありがとうございました。御社のこともよく分かり、ぜひ一緒に働きたいという気持ちがさらに強くなりました。今後ともよろしくお願いいたします。失礼いたします。',
    },
  ],
};

export const SANKYO_AUDIO_NOTE: AudioStudyNote = {
  id: 'sankyo-mensetsu-prep-01',
  code: 'AUD-02',
  audioSrc: '/assets/aistudio/Sankyo_Mensetsu_-_Podcast_7befa72b.ogg',
  durationSec: 1241.77,
  recordedDate: '2026-04',
  language: 'JA (N3–N2)',
  eyebrow: {
    en: 'Audio Study Notes · Mensetsu Preparation',
    id: 'Catatan Audio · Persiapan Mensetsu',
    jp: '音声学習ノート · 面接対策',
  },
  title: {
    en: 'Sankyo Co., Ltd. — Full Japanese Mock Interview',
    id: 'PT Sankyo (株式会社三協) — Simulasi Mensetsu Lengkap',
    jp: '株式会社三協 — 模擬面接フルセッション',
  },
  subtitle: {
    en: '32-question Japanese interview drill covering self-introduction, C#/.NET & SQL Server, WMS engineering, microservices, and team communication — synchronized verbatim with audio.',
    id: 'Latihan wawancara kerja Jepang 32 pertanyaan seputar perkenalan diri, C#/.NET & SQL Server, pengembangan WMS, microservices, dan komunikasi tim — transkrip sinkron langsung dengan audio.',
    jp: '自己紹介からC#/.NET・SQL Server、WMS開発、マイクロサービス刷新、チーム連携まで全32問を収録。音声と完全同期するリード・アロング字幕付き。',
  },
  speakerLabels: {
    en: {
      interviewer: 'Interviewer · Sankyo',
      candidate: 'Rio Ramadhan',
    },
    id: {
      interviewer: 'Pewawancara · Sankyo',
      candidate: 'Rio Ramadhan',
    },
    jp: {
      interviewer: '面接官 · 株式会社三協',
      candidate: 'リオ・ラマダン',
    },
  },
  // Exact verbatim 64-cue WebVTT transcript provided by user
  cues: [
    {
      id: 1,
      start: 0.0,
      end: 9.38,
      speaker: 'interviewer',
      text: '本日はお忙しい中、株式会社三協の面接にお越しいただき、ありがとうございます。リラックスしてお話しくださいね。ではまず、自己紹介をお願いします。',
    },
    {
      id: 2,
      start: 10.02,
      end: 36.58,
      speaker: 'candidate',
      text: 'リオ・ラマダンと申します。インドモービル・グループで5年間、フルスタック開発者として働いています。シーシャープ・ドットネットとSQLサーバーを使った業務Webシステムや、現場向けモバイルアプリを設計からリリースまで担当してきました。本日は、これまでの経験を御社のWMS開発にどう活かせるかお話しできれば嬉しいです。よろしくお願いいたします。',
    },
    {
      id: 3,
      start: 37.17,
      end: 41.98,
      speaker: 'interviewer',
      text: 'ありがとうございます。では次に、なぜ日本で働きたいと思われたのですか。',
    },
    {
      id: 4,
      start: 42.32,
      end: 59.78,
      speaker: 'candidate',
      text: '日本のルールと時間を守る文化がとても好きだからです。中学のアニメと大学の日本文化コミュニティで興味を持ちました。私も5年間の仕事で、いつも時間とルールを守ってきました。日本で働いて、役に立ちたいです。',
    },
    {
      id: 5,
      start: 59.92,
      end: 65.53,
      speaker: 'interviewer',
      text: 'なるほど。その中でも、どうして当社、株式会社三協に応募されたのでしょうか。',
    },
    {
      id: 6,
      start: 65.77,
      end: 95.33,
      speaker: 'candidate',
      text: '一番の理由は、私の5年間のシーシャープ・ドットネットとSQLサーバーの開発経験が、御社のWMSプロジェクトにとても合うからです。さらに、御社が関西DXアワード2026のグランプリを取ったことを知って、とても興味を持ちました。これまで5年間のスキルを活かして、御社のWMS「サンタ」の改善で役に立ちたいです。',
    },
    {
      id: 7,
      start: 95.77,
      end: 104.53,
      speaker: 'interviewer',
      text: 'よく調べていただいていますね。今までの仕事の経験について、もう少し詳しく教えていただけますか。',
    },
    {
      id: 8,
      start: 104.62,
      end: 142.03,
      speaker: 'candidate',
      text: 'インドモービルで5年間、シーシャープ・ドットネットとSQLサーバーのWebシステム、Kotlin・Java・Flutterのモバイルアプリ、そしてJenkinsの自動デプロイを作ってきました。最近は、古いモノリス、ブイビー・ドットネット2008のシステムを、Go・Next.js・SQLサーバーのマイクロサービスに変えるプロジェクトを担当しています。3人のチームで、業務の整理・データベース設計・GoのバックエンドAPI開発まで担当しました。',
    },
    {
      id: 9,
      start: 142.27,
      end: 149.18,
      speaker: 'interviewer',
      text: '幅広く経験されていますね。その中で、一番得意な技術やスキルは何ですか。',
    },
    {
      id: 10,
      start: 149.57,
      end: 185.38,
      speaker: 'candidate',
      text: '一番得意なスキルは、4年間使っているシーシャープ・ドットネットとSQLサーバーです。今年10月にもドットネット8のシステムをリリースしました。さらに、Java・Kotlin・Flutterのモバイルアプリや、GoのAPI、JenkinsのCI/CDも経験があるので、Webからアプリまで広く作れます。5年間の開発経験を活かしながら、AIを使って速く正確に仕事を進められます。',
    },
    {
      id: 11,
      start: 185.57,
      end: 189.63,
      speaker: 'interviewer',
      text: 'ありがとうございます。ご自身の長所と短所についても教えてください。',
    },
    {
      id: 12,
      start: 189.72,
      end: 220.78,
      speaker: 'candidate',
      text: '長所は、新しいスキルを早く覚えてすぐ仕事で使えることです。例えば、Goを覚えてすぐマイクロサービスのAPIとDB設計を担当しました。短所は、気をつけすぎて、全部のチェックに時間がかかりすぎることです。今はAIでダブルチェックをして、ミスを防ぎながら速く仕事を終わらせています。',
    },
    {
      id: 13,
      start: 220.82,
      end: 226.85,
      speaker: 'interviewer',
      text: '日本語もとてもお上手ですが、普段どのように勉強されていますか。',
    },
    {
      id: 14,
      start: 226.95,
      end: 260.28,
      speaker: 'candidate',
      text: '2025年1月から日本語の勉強を始め、仕事をしながら毎日少しずつ続けています。会社へ行く時間に単語を覚えて、ポッドキャストや動画を見ます。さらにAIで自分に合った勉強ノートを作って練習しています。その結果、2025年8月にN4、2026年1月にN3に合格しました。今はN2を目指しています。',
    },
    {
      id: 15,
      start: 260.62,
      end: 269.73,
      speaker: 'interviewer',
      text: '1年でN3はすごいですね。チームで働いた経験についてもお聞かせください。',
    },
    {
      id: 16,
      start: 269.92,
      end: 291.78,
      speaker: 'candidate',
      text: 'はい、いつも5人のチーム、マネージャー1人、BA1人、エンジニア3人で働いています。マイクロサービスのプロジェクトでは3人のチームで、ほかのチームともルールや設計を合わせながら進めています。問題があれば早めに報連相をして、メンバーと助け合って解決しています。',
    },
    {
      id: 17,
      start: 292.27,
      end: 304.33,
      speaker: 'interviewer',
      text: '大学時代に一番がんばったことや、誇りに思っていることは何ですか。',
    },
    {
      id: 18,
      start: 304.52,
      end: 330.13,
      speaker: 'candidate',
      text: '一番誇りに思っているのは、卒業論文のプロジェクトで、高校生の食事をゲームみたいに管理するアプリを作ったことです。その時はまだとても新しくて、チュートリアルもほとんどなかったFlutterを使って作りました。ドキュメントを自分で調べて完成させた経験が、今の新しい技術を早く覚える力になっています。',
    },
    {
      id: 19,
      start: 330.62,
      end: 340.88,
      speaker: 'interviewer',
      text: 'なるほど。ではここからは当社の業務に近い質問をしますね。物流やWMSの開発経験はありますか。',
    },
    {
      id: 20,
      start: 340.97,
      end: 372.68,
      speaker: 'candidate',
      text: '正直に言いますと、倉庫のWMSを直接作った経験はまだありません。ただ、インドモービルで注文・在庫・配送データをつなぐシステムを、シーシャープ・ドットネットとSQLサーバーで4年間作ってきました。技術の土台が同じなので、御社の倉庫のルールも早く覚えて役に立ちたいです。',
    },
    {
      id: 21,
      start: 373.32,
      end: 380.18,
      speaker: 'interviewer',
      text: '当社のSEは毎日倉庫の現場に行きます。現場を見てシステムを作った経験はありますか。',
    },
    {
      id: 22,
      start: 380.67,
      end: 426.33,
      speaker: 'candidate',
      text: 'はい、現場のいろいろな問題を報告するチケットシステムを作りました。チケットを作ると、担当のピーアイシーへ通知がすぐ届きます。簡単に導入できて無料なので、Firebase Cloud Messagingを使いました。各スマホのトークンを登録し、そのトークンを通知のターゲットにしました。その結果、一番近いピーアイシーへつなぐ時間が1日から1秒になり、同じカテゴリーの別のピーアイシーへすぐ振り替えて、現場の修理やチェックを速くできました。',
    },
    {
      id: 23,
      start: 427.12,
      end: 438.63,
      speaker: 'interviewer',
      text: '1日から1秒というのは大きな改善ですね。当社の倉庫には高齢者や外国人スタッフも多いのですが、ミスなく使える画面をどう作りますか。',
    },
    {
      id: 24,
      start: 438.97,
      end: 461.23,
      speaker: 'candidate',
      text: '1つ目は、文字とボタンを大きくして、色やアイコンでパッと見て分かるデザインにします。2つ目は、私も外国人なので気持ちが分かりますが、難しい漢字を減らしてシンプルにします。3つ目は、現場のスタッフに実際に使ってもらって、フィードバックを聞きながらすぐ改善します。',
    },
    {
      id: 25,
      start: 461.27,
      end: 476.98,
      speaker: 'interviewer',
      text: '素晴らしい視点ですね。では、誤出荷ゼロのような高い品質やスピードを守るために、開発で気をつけていることは何ですか。',
    },
    {
      id: 26,
      start: 477.32,
      end: 512.33,
      speaker: 'candidate',
      text: 'まず、SQLの変更などは必ずローカルの別ファイルに記録し、リリース前に本番と比べます。また、GitHubのブランチを分けて、メインのプロジェクトをいつも正しい基準にしています。次に、本番ブランチに入れる前に、AIやAIエージェントをコードチェッカー・アドバイザーとして自動チェックに入れ、見えないバグやリスクを早く見つけています。ただ、最初から100パーセント完璧なコードはないと思っているので、リリースした後もずっと改善し続けることを大切にしています。',
    },
    {
      id: 27,
      start: 512.57,
      end: 526.73,
      speaker: 'interviewer',
      text: 'しっかりした開発ルールをお持ちですね。当社には営業・現場・SEが組む「ロジフォーメーション」がありますが、ほかの部署と協力した経験はありますか。',
    },
    {
      id: 28,
      start: 526.97,
      end: 562.08,
      speaker: 'candidate',
      text: 'はい、インドモービルでオペレーターの採用・研修管理や、法務・お店のスタッフへ直接ヒアリングしてシステムを作ってきました。IT以外の人と話す時は、フローチャートや図を見せながら、同じイメージになるまで確認します。御社の「ロジフォーメーション」でも、営業や現場とチームワークを大切に働きたいです。',
    },
    {
      id: 29,
      start: 563.02,
      end: 572.43,
      speaker: 'interviewer',
      text: '言われたことだけでなく、自分から改善のアイデアを提案した経験はありますか。',
    },
    {
      id: 30,
      start: 573.12,
      end: 600.73,
      speaker: 'candidate',
      text: 'はい、以前はサーバーへの手作業デプロイに時間がかかり、ミスも出やすい問題がありました。そこで自分からJenkinsとGitHubの自動デプロイを提案し、サーバー3台とGoogle Playの自動化を作りました。その結果、リリースが安全で速くなりました。御社でも自分から改善を提案したいです。',
    },
    {
      id: 31,
      start: 601.32,
      end: 611.18,
      speaker: 'interviewer',
      text: 'ありがとうございます。東大阪での勤務や、車の運転免許については問題ありませんか。',
    },
    {
      id: 32,
      start: 611.82,
      end: 637.93,
      speaker: 'candidate',
      text: 'はい、東大阪での勤務は全く問題ありません。将来は妻も呼んで大阪で長く住みたいです。車の免許は、正直に言いますと、日本もインドネシアもまだ持っていません。今はバイクの免許だけです。ただ、もし仕事で必要でしたら、すぐに車の免許を取ります。',
    },
    {
      id: 33,
      start: 638.22,
      end: 646.93,
      speaker: 'interviewer',
      text: '承知しました。最後に、将来の目標と、ご希望の給与についても教えていただけますか。',
    },
    {
      id: 34,
      start: 647.32,
      end: 692.23,
      speaker: 'candidate',
      text: '将来の目標は、今の技術スキルをもっと伸ばして、日本のチームと社会の役に立つことです。仕事の会話をもっとスムーズにできるよう早くN2を取り、御社のWMSチームで長く働きたいです。給与につきましては、5年間のシーシャープ・ドットネットとSQLサーバーの経験があるので、月給30万円から34万円、ボーナス込み年収で430万円から490万円を希望しています。もちろん、御社のルールに合わせて相談できれば嬉しいです。',
    },
    {
      id: 35,
      start: 693.07,
      end: 713.38,
      speaker: 'interviewer',
      text: 'ここからは、現場のSEとしての技術的な質問や、普段の進め方についてお聞きしますね。まず、在庫差異を防ぐために、データベースやシステムでどんな工夫をしますか。',
    },
    {
      id: 36,
      start: 713.72,
      end: 740.18,
      speaker: 'candidate',
      text: 'まず、入出庫の処理をトランザクションでまとめて、途中でエラーが出たら全部元に戻します。次に、同じ在庫を2人が同時に変えないように、データベースでロックをかけます。最後に、入出庫のログを全部残して、後からズレの原因をすぐチェックできるようにします。',
    },
    {
      id: 37,
      start: 740.77,
      end: 746.88,
      speaker: 'interviewer',
      text: 'なるほど。では、処理が遅いSQLがあったら、どのように改善しますか。',
    },
    {
      id: 38,
      start: 747.17,
      end: 769.98,
      speaker: 'candidate',
      text: 'まず、SQLの実行プランを見て、どこに一番時間がかかっているか原因を調べます。次に、インデックスを追加したり、全部ではなく必要なカラムだけを取るようにクエリを直します。最後に、改善の前と後でスピードを比べて確認します。インセンティブ計算やレポートでもこの方法で改善しました。',
    },
    {
      id: 39,
      start: 770.32,
      end: 782.43,
      speaker: 'interviewer',
      text: '当社でもSQLの高速化には力を入れているので心強いですね。もし本番でエラーや障害が起きたら、どう対応しますか。',
    },
    {
      id: 40,
      start: 782.62,
      end: 804.53,
      speaker: 'candidate',
      text: 'まず、どこまで影響があるかチェックして、すぐに上司と現場に報連相します。次に、出荷が止まらないように、まず業務を動かす一時的な対応を優先します。最後に、本当の原因を調べて直し、同じミスが起きないようにテストやCI/CDのルールを見直します。',
    },
    {
      id: 41,
      start: 805.22,
      end: 809.18,
      speaker: 'interviewer',
      text: 'お客様ごとに仕様が違う時は、どのように設計しますか。',
    },
    {
      id: 42,
      start: 809.32,
      end: 835.13,
      speaker: 'candidate',
      text: 'まず、全部のお客様で同じ処理と、お客様ごとに違う処理を分けて設計します。コードをコピーするのではなく、メインのロジックは1か所にまとめて、違いは設定やマスターデータで変えられるようにします。今のプロジェクトでも税金の計算が3か所に重複して大変だったので、1つに整理しました。御社のサンタのテンプレート化もとてもいいと思います。',
    },
    {
      id: 43,
      start: 835.67,
      end: 845.23,
      speaker: 'interviewer',
      text: '現場から急な仕様変更が来た時は、どう対応しますか。',
    },
    {
      id: 44,
      start: 845.32,
      end: 867.93,
      speaker: 'candidate',
      text: 'まず、なぜその変更が必要なのか、いつまでに必要なのかを現場に確認します。次に、ほかの機能への影響と必要な時間を調べて、チームやリーダーに報連相します。急ぎのタスクから優先して対応し、変更した内容は後で分かるように必ずドキュメントに残します。',
    },
    {
      id: 45,
      start: 868.37,
      end: 879.93,
      speaker: 'interviewer',
      text: '分かりました。ExcelやCSVのデータ連携、あとVBAの経験はありますか。',
    },
    {
      id: 46,
      start: 880.03,
      end: 919.48,
      speaker: 'candidate',
      text: 'はい、業務システムでレポート出力やデータ処理を担当してきました。データを入れる時は形式や重複を必ずチェックします。ExcelのVBAを仕事で書いた経験は少ないですが、古いDMSでブイビー・ドットネット2008、ドットネットフレームワーク3.5を扱った経験があります。ビジュアルベーシックのベースが近いので、VBAのコードも読むことができますし、必要ならすぐに覚えて対応できます。',
    },
    {
      id: 47,
      start: 919.77,
      end: 928.58,
      speaker: 'interviewer',
      text: 'なるほど、それは安心ですね。普段、テストはどのように行っていますか。',
    },
    {
      id: 48,
      start: 928.72,
      end: 961.48,
      speaker: 'candidate',
      text: 'まず開発者として、自分で単体テストと画面・APIの動きをていねいに確認します。特に計算や在庫の部分は、普通のケースだけでなく、ゼロやエラーのケースも必ずテストします。今のプロジェクトでも、古いシステムと新しいDBのデータが100パーセント同じか内部テストで確認してから、UATをする予定です。',
    },
    {
      id: 49,
      start: 962.22,
      end: 969.28,
      speaker: 'interviewer',
      text: '担当のお客様を、SEとして一人で任されたらどのように進めますか。',
    },
    {
      id: 50,
      start: 969.67,
      end: 1007.88,
      speaker: 'candidate',
      text: 'まず、御社の営業や現場の方と話して、お客様の要望と優先タスクをはっきりさせます。次に、タスクを小さく分けてスケジュールを作り、進み具合をこまめに報連相します。迷うことがあれば一人で抱えず早めに相談します。今の会社でも開発のメイン担当として進めてきた経験があります。',
    },
    {
      id: 51,
      start: 1008.32,
      end: 1018.33,
      speaker: 'interviewer',
      text: '今やっているマイクロサービスのプロジェクトについても聞かせてください。何を担当して、なぜマイクロサービスに変えたのですか。',
    },
    {
      id: 52,
      start: 1018.72,
      end: 1049.03,
      speaker: 'candidate',
      text: '古いDMSをマイクロサービスに変えるプロジェクトで、B2B注文の4つの機能を担当しています。テクニカルアナリストとして業務の整理とDB設計をして、GoのバックエンドAPIまで作りました。古いシステムは1つの処理が重いと全体がタイムアウトで止まっていたので、機能ごとにサービスを分けてエラーの影響を小さくするためです。',
    },
    {
      id: 53,
      start: 1049.52,
      end: 1054.53,
      speaker: 'interviewer',
      text: 'そのプロジェクトはもう終わりましたか。UATや結果はどうですか。',
    },
    {
      id: 54,
      start: 1054.57,
      end: 1079.63,
      speaker: 'candidate',
      text: 'まだ終わっていません。4つの機能を作り、今は内部テストをしてバグを直しているところです。古いシステムと新しいシステムのデータが100パーセント同じになったら、UATをする予定です。数字の結果はUATの後で確認しますが、エラーの影響を1つの機能だけにできると思います。',
    },
    {
      id: 55,
      start: 1080.27,
      end: 1085.73,
      speaker: 'interviewer',
      text: 'ユーザーからの要望が技術的に難しい時は、どう伝えていますか。',
    },
    {
      id: 56,
      start: 1085.77,
      end: 1108.28,
      speaker: 'candidate',
      text: 'まず、ユーザーが一番やりたがっている本当のゴールを確認します。次に、なぜ難しいのかを、難しいITの言葉を使わずに分かりやすく説明します。すぐ「できません」と言わず、できそうな別のアイデアを2つ提案して、いっしょに決めます。',
    },
    {
      id: 57,
      start: 1108.72,
      end: 1118.23,
      speaker: 'interviewer',
      text: 'ありがとうございます。日本語での仕事やコミュニケーションに不安はありませんか。',
    },
    {
      id: 58,
      start: 1118.62,
      end: 1143.73,
      speaker: 'candidate',
      text: '正直に言いますと、日本語はまだ完璧ではありません。ただ、仕事をしながら1年でN3に合格したので、これからも毎日勉強を続けます。仕事では大切なことを必ず復唱とメモで確認し、ミスを防ぎながら早くN2を目指します。',
    },
    {
      id: 59,
      start: 1144.27,
      end: 1157.08,
      speaker: 'interviewer',
      text: 'では最後に、リオさんから当社へ何か質問はありますか。',
    },
    {
      id: 60,
      start: 1157.27,
      end: 1197.03,
      speaker: 'candidate',
      text: 'はい、ありがとうございます。2つ質問させてください。1つ目は、クライアントには商品を売るWebサイトも作っていますか、それとも入出庫のための専用アプリを作っていますか。商品がお客様に届くまでのサポートを知りたいです。2つ目は、私は結婚しているのですが、早く妻を日本に呼んでいっしょに住めるように、社宅や住宅・ビザのサポートはありますか。',
    },
    {
      id: 61,
      start: 1197.42,
      end: 1205.28,
      speaker: 'interviewer',
      text: 'どちらも大切なご質問ですね。ほかにチームの働き方などで気になることはありますか。',
    },
    {
      id: 62,
      start: 1205.92,
      end: 1223.58,
      speaker: 'candidate',
      text: 'はい、もう1つだけよろしいでしょうか。御社のチームでは毎日どのような流れで開発していますか。使う言葉は日本語だけか、ミーティングの回数や出張があるか、そして最初に教えてくれるメンターがいるかどうかも教えていただけますか。',
    },
    {
      id: 63,
      start: 1223.77,
      end: 1234.68,
      speaker: 'interviewer',
      text: 'なるほど、分かりやすくお答えしますね。本日はいろいろなお話を聞かせていただき、本当にありがとうございました。',
    },
    {
      id: 64,
      start: 1235.22,
      end: 1241.77,
      speaker: 'candidate',
      text: 'こちらこそ、本日はお時間をいただき本当にありがとうございました。引き続きよろしくお願いいたします。',
    },
  ],
};

// Playlist ordered with TechnoPro IT first as the default active track
export const MENSETSU_AUDIO_PLAYLIST: AudioStudyNote[] = [
  TECHNOPRO_AUDIO_NOTE,
  SANKYO_AUDIO_NOTE,
];

export const MENSETSU_AUDIO_NOTE: AudioStudyNote = MENSETSU_AUDIO_PLAYLIST[0];
