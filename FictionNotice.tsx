export const FICTION_NOTICE_TEXT =
  '※本作はWebARG（代替現実ゲーム）であり、登場する団体・人物・Webサイト・事件等はすべてフィクションです。';

interface FictionNoticeProps {
  tone?: 'light' | 'dark' | 'inherit';
  className?: string;
}

export function FictionNotice({ tone = 'light', className = '' }: FictionNoticeProps) {
  const toneClass =
    tone === 'dark'
      ? 'text-slate-400'
      : tone === 'inherit'
      ? 'opacity-70'
      : 'text-slate-500';

  return (
    <p className={`text-[11px] leading-relaxed ${toneClass} ${className}`.trim()}>
      {FICTION_NOTICE_TEXT}
    </p>
  );
}
