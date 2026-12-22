import { ArrowLeft, Compass, FileText, FolderGit2, NotebookPen } from 'lucide-react';
import { Locale, PageId } from '../i18n/translations';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface NotFoundPageProps {
  locale: Locale;
  soundEnabled: boolean;
  attemptedPath: string;
  onNavigate: (page: PageId) => void;
}

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    body: string;
    pathLabel: string;
    backHome: string;
    projects: string;
    notes: string;
    about: string;
  }
> = {
  en: {
    eyebrow: 'HTTP 404 · Signal Lost',
    title: 'Module not found on this console.',
    body: 'The requested route does not match any active page on rmdhn.vercel.app. Return to the main console index or jump directly to Rio Ramadhan’s projects, notes, or official resume.',
    pathLabel: 'Requested Path',
    backHome: 'Return to Overview',
    projects: 'Projects (8 Repos)',
    notes: 'Notes & Graph',
    about: 'About & Resume PDF',
  },
  id: {
    eyebrow: 'HTTP 404 · Sinyal Terputus',
    title: 'Modul halaman tidak ditemukan di konsol ini.',
    body: 'Rute yang kamu buka tidak cocok dengan halaman aktif di rmdhn.vercel.app. Kembali ke beranda atau langsung menuju proyek GitHub, catatan belajar, atau halaman resume resmi Rio Ramadhan.',
    pathLabel: 'Path Diminta',
    backHome: 'Kembali ke Beranda',
    projects: 'Proyek (8 Repo)',
    notes: 'Catatan & Graf',
    about: 'Tentang & PDF Resume',
  },
  jp: {
    eyebrow: 'HTTP 404 · シグナル喪失',
    title: '指定されたモジュールが見つかりません。',
    body: 'アクセスされたパスは rmdhn.vercel.app に存在しません。ホームへ戻るか、プロジェクト・学習ノート・履歴書ページへ直接移動してください。',
    pathLabel: '要求されたパス',
    backHome: 'ホームへ戻る',
    projects: 'プロジェクト',
    notes: '学習ノート',
    about: '履歴書・経歴書',
  },
};

const CRT_404_ASCII = [
  '+--------------------------------------+',
  '|  RMDHN V2 DIAGNOSTIC      CH :: 404  |',
  '+--------------------------------------+',
  '|                                      |',
  '|     444   444    000000    444   444 |',
  '|     444   444   000  000   444   444 |',
  '|     444444444   000  000   444444444 |',
  '|           444   000  000         444 |',
  '|           444    000000          444 |',
  '|                                      |',
  '|   SIGNAL LOST :: MODULE NOT FOUND    |',
  '+--------------------------------------+',
].join('\n');

export function NotFoundPage({
  locale,
  soundEnabled,
  attemptedPath,
  onNavigate,
}: NotFoundPageProps) {
  const c = COPY[locale];

  return (
    <section className="mx-auto max-w-3xl py-8 sm:py-16">
      <div className="rounded-none border border-[#141413]/25 bg-[#FAF8F3] p-7 sm:p-10 dark:border-white/20 dark:bg-[#0B0D12]">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#C9561E] dark:text-[#F47C3C]">
          {c.eyebrow}
        </p>
        <h1 className="mt-3 font-display text-[clamp(2rem,4vw,3.1rem)] font-extrabold uppercase leading-[1.04] tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
          {c.title}
        </h1>
        <p className="mt-4 max-w-[56ch] text-[15px] leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
          {c.body}
        </p>

        {/* Safe plain-text path readout + ASCII CRT diagnostic plate */}
        <div className="lcd-grid-bg mt-7 rounded-none border border-[#141413]/22 bg-[#ECE7DC] p-5 dark:border-white/16 dark:bg-[#08090B]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#76736B] dark:text-[#848179]">
            <span>{c.pathLabel}</span>
            <code className="max-w-full truncate text-[#C9561E] dark:text-[#F47C3C]">
              {attemptedPath}
            </code>
          </div>
          <pre className="overflow-x-auto font-mono text-[10.5px] leading-[1.35] text-[#141413] sm:text-xs dark:text-[#34F5B5]">
            {CRT_404_ASCII}
          </pre>
        </div>

        {/* Recovery Navigation Links */}
        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              playKeyClick(soundEnabled);
              onNavigate('overview');
            }}
            className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-none border border-[#141413] bg-[#141413] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#F4F1EA] transition-colors hover:bg-[#008A60] hover:border-[#008A60] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#F4F1EA] dark:hover:border-[#F4F1EA] whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            <span>{c.backHome}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playHoverTick(soundEnabled);
              onNavigate('projects');
            }}
            className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-none border border-[#141413]/22 px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/20 dark:text-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] whitespace-nowrap cursor-pointer"
          >
            <FolderGit2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{c.projects}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playHoverTick(soundEnabled);
              onNavigate('notes');
            }}
            className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-none border border-[#141413]/22 px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/20 dark:text-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] whitespace-nowrap cursor-pointer"
          >
            <NotebookPen className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{c.notes}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playHoverTick(soundEnabled);
              onNavigate('about');
            }}
            className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-none border border-[#141413]/22 px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#141413] transition-colors hover:border-[#C9561E] hover:bg-[#C9561E] hover:text-[#F4F1EA] dark:border-white/20 dark:text-[#F4F1EA] dark:hover:border-[#F47C3C] dark:hover:bg-[#F47C3C] dark:hover:text-[#08090B] whitespace-nowrap cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{c.about}</span>
          </button>
        </div>

        <div className="mt-7 flex items-center gap-2 border-t border-[#141413]/15 pt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[#76736B] dark:border-white/14 dark:text-[#848179]">
          <Compass className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>rmdhn.vercel.app · Clean URL Routing · HTTP 404</span>
        </div>
      </div>
    </section>
  );
}
