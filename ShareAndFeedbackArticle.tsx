import { useMemo, useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink, MessageSquareText } from 'lucide-react';
import {
  buildArgShareUrl,
  buildSharePostText,
  buildXShareIntentUrl,
} from '../game/rules';
import type { EndingType } from '../game/types';

interface ShareAndFeedbackArticleProps {
  ending: EndingType;
  rawCount: number;
  strikeCount: number;
  variant?: 'dark' | 'light';
}

interface StoredFeedback {
  rating: number;
  difficulty: string;
  favoriteScene: string;
  comment: string;
  submittedAt: string;
}

const FEEDBACK_STORAGE_KEY = 'match_webarg_feedback_v1';

function loadSavedFeedback(): StoredFeedback | null {
  try {
    const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredFeedback;
  } catch {
    return null;
  }
}

export function ShareAndFeedbackArticle({
  ending,
  rawCount,
  strikeCount,
  variant = 'dark',
}: ShareAndFeedbackArticleProps) {
  const [copiedShare, setCopiedShare] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  const saved = useMemo(() => loadSavedFeedback(), []);
  const [rating, setRating] = useState<number>(saved?.rating ?? 5);
  const [difficulty, setDifficulty] = useState<string>(saved?.difficulty ?? 'ちょうど良い');
  const [favoriteScene, setFavoriteScene] = useState<string>(
    saved?.favoriteScene ?? '監視端末の180秒幻影と矛盾照合',
  );
  const [comment, setComment] = useState<string>(saved?.comment ?? '');
  const [submittedFeedback, setSubmittedFeedback] = useState<StoredFeedback | null>(saved);

  const argUrl =
    typeof window !== 'undefined'
      ? buildArgShareUrl(window.location.origin, window.location.pathname)
      : 'https://example.github.io/';

  const shareTextWithUrl = buildSharePostText({
    ending,
    rawCount,
    strikeCount,
    argUrl,
  });

  const xShareUrl = buildXShareIntentUrl({
    ending,
    rawCount,
    strikeCount,
    argUrl,
  });

  const copyText = async (text: string, onDone: () => void) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        onDone();
        return;
      }
    } catch {
      // Fallback below
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    onDone();
  };

  const handleCopyShare = () => {
    void copyText(shareTextWithUrl, () => {
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2400);
    });
  };

  const handleSubmitFeedback = (e: FormEvent) => {
    e.preventDefault();
    const record: StoredFeedback = {
      rating,
      difficulty,
      favoriteScene,
      comment: comment.trim(),
      submittedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage quota errors
    }
    setSubmittedFeedback(record);
  };

  const feedbackSummaryText = submittedFeedback
    ? [
        '【WebARG M.A.T.C.H. プレイヤーフィードバック】',
        `到達エンディング: ${ending}`,
        `満足度: ${submittedFeedback.rating} / 5`,
        `難易度: ${submittedFeedback.difficulty}`,
        `印象に残った場面: ${submittedFeedback.favoriteScene}`,
        `感想: ${submittedFeedback.comment || '（未記入）'}`,
        `URL: ${argUrl}`,
      ].join('\n')
    : '';

  const xFeedbackShareUrl = (() => {
    if (!submittedFeedback) return xShareUrl;
    const summaryLine = `WebARG『M.A.T.C.H.』クリア感想（満足度 ★${submittedFeedback.rating}/5 · 難易度：${submittedFeedback.difficulty}）`;
    const body = submittedFeedback.comment
      ? `${summaryLine}\n「${submittedFeedback.comment.slice(0, 80)}」\n#MATCH_ARG #WebARG`
      : `${summaryLine}\n#MATCH_ARG #WebARG`;
    const sp = new URLSearchParams({ text: body, url: argUrl });
    return `https://twitter.com/intent/tweet?${sp.toString()}`;
  })();

  const isLight = variant === 'light';
  const cardCls = isLight
    ? 'border border-stone-300 bg-white text-stone-900 p-6 space-y-4'
    : 'border border-white/15 bg-black/35 text-slate-100 p-5 sm:p-6 space-y-4';
  const mutedCls = isLight ? 'text-stone-600' : 'text-slate-300';
  const inputCls = isLight
    ? 'bg-stone-50 border border-stone-300 text-stone-900 focus:border-stone-700'
    : 'bg-black/50 border border-white/20 text-slate-100 focus:border-amber-400';

  return (
    <div className="space-y-5 font-sans">
      {/* Article 1: X Share + ARG Link Article */}
      <article className={cardCls}>
        <div className="space-y-1">
          <div className="text-xs font-mono-tabular opacity-70">
            調査報告シェア · SHARE ARTICLE
          </div>
          <h3 className="text-base sm:text-lg font-bold">
            Xにクリア記事を投稿してARGを共有する
          </h3>
          <p className={`text-xs sm:text-sm leading-relaxed ${mutedCls}`}>
            謎解きのネタバレを含まないクリア報告記事と、このARGのスタートページへ直接飛べるリンクをそのままX（旧Twitter）に投稿できます。
          </p>
        </div>

        <pre
          className={`p-3 text-xs font-mono-tabular whitespace-pre-wrap leading-relaxed border ${
            isLight
              ? 'bg-stone-100 border-stone-200 text-stone-800'
              : 'bg-black/45 border-white/10 text-slate-200'
          }`}
        >
          {shareTextWithUrl}
        </pre>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={xShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold bg-sky-500 text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
          >
            <span>Xでクリア記事を投稿する</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={handleCopyShare}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-medium border cursor-pointer whitespace-nowrap ${
              isLight
                ? 'border-stone-300 bg-stone-50 text-stone-800 hover:bg-stone-100'
                : 'border-white/25 bg-white/5 text-slate-100 hover:bg-white/10'
            }`}
          >
            {copiedShare ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>コピーしました</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>投稿文とARGリンクをコピー</span>
              </>
            )}
          </button>
        </div>
      </article>

      {/* Article 2: Postscript Article with Embedded Feedback Questionnaire */}
      <article className={cardCls}>
        <div className="space-y-2 border-b border-current/10 pb-4">
          <div className="text-xs font-mono-tabular opacity-70">
            制作後記・プレイヤーアンケート · FEEDBACK
          </div>
          <h3 className="text-base sm:text-lg font-bold flex items-center gap-2">
            <MessageSquareText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>『果てしない物語の幕切れ』をお読みいただいた皆様へ</span>
          </h3>
          <p className={`text-xs sm:text-sm leading-relaxed ${mutedCls}`}>
            本作『M.A.T.C.H.』を最後までプレイしていただきありがとうございました。本作は「童話×企業の隠蔽工作」を描くシリーズの一編です。今後の謎解きや演出改善のため、ぜひ以下のアンケートより率直なフィードバックをお寄せください。
          </p>
        </div>

        {!submittedFeedback ? (
          <form onSubmit={handleSubmitFeedback} className="space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold">1. 総合的な体験の満足度</div>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setRating(num)}
                    className={`px-3.5 py-1.5 text-xs font-mono-tabular border cursor-pointer ${
                      rating === num
                        ? 'border-amber-500 bg-amber-500 text-slate-950 font-bold'
                        : isLight
                        ? 'border-stone-300 bg-stone-50 text-stone-700 hover:bg-stone-100'
                        : 'border-white/20 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    ★ {num}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fb-difficulty" className="block text-xs font-semibold mb-1.5">
                  2. 謎解き・調査の難易度
                </label>
                <select
                  id="fb-difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className={`w-full px-3 py-2 text-xs sm:text-sm focus:outline-none ${inputCls}`}
                >
                  <option value="簡単だった">簡単だった</option>
                  <option value="ちょうど良い">ちょうど良い</option>
                  <option value="やや難しい">やや難しい</option>
                  <option value="難しい">難しい</option>
                </select>
              </div>

              <div>
                <label htmlFor="fb-scene" className="block text-xs font-semibold mb-1.5">
                  3. 一番印象に残った場面
                </label>
                <select
                  id="fb-scene"
                  value={favoriteScene}
                  onChange={(e) => setFavoriteScene(e.target.value)}
                  className={`w-full px-3 py-2 text-xs sm:text-sm focus:outline-none ${inputCls}`}
                >
                  <option value="童話の導入〜検索調査">童話の導入〜検索調査</option>
                  <option value="燐寸箱のブログ解読">燐寸箱のブログ解読</option>
                  <option value="監視端末の180秒幻影と矛盾照合">
                    監視端末の180秒幻影と矛盾照合
                  </option>
                  <option value="おばあちゃんAIとの対話">おばあちゃんAIとの対話</option>
                  <option value="社内Vault・エンディング">社内Vault・エンディング</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="fb-comment" className="block text-xs font-semibold mb-1.5">
                4. 感想・気になった点・次回作への要望など（任意）
              </label>
              <textarea
                id="fb-comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="物語や謎解きの感想をご自由にお書きください"
                className={`w-full px-3 py-2 text-xs sm:text-sm focus:outline-none ${inputCls}`}
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 text-xs sm:text-sm font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              アンケートを送信する
            </button>
          </form>
        ) : (
          <div className="space-y-3">
            <div
              className={`p-4 border text-xs sm:text-sm space-y-2 ${
                isLight
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-emerald-700/70 bg-emerald-950/35 text-emerald-100'
              }`}
            >
              <div className="font-bold">ご回答ありがとうございました</div>
              <pre className="text-xs font-mono-tabular whitespace-pre-wrap opacity-90 leading-relaxed">
                {feedbackSummaryText}
              </pre>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={xFeedbackShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-sky-500 text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
              >
                <span>感想つきでXに投稿する</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() =>
                  void copyText(feedbackSummaryText, () => {
                    setCopiedFeedback(true);
                    window.setTimeout(() => setCopiedFeedback(false), 2400);
                  })
                }
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border cursor-pointer whitespace-nowrap ${
                  isLight
                    ? 'border-stone-300 bg-stone-50 text-stone-800 hover:bg-stone-100'
                    : 'border-white/25 bg-white/5 text-slate-100 hover:bg-white/10'
                }`}
              >
                {copiedFeedback ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>コピーしました</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>回答内容をコピー</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setSubmittedFeedback(null)}
                className="text-xs underline opacity-75 hover:opacity-100 cursor-pointer"
              >
                回答を編集する
              </button>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
