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
  audioSrc: '/assets/aistudio/Generated_Audio_December_23__2026_-_4_32PM_a2d4a907.ogg',
  durationSec: 1287.75,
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
    en: '30-question Japanese interview drill covering Web/Open systems, .NET 8 Clean Architecture CMS release, Go microservices migration, SQL Server tuning, CI/CD, and CDA career plan — synchronized verbatim with audio.',
    id: 'Latihan wawancara kerja Jepang 30 pertanyaan seputar sistem Web/Open, rilis CMS .NET 8 Clean Architecture, migrasi microservices Go, tuning SQL Server, CI/CD, dan rencana karier CDA — transkrip sinkron langsung dengan audio.',
    jp: 'Web・オープン系志望動機、.NET 8 Clean Architecture CMS本番リリース、Goマイクロサービス移行、SQL改善、CI/CD、CDAキャリア計画まで全30問を収録。音声と完全同期するリード・アロング字幕付き。',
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
  // Exact verbatim 60-cue SRT transcript from TechnoPro_IT_Mensetsu_JP_Only_0a4e7136.srt
  cues: [
    {
      id: 1,
      start: 0.0,
      end: 11.18,
      speaker: 'interviewer',
      text: '本日はお忙しい中、株式会社テクノプロ・IT社の面接にお越しいただき、ありがとうございます。リラックスしてお話しくださいね。ではまず、自己紹介をお願いします。',
    },
    {
      id: 2,
      start: 11.77,
      end: 43.38,
      speaker: 'candidate',
      text: 'リオ・ラマダンと申します。インドモービル・グループで5年間、フルスタック開発者として働いています。C#・.NETやSQL ServerのWeb・業務システム、AndroidやFlutterのアプリ、そしてGo APIやCI/CDまで、設計からリリースまで担当してきました。本日は、これまで5年間の経験を御社のWeb・オープン系プロジェクトでどう活かせるかお話しできれば嬉しいです。よろしくお願いいたします。',
    },
    {
      id: 3,
      start: 43.72,
      end: 52.03,
      speaker: 'interviewer',
      text: 'ありがとうございます。なぜ日本で働きたいですか。今の会社から転職する理由も教えてください。',
    },
    {
      id: 4,
      start: 52.62,
      end: 78.78,
      speaker: 'candidate',
      text: '日本の品質や時間・ルールを大切にする文化がとても好きだからです。中学のアニメと大学の日本文化コミュニティで興味を持ちました。今の会社でも5年間たくさんの経験を積みましたが、もっと大きな日本のIT環境で自分のスキルを伸ばしたいと考えました。自分と家族の将来のためにも、日本で長く働いてチームに貢献したいです。',
    },
    {
      id: 5,
      start: 79.27,
      end: 86.58,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。数あるIT企業の中で、なぜテクノプロ・IT社に応募されましたか。',
    },
    {
      id: 6,
      start: 87.07,
      end: 130.18,
      speaker: 'candidate',
      text: '一番の理由は、ボギーさんの紹介と社員インタビュー・VOICEを見て、「徹底的にエンジニア」とエンジニアをとても大切にする文化に魅力を感じたからです。さらに、約900社のクライアントがあるので、私のC#・.NETやSQL、モバイルの経験をWeb・オープン系や業務システムですぐ活かせると思いました。また、CDA制度や研修・資格サポートがあるので、日本語N2と技術を伸ばしながら長く貢献したいです。',
    },
    {
      id: 7,
      start: 130.52,
      end: 143.03,
      speaker: 'interviewer',
      text: '承知しました。社員のボギー・スティアワンさんからのご紹介ですね。どのようなご関係で、当社についてどんな話を聞きましたか。',
    },
    {
      id: 8,
      start: 143.22,
      end: 175.18,
      speaker: 'candidate',
      text: 'ボギーさんはインドネシアの知り合いのエンジニアで、日本で働くことについて相談したのをきっかけにご紹介いただきました。御社はエンジニアへのサポートがしっかりしていて、いろいろなプロジェクトで技術を伸ばせる環境だと聞きました。自分でもVOICEや社員インタビューを読んで、ここなら安心して長く成長できると思い応募しました。',
    },
    {
      id: 9,
      start: 175.47,
      end: 187.98,
      speaker: 'interviewer',
      text: 'ありがとうございます。自社開発の会社ではなく、なぜ客先常駐（派遣・請負）の当社を選びましたか。',
    },
    {
      id: 10,
      start: 188.27,
      end: 218.83,
      speaker: 'candidate',
      text: '一番の理由は、転職しなくても、いろいろな大手企業のプロジェクトや新しい技術を経験できるからです。私は新しい技術や環境を早く覚えるのが強みなので、いろいろな現場で市場価値を高めたいです。御社は営業や技術チーム、CDAのサポートがしっかりしているので、クライアント先でも安心してチャレンジできると思いました。',
    },
    {
      id: 11,
      start: 219.17,
      end: 232.93,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。履歴書に「Web・オープン系」が第一希望とありますが、なぜですか。業務系の案件は大丈夫ですか。',
    },
    {
      id: 12,
      start: 233.02,
      end: 268.98,
      speaker: 'candidate',
      text: '私の5年間の経験は、C#・.NETのWebアプリ、API、Android・Flutterのモバイル開発がメインなので、Web・オープン系が一番即戦力になれると思ったからです。もちろん、業務系も大丈夫です。インドモービルで採用・研修管理や法務管理、インセンティブ計算など業務システムを4年間作ってきました。Web・オープン系を第一希望にしつつ、経験を活かせる業務系プロジェクトも柔軟にご相談したいです。',
    },
    {
      id: 13,
      start: 269.62,
      end: 286.23,
      speaker: 'interviewer',
      text: '承知しました。勤務地は東京・大阪がご希望ですね。もしほかの地域のプロジェクトになった場合はどうですか。',
    },
    {
      id: 14,
      start: 286.32,
      end: 303.73,
      speaker: 'candidate',
      text: 'Web・オープン系のプロジェクトが多く、生活もしやすいので、東京と大阪を第一希望にしています。ただ、スキルが伸びるプロジェクトであれば、周辺の地域やリモートワークも含めて柔軟にご相談したいです。',
    },
    {
      id: 15,
      start: 304.27,
      end: 311.03,
      speaker: 'interviewer',
      text: 'ありがとうございます。あなたの長所と短所は何ですか。',
    },
    {
      id: 16,
      start: 311.22,
      end: 335.83,
      speaker: 'candidate',
      text: '長所は、新しいスキルを早く覚えてすぐ仕事で使えることです。例えば、Goを覚えてすぐマイクロサービスのAPIとDB設計を担当しました。短所は、気をつけすぎて、全部のチェックに時間がかかりすぎることです。今はAIでダブルチェックをして、ミスを防ぎながら速く仕事を終わらせています。',
    },
    {
      id: 17,
      start: 336.37,
      end: 350.03,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。チームで働いた経験はありますか。もしチームで意見が違った時はどうしますか。',
    },
    {
      id: 18,
      start: 350.37,
      end: 372.28,
      speaker: 'candidate',
      text: 'はい、いつも3人から5人のチームで働いており、ほかのチームとも設計を合わせながら早めに報連相をしています。意見が違う時は、まず相手の考えをしっかり聞いてから、感情ではなく事実や図で丁寧に説明します。最終的には、チームで決まった方針を大切にして、プロとして協力します。',
    },
    {
      id: 19,
      start: 372.72,
      end: 376.23,
      speaker: 'interviewer',
      text: '承知しました。今までの仕事の経験を教えてください。',
    },
    {
      id: 20,
      start: 376.42,
      end: 411.13,
      speaker: 'candidate',
      text: 'インドモービルで5年間、C#・.NETとSQL ServerのWebシステム、Kotlin・Java・Flutterのモバイルアプリ、そしてJenkinsの自動デプロイ（CI/CD）を作ってきました。最近は、古いモノリス（VB.NET 2008）のシステムを、Go・Next.js・SQL Serverのマイクロサービスに変えるプロジェクトを担当しています。3人のチームで、業務の整理・データベース設計・GoのバックエンドAPI開発まで担当しました。',
    },
    {
      id: 21,
      start: 411.72,
      end: 422.68,
      speaker: 'interviewer',
      text: 'ありがとうございます。志望動機にある「.NET 8（Clean Architecture）のCMS本番リリース」について詳しく教えてください。',
    },
    {
      id: 22,
      start: 422.87,
      end: 458.28,
      speaker: 'candidate',
      text: '警備スタッフのスケジュールを管理するWeb CMS（Indomobil MCA）を.NET 8（ASP.NET Core MVC）で作り、2026年10月に本番リリースしました。古いモノリスからClean Architectureの4つの層に分けて、DapperでSQL Serverとつなぎ、Microsoft GraphでOneDrive連携も作りました。DockerとJenkinsの自動デプロイにも対応し、これから機能を追加しやすいガイドラインも整えました。',
    },
    {
      id: 23,
      start: 459.02,
      end: 468.38,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。レガシーシステムのマイクロサービス移行（Go・BA兼務）では、どんな課題をどう解決しましたか。',
    },
    {
      id: 24,
      start: 468.57,
      end: 520.18,
      speaker: 'candidate',
      text: '古い.NET Framework 3.5では1つ直すとほかの機能にエラーが出ました。そこでメインのストアドプロシージャ5本を読んでフローチャートにまとめ、税金計算が3か所で重なっている問題を見つけました。3人のチームでBAとバックエンドを兼務し、新しいDB設計とGo（DDD・Hexagonal）でB2B注文の4機能のAPIを作りました。今は内部テストとバグ修正の段階で、古いデータと100%合うことを確認してからUATへ進む予定です。',
    },
    {
      id: 25,
      start: 520.67,
      end: 531.98,
      speaker: 'interviewer',
      text: '承知しました。Javaの経験が3年とありますが、Web開発（Spring Bootなど）ですか、それともAndroidですか。',
    },
    {
      id: 26,
      start: 532.67,
      end: 563.63,
      speaker: 'candidate',
      text: '正直に言いますと、実務のJavaはAndroidのPOSアプリ開発で、Spring BootなどのJava Webはまだ経験がありません。ただ、WebバックエンドはC#・.NETを4年間使っており、オブジェクト指向やMVC、API、DIの考え方はJavaととても似ています。Goも短期間で覚えてAPIを作れたので、JavaのWeb案件でも早くキャッチアップできる自信があります。',
    },
    {
      id: 27,
      start: 563.87,
      end: 574.48,
      speaker: 'interviewer',
      text: 'ありがとうございます。CI/CDの構築経験や、バグ・リリースミスを防ぐために気をつけていることは何ですか。',
    },
    {
      id: 28,
      start: 574.77,
      end: 609.93,
      speaker: 'candidate',
      text: '手作業のリリースミスを減らすため、GitHubとJenkinsでサーバー3台とGoogle Playへの自動デプロイを作りました。さらに、SQLの変更はローカルに記録して本番と比較し、GitHubのブランチを分けてメインのコードを正しい1つに保っています。リリース前にはAIでコードをチェックして見落としを防ぎつつ、完璧なコードはないのでいつも改善を続けています。',
    },
    {
      id: 29,
      start: 610.17,
      end: 617.28,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。今までで一番成功したプロジェクトは何ですか。',
    },
    {
      id: 30,
      start: 617.52,
      end: 647.38,
      speaker: 'candidate',
      text: '現場の問題を報告するチケット管理と、無料で導入しやすいFirebase（FCM）の通知システムを作ったプロジェクトです。スマホのトークンを登録して担当者へ自動で通知が届くように、API・Web管理画面・Androidアプリを一貫して作りました。その結果、担当を決めて連絡する時間が1日から1秒になり、別の担当へもすぐ引き継げるようになりました。',
    },
    {
      id: 31,
      start: 647.92,
      end: 656.33,
      speaker: 'interviewer',
      text: '承知しました。SQL Serverの経験が4年ありますね。データベース設計や重いSQLの改善はどうしていますか。',
    },
    {
      id: 32,
      start: 656.62,
      end: 686.08,
      speaker: 'candidate',
      text: '設計では、ステータスを別のマスターテーブルに分けて、後から機能を追加しやすい形にしています。SQLが遅い時は、まず実行計画で重い箇所を調べ、インデックスを追加したり、必要なカラムだけ取るように改善します。また、大切な処理はトランザクションとロックを使って、データにズレが出ないように守っています。',
    },
    {
      id: 33,
      start: 686.67,
      end: 696.58,
      speaker: 'interviewer',
      text: 'ありがとうございます。得意なスキルは何ですか。また、AWSやPython、AIなどまだ経験が少ない技術の案件はどう対応しますか。',
    },
    {
      id: 34,
      start: 696.82,
      end: 733.33,
      speaker: 'candidate',
      text: '一番の強みは、5年間のWeb・アプリ・API・DBの実用プログラミング経験と、AIをうまく使って開発やコード確認を速く進められることです。正直に言いますと、AWSやPython、AIシステムの本番開発はまだ経験がありませんが、とても興味を持っています。TOEIC840点を活かして英語の公式ドキュメントを読み、小さなコードを書いてAIで確認すれば、GoやFlutterのように早く覚えられます。',
    },
    {
      id: 35,
      start: 733.97,
      end: 740.73,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。大学時代に一番がんばったこと・誇りに思っていることは何ですか。',
    },
    {
      id: 36,
      start: 741.42,
      end: 774.18,
      speaker: 'candidate',
      text: '一番誇りに思っているのは、卒業論文のプロジェクトで、高校生の食事をゲームみたいに管理するアプリ（ゲーミフィケーション）を作ったことです。その時はまだとても新しくて、チュートリアルもほとんどなかったFlutterを使って作りました。ドキュメントを自分で調べて完成させた経験が、今の新しい技術を早く覚える力になっています。',
    },
    {
      id: 37,
      start: 774.82,
      end: 784.48,
      speaker: 'interviewer',
      text: '承知しました。仕事で大変だった経験や失敗はありますか。ストレスやプレッシャーはどう対処していますか。',
    },
    {
      id: 38,
      start: 784.92,
      end: 824.58,
      speaker: 'candidate',
      text: '入社したばかりの頃、共有が遅れて期限に間に合わなかった失敗があります。それからは早めに報連相をして、優先順位を決めて進めています。プレッシャーがある時は、まず一度静かになって冷静に問題を整理し、「改善のチャンス」と前向きに考えます。仕事中はヘッドホンで音楽を聞いて集中し、休日はガンプラなどで気分転換をしてストレスを上手にコントロールしています。',
    },
    {
      id: 39,
      start: 825.07,
      end: 838.78,
      speaker: 'interviewer',
      text: 'ありがとうございます。日本語は今N3ですね。クライアント先での会話や、N2に向けての勉強はどうしていますか。',
    },
    {
      id: 40,
      start: 839.22,
      end: 875.08,
      speaker: 'candidate',
      text: '正直に言いますと、速いビジネス会話はまだ完璧ではありません。ただ、仕事をしながら通勤やAIノートで毎日勉強し、1年でN3に合格しました。クライアント先では、大切な仕様は必ず復唱して、チャットや図で文字に残して確認するようにします。入社後の1ヶ月の日本語・マナー研修もフルに活かして、一日も早くN2合格を目指します。',
    },
    {
      id: 41,
      start: 875.77,
      end: 890.73,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。新しい常駐先に入った時、どうやって環境に慣れてお客様とコミュニケーションを取りますか。',
    },
    {
      id: 42,
      start: 891.12,
      end: 926.08,
      speaker: 'candidate',
      text: '新しい環境に入ったら、まず先輩やメンバーに積極的に質問して、現場のルールと仕事の進め方を早く覚えます。これまで採用・法務・店舗のスタッフと直接話してきたので、難しいITの言葉を使わず、図やデモで分かりやすく伝えます。また、不安なことがあれば御社の営業担当の方にも早めに相談し、いつも良い関係を作ります。',
    },
    {
      id: 43,
      start: 926.77,
      end: 936.18,
      speaker: 'interviewer',
      text: '承知しました。入社後のキャリアプランや、5年後にどんなエンジニアになりたいか教えてください。',
    },
    {
      id: 44,
      start: 936.37,
      end: 967.63,
      speaker: 'candidate',
      text: 'まず最初は、Web・オープン系や業務システムの案件でしっかり結果を出し、日本語N2に合格することが目標です。3〜5年後は、Clean Architectureやマイクロサービスの経験をさらに伸ばし、要件定義や設計もできる、チームから信頼されるエンジニアになりたいです。御社のCDA制度でキャリアを相談しながら、クラウドなどの資格も取って市場価値を高めたいです。',
    },
    {
      id: 45,
      start: 967.97,
      end: 976.38,
      speaker: 'interviewer',
      text: 'ありがとうございます。入社時期のご希望と、ご家族の日本への引っ越しについて教えていただけますか。',
    },
    {
      id: 46,
      start: 976.52,
      end: 1003.68,
      speaker: 'candidate',
      text: '今の会社の引き継ぎに1〜2ヶ月ほどかかりますが、ビザの手続きに合わせて柔軟に調整できます。ビザや渡航、社宅、1ヶ月の研修など海外からのサポートがあることにとても感謝しています。まず私が日本の生活と仕事に慣れて落ち着いてから、妻も呼んで長く住みたいと考えています。',
    },
    {
      id: 47,
      start: 1004.27,
      end: 1009.93,
      speaker: 'interviewer',
      text: 'なるほど、よく分かりました。ご希望の給与・年収はどのくらいですか。',
    },
    {
      id: 48,
      start: 1010.32,
      end: 1048.23,
      speaker: 'candidate',
      text: '5年間のC#・.NET、SQL Server、モバイル、CI/CDの開発経験を考えまして、月給28万円から32万円、ボーナス込みで年収450万円から500万円を希望しております。もちろん御社のルールに合わせて、詳しくはメールでも改めてご相談できれば嬉しいです。',
    },
    {
      id: 49,
      start: 1048.52,
      end: 1058.58,
      speaker: 'interviewer',
      text: '承知しました。休日の過ごし方や趣味、日本で行ってみたい場所はありますか。',
    },
    {
      id: 50,
      start: 1059.17,
      end: 1085.98,
      speaker: 'candidate',
      text: '趣味はガンプラを作ることです。パーツを順番に組み立てて完成させるのが、システム作りに似ていてとても楽しいです。日本に行ったら、好きなバンドのONE OK ROCKのライブを見に東京ドームへ行ってみたいです。',
    },
    {
      id: 51,
      start: 1086.47,
      end: 1099.23,
      speaker: 'interviewer',
      text: '現場では、まだ使ったことがないツールや技術を聞かれることもあります。その時はどう答えますか。',
    },
    {
      id: 52,
      start: 1099.67,
      end: 1114.88,
      speaker: 'candidate',
      text: '正直に言いますと、そのツールは仕事でまだ使った経験がありません。ただ、5年間の開発経験があるので、早く覚えて御社の役に立ちたいです。',
    },
    {
      id: 53,
      start: 1115.42,
      end: 1126.83,
      speaker: 'interviewer',
      text: '細かい手当や給与条件について、その場で決めきれない場合はどうお伝えいただけますか。',
    },
    {
      id: 54,
      start: 1127.47,
      end: 1142.78,
      speaker: 'candidate',
      text: '私の希望レンジは月給28万〜32万円前後です。詳しい条件や手当につきましては、メールでも改めてご相談できれば嬉しいです。',
    },
    {
      id: 55,
      start: 1143.02,
      end: 1149.13,
      speaker: 'interviewer',
      text: 'ありがとうございます。最後に、何か質問はありますか。',
    },
    {
      id: 56,
      start: 1163.67,
      end: 1207.43,
      speaker: 'candidate',
      text: '私のようなC#・.NETやSQLの経験と日本語N3のエンジニアは、最初はどのようなWeb・オープン系案件に入ることが多いですか。御社の先輩と同じ現場に入ることもありますか。案件を選ぶ時やクライアント面談の前に、営業担当の方やCDAとはどのように進めていきますか。入社後の1ヶ月の日本語研修や現場で、外国人エンジニアが早く活躍するために大切なポイントは何でしょうか。',
    },
    {
      id: 57,
      start: 1207.87,
      end: 1214.23,
      speaker: 'interviewer',
      text: 'ありがとうございます。もし他にも確認しておきたいご質問があれば、ぜひどうぞ。',
    },
    {
      id: 58,
      start: 1215.12,
      end: 1244.28,
      speaker: 'candidate',
      text: '配属後、営業担当の方やメンターとのフォロー面談はどのくらいの頻度で行われますか。TOEIC840点を持っていますが、英語やグローバル環境を活かせるプロジェクトもありますでしょうか。資格取得支援の制度をぜひ活かしたいのですが、Web・オープン系エンジニアにおすすめの資格はありますか。',
    },
    {
      id: 59,
      start: 1254.77,
      end: 1271.68,
      speaker: 'interviewer',
      text: 'ありがとうございます。こちらからの質問は以上になります。今後の選考結果につきましては、採用担当の日名子よりメールにてご連絡いたします。本日は本当にありがとうございました。',
    },
    {
      id: 60,
      start: 1272.37,
      end: 1287.75,
      speaker: 'candidate',
      text: '本日は貴重なお時間をいただき、本当にありがとうございました。御社のこともよく分かり、ぜひ一緒に働きたいという気持ちが強くなりました。今後ともよろしくお願いいたします。失礼いたします。',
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
