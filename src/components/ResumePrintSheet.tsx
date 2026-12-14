import { getDynamicResumeDates, RIREKISHO_DATA } from '../data/portfolioData';

export type ResumePrintMode = 'rirekisho' | 'shokumukeirekisho' | 'both';

interface ResumePrintSheetProps {
  mode: ResumePrintMode;
  asOfDate?: Date;
}

interface ShokumuPrintTableRow {
  period: string;
  duties: string;
  env: string;
  teamRole: string;
}

interface ShokumuPrintSubBlock {
  heading?: string;
  intro?: string;
  background?: string;
  sections?: Array<{
    subHeading: string;
    bullets: string[];
  }>;
  bullets?: string[];
  outcome?: string;
  outcomeBullets?: string[];
}

interface ShokumuPrintProject {
  title: string;
  intro?: string;
  rows: ShokumuPrintTableRow[];
  subBlocks: ShokumuPrintSubBlock[];
}

const RIREKISHO_MOTIVATION_PARAGRAPHS = [
  'これまで4年半、フルスタックエンジニアとして、Web・業務系システムおよびモバイルアプリケーションの開発に携わってまいりました。特に、エンタープライズ向けシステムの開発において、C#/.NETを用いたWebアプリケーション開発、SQL Serverを利用したデータベース設計・開発、REST APIによるシステム連携など、幅広い経験を積んできました。',
  'また、既存システムの保守・改修だけでなく、新規システムの開発や技術的な改善にも携わり、関係者と連携しながら、要件整理から設計・開発・テスト・導入後の保守や改善まで一貫して取り組んできました。特に、業務上の課題や利用者のニーズを理解し、システムの品質や保守性、使いやすさを意識した開発を大切にしています。',
  '貴社のWeb・業務系システム開発において、これまで培ってきた業務アプリケーションの開発経験やデータベース・APIに関する知識を活かし、設計・開発・テスト・運用保守など、幅広い工程で貢献したいと考えております。また、これまでの経験に加えて、新しい技術や開発環境についても積極的に学び、チームメンバーやお客様と連携しながら、業務課題を解決できるエンジニアを目指しています。',
  'さらに、フルタイムで働きながら独学でJLPT N3とTOEIC 840点を取得した経験から、目標に向けて継続的に学習し、新しい環境にも柔軟に適応できることが私の強みです。今後も技術力と業務理解力を高めながら、長期的に貴社のプロジェクトに貢献していきたいと考え、志望いたしました。',
];

const RIREKISHO_PREFERENCE_PARAGRAPHS = [
  '長期的に日本でキャリアを築き、これまでのWeb・業務系システム開発の経験やスキルを活かしながら、貴社のプロジェクトに継続的に貢献したいと考えております。',
  '勤務地につきましては、東京・大阪・福岡を希望しております。配属先やプロジェクトの内容も踏まえ、ご相談させていただけますと幸いです。',
  'また、入社後は可能であれば配偶者である妻とともに日本へ転居し、同居することを希望しております。そのため、配偶者との同居が可能な社宅・住宅制度の有無や、家族の在留資格に関する手続きについて、可能な範囲でご相談させていただけますと幸いです。',
  '給与・待遇につきましては、これまでの実務経験5年間、技術スキルおよび担当可能な業務範囲を踏まえ、ご相談させていただければと考えております。その他の条件につきましては、貴社規定に従います。',
];

const SHOKUMU_SUMMARY_VERBATIM =
  'エンタープライズ向けシステムのフルスタックエンジニアとして約4年半（2022年2月～）、Android／Flutterアプリ、.NETによるWeb、SQL Server、Firebase通知基盤、CI/CDまでを開発。2026年は、.NET 8によるCMS（Indomobil MCA）を開発して10月に本番リリースしたほか、レガシーDMSのマイクロサービス移行プロジェクトにBA兼バックエンド開発者として参加し、業務分析・DB設計・Go API開発を担当。業務要件の整理から実装まで一貫して対応できる点が強み。';

const SHOKUMU_PRINT_PROJECTS: ShokumuPrintProject[] = [
  {
    title: 'POSv2（Android POSシステム）— 2022年～2023年',
    rows: [
      {
        period: '2022年',
        duties:
          'POSv2におけるVoucher Redemption機能を担当。非同期処理によるバウチャー利用、取引履歴画面、検証ロジックを実装。',
        env: 'Android Java / SQLite / C# / .NET / SQL Server',
        teamRole: '5名（Mgr1、BA1、Dev3）/ 開発主担当',
      },
      {
        period: '2023年',
        duties:
          'Firebase Cloud Messagingを用いた通知基盤を構築。大量・個別通知API、管理Web、Node.jsスケジューラー、Android連携を実装。',
        env: 'Android Java / C# / .NET / JavaScript / SQL Server / Firebase / Node.js / PM2',
        teamRole: '5名（Mgr1、BA1、Dev3）/ 開発主担当',
      },
    ],
    subBlocks: [
      {
        heading: '◆ Voucher Redemption機能（2022年）',
        intro:
          '小売店舗向けAndroid POSアプリ（燃料・スペアパーツ販売管理）にて、キャンペーン施策を支えるバウチャー機能を開発。',
        bullets: [
          '非同期処理によるバウチャー利用機能の設計・開発',
          '取引履歴画面の実装',
          'バリデーションロジック構築',
          'Androidフロント～API連携まで一貫担当',
        ],
        outcome: '【成果】 キャンペーン施策を技術面から支援し、特にMogas販売売上向上に貢献',
      },
      {
        heading: '◆ Notification System構築（2023年）',
        intro: '店舗オペレーターへの情報伝達即時化を目的とした通知基盤をゼロから構築。',
        bullets: [
          'Firebase Cloud Messagingを活用した大量／個別通知API設計・実装',
          '通知コンテンツ管理Web画面開発',
          'Node.js + PM2によるスケジューラー構築',
          'Android側通知連携実装',
        ],
        outcome: '【成果】 店舗オペレーターへの情報伝達を即時化し、業務効率および運用統制を大幅改善',
      },
    ],
  },
  {
    title: 'Mobil Indostation Retail App — 2022年',
    rows: [
      {
        period: '2022年',
        duties:
          'オペレーター向けTicketing Systemを開発。Android・Web画面、API、通知機能を一貫して実装。',
        env: 'Android Kotlin / C# / .NET / JavaScript / SQL Server / Firebase',
        teamRole: '5名（Mgr1、BA1、Dev3）/ 開発主担当',
      },
    ],
    subBlocks: [
      {
        intro: '現場オペレーター向け業務支援アプリにて、問題報告・管理機能を担当。',
        bullets: [
          'チケット管理API設計・実装',
          'Android側チケット作成・進行管理画面開発',
          'Web側管理画面開発',
          'FCM連携通知構築',
        ],
        outcome: '【成果】 問題報告の一元化を実現し、現場対応の迅速化・可視化に貢献',
      },
    ],
  },
  {
    title: 'Indostation Retail Web（業務管理Webシステム）— 2024年～2025年',
    intro: '企業全体のデータ管理・取引管理・レポーティングを担う基幹Webシステムの開発。',
    rows: [
      {
        period: '2024年',
        duties:
          '採用・研修管理機能を開発。候補者管理、クラス管理、評価ダッシュボード、レポーティング機能およびDB設計を担当。',
        env: 'C# / .NET Framework / SQL Server / JavaScript / HTML / CSS',
        teamRole: '5名（Mgr1、BA1、Dev3）/ 開発主担当',
      },
      {
        period: '2024年',
        duties:
          '法務文書管理システムを開発。Roleベースアクセス制御、NAS連携、更新リマインド機能を実装。',
        env: 'C# / .NET Framework / SQL Server / NAS / JavaScript',
        teamRole: '5名（Mgr1、BA1、Dev3）/ 開発主担当',
      },
      {
        period: '2025年',
        duties:
          'インセンティブ一括計算機能を開発。出勤データ連携、計算ロジック、レポーティング機能およびDB設計を担当。',
        env: 'C# / .NET Framework / SQL Server / JavaScript',
        teamRole: '5名（Mgr1、BA1、Dev3）/ 開発主担当',
      },
    ],
    subBlocks: [
      {
        heading: '◆ Recruitment & Training Operator（2024年）',
        intro: '人事部門の採用・研修管理業務をデジタル化。',
        bullets: [
          '採用管理画面一式の設計・開発',
          'クラス構成管理・候補者登録・Vacancy管理',
          'トレーニング日程管理',
          '評価ダッシュボード構築',
          'Reporting設計',
          'DBクエリ設計および最適化',
        ],
        outcome: '【成果】 採用・研修管理の一元化を実現し、データ集約による意思決定支援',
      },
      {
        heading: '◆ Legal Document Management System（2024年）',
        intro: '法務部門の文書管理業務を標準化・セキュア化。',
        bullets: [
          '法務文書管理ダッシュボード開発',
          'Roleベースアクセス制御実装',
          'NAS（オンプレミス）連携構築',
          '更新リマインド機能（メール通知）実装',
        ],
        outcome:
          '【成果】 文書管理の標準化・セキュリティ向上を実現し、更新漏れ防止によるコンプライアンス強化',
      },
      {
        heading: '◆ Operator Incentive System（2025年）',
        intro: '大規模インセンティブ計算業務の自動化。',
        bullets: [
          'インセンティブ設定管理画面開発',
          '出勤データ管理機能実装',
          '変数条件に基づく大量一括計算ロジック設計・実装',
          'レポーティング機能構築',
          'DBクエリ設計・最適化',
        ],
        outcome: '【成果】 インセンティブ計算時間を大幅短縮し、公平性・透明性の向上に貢献',
      },
    ],
  },
  {
    title: 'DMS Mobile App — 2025年',
    intro: 'Diesel・Lubricant営業向けモバイルアプリ（B2B/B2C）にて、営業活動支援機能を開発。',
    rows: [
      {
        period: '2025年',
        duties:
          '営業向けLeads Management機能をFlutterで開発。MoM記録、Offering Letter生成、API実装。',
        env: 'Flutter (Dart) / C# / SQL Server',
        teamRole: '5名（Mgr1、BA1、Dev3）/ 開発主担当',
      },
    ],
    subBlocks: [
      {
        bullets: [
          'モバイル画面設計・実装（Flutter）',
          'API設計・実装',
          'MoM（顧客訪問記録）機能構築',
          'Offering Letter生成機能実装',
          'DBクエリ設計',
        ],
        outcome: '【成果】 営業活動の可視化を実現し、新規顧客獲得効率向上に貢献',
      },
    ],
  },
  {
    title: 'Indostation CI/CD Pipeline Integration — 2026年',
    intro: '企業全体の開発プロセスの自動化と継続的デリバリーを実現するための基盤構築。',
    rows: [
      {
        period: '2026年',
        duties:
          'GitHub EnterpriseとJenkinsを連携したCI/CD環境の構築。Webシステムのオンプレミスサーバー（3台）への自動デプロイ、およびAndroidアプリのGoogle Playへの自動リリースを実装。',
        env: 'Jenkins / GitHub Enterprise / Windows Server / Google Play Console',
        teamRole: '5名（Mgr1、BA1、Dev3）/ 開発主担当',
      },
    ],
    subBlocks: [
      {
        heading: '◆ CI/CD Pipeline Integration（2026年3月）',
        intro:
          'リリース作業におけるヒューマンエラー削減とデプロイメントの迅速化を目的とした自動化パイプラインの構築。',
        bullets: [
          'GitHub EnterpriseとJenkinsの連携によるCI/CDパイプライン設計・構築',
          'Webシステム（Retail Web）のオンプレミスサーバー（3台）への自動デプロイ処理の実装',
          'モバイルアプリ（Retail App）のGoogle Play Storeへの自動ビルド・リリース化',
        ],
        outcome:
          '【成果】リリース作業の完全自動化によりデプロイにかかる工数を削減し、開発チームの継続的デリバリー（CD）環境を確立',
      },
    ],
  },
  {
    title: 'Indomobil MCA（警備巡回スケジュール管理 CMS）— 2026年',
    intro:
      '警備巡回スケジュール管理システムMCAの管理用CMS（Web）を、フルスタックで開発。レガシーのモノリス構成から、Clean Architecture構成へ移行したソリューションのCMS部分を担当し、2026年10月21日に本番リリース。',
    rows: [
      {
        period: '2026年',
        duties:
          'CMS（ASP.NET Core MVC）をフルスタックで設計・開発。マスタ管理画面、OneDriveファイル保管連携を実装。2026年10月21日に本番リリース。',
        env: 'C# / .NET 8（ASP.NET Core MVC）/ SQL Server（T-SQL）/ Dapper / Microsoft Graph（OneDrive）/ Docker / Jenkins',
        teamRole: '5名（Mgr1、BA1、Dev3）/ 開発主担当',
      },
    ],
    subBlocks: [
      {
        heading: '◆ MCA CMS 開発（2026年）',
        bullets: [
          '.NET 8 / ASP.NET Core MVCによるCMSの設計・開発（Razor View、ViewModel、DI構成）',
          'Clean Architecture（Domain / Application / Infrastructure / Presentation）に沿った層分離。コントローラーはユースケース経由でのみ処理を呼び出す構成',
          'マスタ管理画面の実装（従業員、シフト、休日、サイト／ゾーン／チェックポイント）。Metronic 7 / Bootstrap 4、DataTables、Select2、jQuery AJAXを使用',
          'Dapper / Microsoft.Data.SqlClientによるデータアクセス（リポジトリ）の実装',
          'Microsoft Graph SDK / Azure.IdentityによるOneDriveファイル保管連携',
          'Docker（CMS／APIの2コンテナ構成）とJenkins（タグ起動の本番デプロイ）に対応した構成での開発',
        ],
        outcome:
          '【成果】2026年10月21日に本番リリース。層分離（Clean Architecture）構成へ移行し、今後の機能追加・移行に向けた開発ガイドラインを整備',
      },
    ],
  },
  {
    title: 'DMS マイクロサービス移行 — B2B Customer PO モジュール — 2026年7月～現在',
    intro:
      'DMS（Dealer Management System）の販売・受注業務を、モノリシック構成からマイクロサービス構成へ移行するプロジェクト。対象のB2B Customer PO（顧客発注）モジュールについて、業務・データ分析からDB設計、バックエンドAPI開発までを担当。',
    rows: [
      {
        period: '2026年7月～現在',
        duties:
          'レガシーDMSのB2B受注フロー（Customer PO → Sales Order → Item PO）をマイクロサービスへ移行。ストアドプロシージャ分析、DB設計・データフロー設計、Go製バックエンドAPI開発を担当。',
        env: 'Go / GORM / SQL Server（T-SQL・ストアドプロシージャ）/ Hexagonal Architecture / DDD',
        teamRole: '3名（AM1、BA1、Dev1）/ BA・テクニカルアナリスト・バックエンド開発を兼任',
      },
    ],
    subBlocks: [
      {
        heading: '◆ B2B Customer PO マイクロサービス化（2026年7月～現在）',
        background:
          '【背景】.NET Framework 3.5で構築されたモノリシック構成のため、1つの業務処理の負荷や変更が他の業務へ波及する課題があった。',
        sections: [
          {
            subHeading: '▼ 業務分析（BA）',
            bullets: [
              'レガシーのB2B受注フローを、ストアドプロシージャ（中心5本＋関連処理）から読み解き、フローチャートで可視化',
              '同一の税計算ロジックが3つのストアドプロシージャに重複している点など、変更時の影響範囲が広い箇所を特定',
              '新システム向けにDB設計・データフローを設計（ステータスをテーブル別マスタに分離、配送明細テーブルを軸にCustomer PO・Sales Order・Item POを関連付け）',
              '旧仕様と新仕様の差分確認、他開発チームとの仕様調整',
            ],
          },
          {
            subHeading: '▼ テクニカルアナリスト／バックエンド開発',
            bullets: [
              'Go（Hexagonal Architecture・DDD）によるAPIエンドポイントの設計・実装（Customer PO Master、Sales Order、Item PO、Order Monitoring）',
              'GORMによるエンティティ定義・マイグレーションの整備',
              'ERD、API仕様、アーキテクチャ資料の作成',
              '内部テストでレガシーデータと新DB設計の整合を確認し、不具合を修正',
            ],
          },
        ],
        outcomeBullets: [
          '分析からDB設計、API実装までを、3名の少人数チームで一貫して推進',
          '4機能を開発し、現在は内部テスト・不具合修正フェーズ（UATは全修正完了後に実施予定）',
          '業務ルールを機能単位で分離し、変更や障害の影響範囲を限定しやすい構成とした（効果測定はUAT後）',
        ],
      },
    ],
  },
];

const SHOKUMU_ACHIEVEMENTS = [
  'レガシーDMSのB2B受注フローを分析し、マイクロサービス構成のDB・データフロー設計とGo APIを実装（BA兼バックエンド開発）',
  'Firebase Cloud Messagingによる通知基盤を新規構築し、情報伝達の即時化を実現',
  'インセンティブ一括計算処理の実装により手作業を削減し、業務効率を改善',
  '採用・研修管理の一元化システムを構築し、データ管理の可視化に貢献',
  'モバイル／Web／APIを横断したフルスタック開発を主担当として推進',
];

const SHOKUMU_LANGUAGES_TABLE = [
  { name: 'C#', work: '4年', other: '' },
  { name: 'Java', work: '3年', other: '' },
  { name: 'Kotlin', work: '2年', other: '' },
  { name: 'Flutter', work: '2年', other: '' },
  { name: 'Javascript', work: '4年', other: '' },
  { name: 'SQL', work: '4年', other: '' },
  { name: 'Go', work: '1年未満', other: '' },
];

const SHOKUMU_QUALIFICATIONS = [
  { date: '2025年8月', label: 'JLPT N4' },
  { date: '2026年1月', label: 'JLPT N3' },
  { date: '2026年4月', label: '英語力：TOEICスコア840点' },
];

const SHOKUMU_SPECIAL_NOTES = [
  '業務要件理解から設計・実装まで一貫対応可能',
  '非同期処理および大量データ処理設計の経験',
  'モバイル／Web／バックエンドの横断開発に強み',
  'レガシー（ストアドプロシージャ）分析と、Hexagonal Architecture／DDDによるマイクロサービス設計の経験',
  'BA（業務分析）とバックエンド開発の兼任経験',
  'Clean Architectureによる層分離設計と、.NET 8 Webアプリの本番リリース経験',
];

function stripLeadingZero(month: string): string {
  return String(Number(month));
}

/**
 * Official minimalist monochrome A4 Japanese Rirekisho (履歴書) and Shokumukeirekisho (職務経歴書)
 * print document in MS Mincho (11pt / 10.5pt). Hidden on screen (.print-only) and exported to PDF via window.print().
 */
export function ResumePrintSheet({ mode, asOfDate }: ResumePrintSheetProps) {
  const showRirekisho = mode === 'rirekisho' || mode === 'both';
  const showShokumu = mode === 'shokumukeirekisho' || mode === 'both';
  const { rirekishoHeaderJp, shokumuHeaderJp } = getDynamicResumeDates(asOfDate);

  return (
    <div id="rmdhn-print-root" className="print-only" aria-hidden="true">
      {/* ================================================================= */}
      {/* DOCUMENT 1: JIS 履歴書 (RIREKISHO) — PAGE 1                       */}
      {/* ================================================================= */}
      {showRirekisho && (
        <>
          <section className="jis-page jis-page-single">
            {/* Top Header & Identity Grid + Official Portrait Photo */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8pt', marginBottom: 0 }}>
              {/* Left 77%: Title/Date + Furigana/Name/DOB/Gender */}
              <div style={{ width: '78%' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: '2pt',
                  }}
                >
                  <h1
                    style={{
                      fontSize: '18pt',
                      fontWeight: 400,
                      letterSpacing: '0.18em',
                      margin: 0,
                      lineHeight: 1.15,
                    }}
                  >
                    履歴書
                  </h1>
                  <span style={{ fontSize: '10.5pt' }}>{rirekishoHeaderJp}</span>
                </div>

                <table className="jis-rireki-table" style={{ borderBottom: 'none' }}>
                  <tbody>
                    <tr>
                      <td
                        colSpan={3}
                        className="jis-dotted-bottom"
                        style={{ padding: '2.5pt 6pt', fontSize: '10.5pt' }}
                      >
                        <span style={{ display: 'inline-block', width: '58pt' }}>フリガナ</span>
                        <span>{RIREKISHO_DATA.furigana}</span>
                      </td>
                    </tr>
                    <tr>
                      <td
                        colSpan={3}
                        className="jis-no-top"
                        style={{ padding: '5pt 6pt 14pt 6pt', verticalAlign: 'top' }}
                      >
                        <span style={{ display: 'inline-block', width: '58pt', fontSize: '10.5pt' }}>
                          氏　　名
                        </span>
                        <span style={{ fontSize: '14pt', fontWeight: 400, letterSpacing: '0.03em' }}>
                          {RIREKISHO_DATA.fullName}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td style={{ width: '16.5%', textAlign: 'center', fontSize: '10.5pt' }}>
                        生年月日
                      </td>
                      <td style={{ width: '63.5%', paddingLeft: '6pt', fontSize: '10.5pt' }}>
                        1998年 12月 21日生　（満 28歳）
                      </td>
                      <td
                        style={{
                          width: '20%',
                          padding: '2.5pt 4pt',
                          verticalAlign: 'top',
                          fontSize: '10.5pt',
                        }}
                      >
                        <div style={{ fontSize: '10pt', marginBottom: '2pt' }}>性別</div>
                        <div style={{ textAlign: 'center' }}>
                          <span className="jis-circle-mark">男</span>
                          <span style={{ margin: '0 4pt' }}>・</span>
                          <span>女</span>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Right 22%: Official Real Portrait Photo */}
              <div
                style={{
                  width: '22%',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'flex-end',
                  paddingBottom: '3pt',
                }}
              >
                <div
                  style={{
                    width: '34mm',
                    height: '44mm',
                    overflow: 'hidden',
                    backgroundColor: '#ffffff',
                  }}
                >
                  <img
                    src={RIREKISHO_DATA.photoUrl}
                    alt="リオ・ラマダン 証明写真"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center top',
                      display: 'block',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Full-Width Address, Phone & Email Box (Connected directly below Identity Grid) */}
            <table className="jis-rireki-table" style={{ marginBottom: '10pt' }}>
              <tbody>
                <tr>
                  <td
                    className="jis-dotted-bottom"
                    style={{ width: '78%', padding: '3pt 6pt', verticalAlign: 'top', fontSize: '10.5pt' }}
                  >
                    <div>フリガナ</div>
                    <div style={{ lineHeight: 1.38 }}>{RIREKISHO_DATA.addressFurigana}</div>
                  </td>
                  <td
                    className="jis-dotted-bottom"
                    style={{ width: '22%', padding: '3pt 6pt', verticalAlign: 'top', fontSize: '10.5pt' }}
                  >
                    <div>電話</div>
                    <div>（ +62 ）</div>
                    <div>822-6089-7037</div>
                  </td>
                </tr>
                <tr>
                  <td
                    className="jis-no-top"
                    style={{
                      padding: '4pt 6pt 10pt 6pt',
                      verticalAlign: 'top',
                      fontSize: '10.5pt',
                      lineHeight: 1.38,
                    }}
                  >
                    {RIREKISHO_DATA.address}
                  </td>
                  <td
                    className="jis-no-top"
                    style={{
                      padding: '4pt 6pt',
                      verticalAlign: 'top',
                      fontSize: '10pt',
                      lineHeight: 1.35,
                      wordBreak: 'break-all',
                    }}
                  >
                    <div>メールアドレス</div>
                    <div>{RIREKISHO_DATA.email}</div>
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Education & Career Table (学歴・職歴) */}
            <table className="jis-rireki-table" style={{ marginBottom: '10pt' }}>
              <thead>
                <tr>
                  <th style={{ width: '9%' }}>年</th>
                  <th style={{ width: '6.5%' }}>月</th>
                  <th>学歴・職歴</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td />
                  <td />
                  <td style={{ textAlign: 'center' }}>学歴</td>
                </tr>
                {RIREKISHO_DATA.education.map((row) => (
                  <tr key={`${row.year}-${row.month}-${row.jp}`}>
                    <td style={{ textAlign: 'center' }}>{row.year}</td>
                    <td style={{ textAlign: 'center' }}>{stripLeadingZero(row.month)}</td>
                    <td style={{ paddingLeft: '6pt' }}>{row.jp}</td>
                  </tr>
                ))}
                <tr>
                  <td />
                  <td />
                  <td style={{ textAlign: 'center' }}>職歴</td>
                </tr>
                {RIREKISHO_DATA.career.map((row) => (
                  <tr key={`${row.year}-${row.month}-${row.jp}`}>
                    <td style={{ textAlign: 'center' }}>{row.year}</td>
                    <td style={{ textAlign: 'center' }}>{stripLeadingZero(row.month)}</td>
                    <td style={{ paddingLeft: '6pt' }}>{row.jp}</td>
                  </tr>
                ))}
                <tr>
                  <td />
                  <td />
                  <td style={{ textAlign: 'right', paddingRight: '10pt' }}>以上</td>
                </tr>
                <tr>
                  <td style={{ height: '14pt' }} />
                  <td />
                  <td />
                </tr>
              </tbody>
            </table>

            {/* Licenses & Qualifications Table (免許・資格) */}
            <table className="jis-rireki-table" style={{ marginBottom: '10pt' }}>
              <thead>
                <tr>
                  <th style={{ width: '9%' }}>年</th>
                  <th style={{ width: '6.5%' }}>月</th>
                  <th>免許・資格</th>
                </tr>
              </thead>
              <tbody>
                {RIREKISHO_DATA.licenses.map((lic) => (
                  <tr key={`${lic.year}-${lic.month}-${lic.jp}`}>
                    <td style={{ textAlign: 'center' }}>{lic.year}</td>
                    <td style={{ textAlign: 'center' }}>{stripLeadingZero(lic.month)}</td>
                    <td style={{ paddingLeft: '6pt' }}>{lic.jp}</td>
                  </tr>
                ))}
                <tr>
                  <td style={{ height: '14pt' }} />
                  <td />
                  <td />
                </tr>
              </tbody>
            </table>

            {/* Bottom Personal Details Strip (通勤時間 / 扶養家族数 / 配偶者 / 血液型・身長・体重) */}
            <table className="jis-rireki-table">
              <tbody>
                <tr>
                  <td
                    rowSpan={2}
                    style={{ width: '36%', verticalAlign: 'top', padding: '4pt 6pt', fontSize: '10.5pt' }}
                  >
                    <div style={{ paddingBottom: '4pt' }}>通勤時間　約　　時間　　分</div>
                    <div
                      style={{
                        borderTop: '0.75pt dashed #000000',
                        borderBottom: '0.75pt dashed #000000',
                        padding: '3pt 0',
                        fontSize: '9.5pt',
                      }}
                    >
                      最寄り駅　　　　　線　　　　　駅
                    </div>
                  </td>
                  <td style={{ width: '27%', verticalAlign: 'top', padding: '4pt 6pt' }}>
                    <div>扶養家族数</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>（配偶者を除く）</span>
                      <span>{RIREKISHO_DATA.personal.dependentsJp}</span>
                    </div>
                  </td>
                  <td style={{ width: '16%', verticalAlign: 'top', padding: '4pt 6pt' }}>
                    <div>配偶者</div>
                    <div style={{ textAlign: 'center', marginTop: '2pt' }}>
                      <span className="jis-circle-mark">有</span>
                      <span style={{ margin: '0 3pt' }}>・</span>
                      <span>無</span>
                    </div>
                  </td>
                  <td style={{ width: '21%', verticalAlign: 'top', padding: '4pt 6pt' }}>
                    <div>配偶者の扶養義務</div>
                    <div style={{ textAlign: 'center', marginTop: '2pt' }}>
                      <span className="jis-circle-mark">有</span>
                      <span style={{ margin: '0 4pt' }}>・</span>
                      <span>無</span>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style={{ verticalAlign: 'top', padding: '4pt 6pt' }}>
                    <div>血液型</div>
                    <div>A型</div>
                  </td>
                  <td style={{ verticalAlign: 'top', padding: '4pt 6pt' }}>
                    <div>身長</div>
                    <div>175 cm</div>
                  </td>
                  <td style={{ verticalAlign: 'top', padding: '4pt 6pt' }}>
                    <div>体重</div>
                    <div>76 kg</div>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* ================================================================= */}
          {/* DOCUMENT 1: JIS 履歴書 (RIREKISHO) — PAGE 2                       */}
          {/* ================================================================= */}
          <section className="jis-page jis-page-single jis-page-break">
            {/* 志望動機 Box */}
            <div
              style={{
                border: '0.85pt solid #000000',
                padding: '7pt 9pt 12pt 9pt',
                marginBottom: '12pt',
                fontSize: '10.5pt',
                lineHeight: 1.56,
              }}
            >
              <div style={{ fontSize: '11pt', marginBottom: '10pt' }}>志望動機</div>
              {RIREKISHO_MOTIVATION_PARAGRAPHS.map((para, idx) => (
                <p
                  key={idx}
                  style={{
                    margin: idx < RIREKISHO_MOTIVATION_PARAGRAPHS.length - 1 ? '0 0 11pt 0' : 0,
                  }}
                >
                  {para}
                </p>
              ))}
            </div>

            {/* 本人希望記入欄 Box */}
            <div
              style={{
                border: '0.85pt solid #000000',
                padding: '7pt 9pt 12pt 9pt',
                fontSize: '10.5pt',
                lineHeight: 1.56,
              }}
            >
              <div style={{ fontSize: '11pt', marginBottom: '10pt' }}>本人希望記入欄</div>
              {RIREKISHO_PREFERENCE_PARAGRAPHS.map((para, idx) => (
                <p
                  key={idx}
                  style={{
                    margin: idx < RIREKISHO_PREFERENCE_PARAGRAPHS.length - 1 ? '0 0 11pt 0' : 0,
                  }}
                >
                  {para}
                </p>
              ))}
            </div>
          </section>
        </>
      )}

      {/* ================================================================= */}
      {/* DOCUMENT 2: 職務経歴書 (SHOKUMUKEIREKISHO)                         */}
      {/* ================================================================= */}
      {showShokumu && (
        <section className={`jis-page ${showRirekisho ? 'jis-page-break' : ''}`}>
          <table className="jis-shokumu-frame">
            <thead>
              <tr>
                <td>
                  <div className="jis-shokumu-running-header">
                    <div>{shokumuHeaderJp}</div>
                    <div>氏名：{RIREKISHO_DATA.furigana}</div>
                  </div>
                </td>
              </tr>
            </thead>
            <tfoot>
              <tr>
                <td />
              </tr>
            </tfoot>
            <tbody>
              <tr>
                <td>
          {/* Centered Title */}
          <h1
            style={{
              textAlign: 'center',
              fontSize: '12pt',
              fontWeight: 700,
              margin: '0 0 8pt 0',
              letterSpacing: '0.08em',
            }}
          >
            職務経歴書
          </h1>

          {/* ■ 職務要約 */}
          <h2 className="jis-shokumu-heading" style={{ marginTop: 0 }}>
            ■ 職務要約
          </h2>
          <p style={{ margin: '0 0 10pt 0', fontSize: '10.5pt', lineHeight: 1.48 }}>
            {SHOKUMU_SUMMARY_VERBATIM}
          </p>

          {/* ■ 職務経歴 */}
          <h2 className="jis-shokumu-heading">■ 職務経歴</h2>
          <div style={{ fontSize: '10.5pt', lineHeight: 1.45, marginBottom: '8pt' }}>
            <div>
              2022年2月 ～ 現在　<strong style={{ fontWeight: 700 }}>PT. Indomobil Sukses Internasional</strong>
            </div>
            <div style={{ paddingLeft: '14pt' }}>
              <div style={{ display: 'flex' }}>
                <span style={{ width: '50%' }}>従業員数　：　79名</span>
                <span style={{ width: '50%' }}>資本金　： -</span>
              </div>
              <div style={{ display: 'flex' }}>
                <span style={{ width: '50%' }}>雇用形態　： 正社員</span>
                <span style={{ width: '50%' }}>年収　　： -</span>
              </div>
              <div>チーム規模 ： プロジェクトごとに記載（3～5名）</div>
            </div>
            <div>
              役割：開発主担当（2026年のDMSマイクロサービス移行ではBA・テクニカルアナリスト・バックエンド開発を兼任）
            </div>
          </div>

          {/* Project Entries */}
          {SHOKUMU_PRINT_PROJECTS.map((proj, pIdx) => (
            <div key={proj.title}>
              <div style={{ fontSize: '11pt', fontWeight: 700, marginBottom: '2pt' }}>
                {proj.title}
              </div>
              {proj.intro && (
                <p style={{ margin: '0 0 3pt 0', fontSize: '10.5pt', lineHeight: 1.42 }}>
                  {proj.intro}
                </p>
              )}

              <table className="jis-shokumu-table">
                <thead>
                  <tr>
                    <th style={{ width: '15%' }}>期間</th>
                    <th style={{ width: '39%' }}>担当業務</th>
                    <th style={{ width: '28%' }}>開発環境</th>
                    <th style={{ width: '18%' }}>メンバー/役割</th>
                  </tr>
                </thead>
                <tbody>
                  {proj.rows.map((r, rIdx) => (
                    <tr key={rIdx} className="jis-avoid-break">
                      <td>{r.period}</td>
                      <td>{r.duties}</td>
                      <td>{r.env}</td>
                      <td>{r.teamRole}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {proj.subBlocks.map((sub, sIdx) => (
                <div
                  key={sIdx}
                  className="jis-avoid-break"
                  style={{ fontSize: '10.5pt', lineHeight: 1.44, marginBottom: '6pt' }}
                >
                  {sub.heading && <div style={{ marginTop: '4pt' }}>{sub.heading}</div>}
                  {sub.intro && <div style={{ marginBottom: '2pt' }}>{sub.intro}</div>}
                  {sub.background && <div style={{ margin: '3pt 0' }}>{sub.background}</div>}

                  {sub.sections?.map((sec) => (
                    <div key={sec.subHeading} style={{ marginTop: '3pt' }}>
                      <div style={{ fontWeight: 700 }}>{sec.subHeading}</div>
                      <ul className="jis-shokumu-list">
                        {sec.bullets.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}

                  {sub.bullets && (
                    <ul className="jis-shokumu-list">
                      {sub.bullets.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}

                  {sub.outcome && <div style={{ marginTop: '2pt' }}>{sub.outcome}</div>}

                  {sub.outcomeBullets && (
                    <div style={{ marginTop: '3pt' }}>
                      <div>【成果】</div>
                      <ul className="jis-shokumu-list">
                        {sub.outcomeBullets.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}

              {pIdx < SHOKUMU_PRINT_PROJECTS.length - 1 && <hr className="jis-shokumu-hr" />}
            </div>
          ))}

          {/* ■ 業務での実績 */}
          <div className="jis-avoid-break">
            <h2 className="jis-shokumu-heading">■ 業務での実績</h2>
            <ul className="jis-shokumu-list">
              {SHOKUMU_ACHIEVEMENTS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          {/* ■ 言語経験 */}
          <div className="jis-avoid-break">
            <h2 className="jis-shokumu-heading">■ 言語経験</h2>
            <table className="jis-shokumu-table" style={{ width: '82%' }}>
              <thead>
                <tr>
                  <th style={{ width: '34%' }}>開発言語</th>
                  <th style={{ width: '30%' }}>実務経験での利用</th>
                  <th style={{ width: '36%' }}>実務以外での利用</th>
                </tr>
              </thead>
              <tbody>
                {SHOKUMU_LANGUAGES_TABLE.map((lang) => (
                  <tr key={lang.name}>
                    <td style={{ textAlign: 'center' }}>{lang.name}</td>
                    <td>{lang.work}</td>
                    <td>{lang.other}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ■ 保有資格 */}
          <div className="jis-avoid-break">
            <h2 className="jis-shokumu-heading">■ 保有資格</h2>
            <table className="jis-shokumu-plain-table" style={{ width: '82%' }}>
              <tbody>
                {SHOKUMU_QUALIFICATIONS.map((qual) => (
                  <tr key={qual.label}>
                    <td style={{ width: '24%' }}>{qual.date}</td>
                    <td>{qual.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ■ その他特記事項 */}
          <div className="jis-avoid-break">
            <h2 className="jis-shokumu-heading">■ その他特記事項</h2>
            <ul className="jis-shokumu-list">
              {SHOKUMU_SPECIAL_NOTES.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <div style={{ textAlign: 'right', fontSize: '10.5pt', marginTop: '24pt' }}>以上</div>
          </div>
                </td>
              </tr>
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
