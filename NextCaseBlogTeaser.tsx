import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { Sun } from 'lucide-react';
import { soundEngine } from '../utils/sound';
import { FictionNotice } from './FictionNotice';

interface NextCaseBlogTeaserProps {
  onProceedToClear: () => void;
}

type TeaserPhase = 'reading' | 'gnawing' | 'blackout';

interface BiteChunk {
  step: number;
  rimPath: string;
  voidPath: string;
  mouse?: {
    xPct: number;
    yPct: number;
    rotateDeg: number;
    flipX?: boolean;
    scale?: number;
  };
  crumbs?: Array<{ xPct: number; yPct: number; fallX: string; fallRot: string }>;
}

const BITE_CHUNKS: BiteChunk[] = [
  {
    step: 1,
    rimPath:
      'M1200,800 L1005,800 L1022,764 L1052,772 L1068,735 L1106,748 L1128,708 L1164,718 L1182,672 L1200,662 Z',
    voidPath:
      'M1200,800 L1022,800 L1038,772 L1064,779 L1081,745 L1116,756 L1137,719 L1171,728 L1187,684 L1200,676 Z',
    mouse: { xPct: 86, yPct: 86, rotateDeg: -32, scale: 1 },
    crumbs: [
      { xPct: 88, yPct: 89, fallX: '-14px', fallRot: '72deg' },
      { xPct: 92, yPct: 82, fallX: '10px', fallRot: '-54deg' },
    ],
  },
  {
    step: 2,
    rimPath:
      'M1200,800 L860,800 L885,752 L918,764 L942,710 L982,726 L1004,672 L1046,684 L1076,628 L1120,640 L1148,578 L1200,564 Z',
    voidPath:
      'M1200,800 L876,800 L898,760 L928,770 L952,720 L990,734 L1012,684 L1054,694 L1082,640 L1126,652 L1154,590 L1200,578 Z',
    crumbs: [{ xPct: 79, yPct: 85, fallX: '-18px', fallRot: '95deg' }],
  },
  {
    step: 3,
    rimPath:
      'M0,0 L195,0 L182,36 L150,28 L136,68 L98,55 L80,96 L42,84 L24,126 L0,136 Z',
    voidPath:
      'M0,0 L180,0 L168,30 L138,22 L125,58 L88,48 L72,86 L36,76 L20,114 L0,124 Z',
    mouse: { xPct: 9, yPct: 9, rotateDeg: 142, flipX: true, scale: 0.94 },
    crumbs: [{ xPct: 12, yPct: 13, fallX: '16px', fallRot: '80deg' }],
  },
  {
    step: 4,
    rimPath:
      'M1200,590 L1082,585 L1060,536 L1096,512 L1068,468 L1110,444 L1082,395 L1128,370 L1106,322 L1162,292 L1200,280 Z',
    voidPath:
      'M1200,590 L1096,580 L1074,538 L1108,516 L1082,472 L1122,450 L1096,402 L1138,380 L1118,334 L1172,304 L1200,294 Z',
    mouse: { xPct: 87, yPct: 48, rotateDeg: -12, scale: 1.04 },
  },
  {
    step: 5,
    rimPath:
      'M0,115 L145,120 L165,168 L128,196 L160,248 L118,278 L152,334 L106,368 L138,425 L82,462 L0,475 Z',
    voidPath:
      'M0,115 L132,124 L150,168 L114,194 L144,244 L104,274 L136,328 L92,360 L122,414 L68,450 L0,462 Z',
    crumbs: [
      { xPct: 11, yPct: 38, fallX: '20px', fallRot: '110deg' },
      { xPct: 8, yPct: 46, fallX: '-8px', fallRot: '-70deg' },
    ],
  },
  {
    step: 6,
    rimPath:
      'M165,0 L640,0 L620,48 L565,36 L540,92 L485,78 L452,142 L392,126 L355,186 L295,164 L250,210 L195,172 L145,195 L125,130 L165,60 Z',
    voidPath:
      'M165,0 L622,0 L604,40 L552,28 L528,80 L476,68 L442,128 L384,114 L348,172 L290,152 L248,196 L194,160 L146,180 L132,124 L165,56 Z',
    mouse: { xPct: 33, yPct: 17, rotateDeg: 110, flipX: true, scale: 0.96 },
  },
  {
    step: 7,
    rimPath:
      'M0,445 L148,448 L175,505 L230,488 L258,548 L316,534 L348,598 L408,588 L435,660 L495,668 L518,742 L572,768 L565,800 L0,800 Z',
    voidPath:
      'M0,455 L134,458 L162,512 L214,496 L242,554 L300,540 L332,604 L392,594 L420,664 L480,672 L504,744 L556,770 L550,800 L0,800 Z',
    mouse: { xPct: 31, yPct: 73, rotateDeg: 28, flipX: true, scale: 1.06 },
  },
  {
    step: 8,
    rimPath:
      'M590,0 L1200,0 L1200,315 L1090,322 L1045,275 L980,295 L938,240 L875,260 L832,202 L768,218 L722,158 L658,172 L615,108 L555,112 L590,45 Z',
    voidPath:
      'M605,0 L1200,0 L1200,302 L1100,308 L1056,262 L992,282 L950,228 L888,248 L845,190 L780,206 L734,146 L670,160 L628,98 L572,102 L605,40 Z',
    crumbs: [{ xPct: 68, yPct: 24, fallX: '-16px', fallRot: '-85deg' }],
  },
  {
    step: 9,
    rimPath:
      'M470,415 C515,375 568,385 605,418 L645,392 L678,432 L725,408 L752,462 L718,505 L745,548 L688,578 L658,618 L595,595 L548,628 L502,584 L445,592 L432,534 L395,502 L432,456 Z',
    voidPath:
      'M482,428 C522,392 568,402 602,430 L640,408 L668,444 L710,422 L736,470 L704,508 L728,546 L676,572 L648,606 L592,584 L548,614 L506,574 L456,580 L444,528 L412,500 L446,458 Z',
    mouse: { xPct: 51, yPct: 55, rotateDeg: -22, scale: 1.12 },
    crumbs: [
      { xPct: 48, yPct: 51, fallX: '14px', fallRot: '92deg' },
      { xPct: 58, yPct: 58, fallX: '-14px', fallRot: '-64deg' },
    ],
  },
  {
    step: 10,
    rimPath:
      'M0,0 L1200,0 L1200,800 L490,800 L520,690 L760,640 L840,490 L795,290 L615,215 L360,230 L215,345 L245,530 L420,645 L510,800 L0,800 Z',
    voidPath:
      'M0,0 L1200,0 L1200,800 L505,800 L535,698 L772,648 L852,494 L808,298 L624,226 L372,240 L230,352 L258,524 L430,636 L516,800 L0,800 Z',
    mouse: { xPct: 42, yPct: 42, rotateDeg: 18, flipX: true, scale: 1.15 },
  },
  {
    step: 11,
    rimPath:
      'M0,0 L1200,0 L1200,800 L0,800 Z M495,368 L640,368 L658,424 L574,448 L480,418 Z',
    voidPath:
      'M0,0 L1200,0 L1200,800 L0,800 Z M478,354 L656,354 L676,438 L576,464 L464,430 Z',
  },
];

function MouseSilhouetteSvg() {
  return (
    <svg
      viewBox="0 0 120 76"
      className="w-full h-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]"
      aria-hidden="true"
    >
      {/* Curving thin tail */}
      <path
        d="M84,46 C100,45 109,32 117,24"
        fill="none"
        stroke="#18181b"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Plump body & hunched haunches */}
      <path
        d="M28,44 C30,27 48,18 66,22 C81,25 89,37 86,49 C83,57 70,58 55,58 C40,58 29,54 28,44 Z"
        fill="#18181b"
      />
      {/* Head & pointed snout */}
      <path
        d="M34,36 C25,35 14,41 8,47 C13,52 24,55 36,53 Z"
        fill="#18181b"
      />
      {/* Round mouse ears */}
      <ellipse cx="34" cy="25" rx="7.5" ry="9" transform="rotate(-14 34 25)" fill="#18181b" />
      <ellipse cx="34" cy="25.5" rx="4" ry="5.2" transform="rotate(-14 34 25.5)" fill="#3f3f46" />
      <ellipse cx="42" cy="24" rx="6.5" ry="8" transform="rotate(6 42 24)" fill="#18181b" />
      {/* Tiny sharp pale eye glint */}
      <circle cx="21" cy="43.5" r="1.4" fill="#fafafa" />
      {/* Delicate nose dot */}
      <circle cx="8.8" cy="46.8" r="1.5" fill="#71717a" />
      {/* Whiskers */}
      <line x1="12" y1="47" x2="2" y2="43" stroke="#27272a" strokeWidth="1" />
      <line x1="12" y1="49" x2="1" y2="51" stroke="#27272a" strokeWidth="1" />
      {/* Paws */}
      <ellipse cx="35" cy="57" rx="4.5" ry="2.2" fill="#18181b" />
      <ellipse cx="70" cy="57.5" rx="6" ry="2.4" fill="#18181b" />
    </svg>
  );
}

export function NextCaseBlogTeaser({ onProceedToClear }: NextCaseBlogTeaserProps) {
  const [phase, setPhase] = useState<TeaserPhase>('reading');
  const [biteStep, setBiteStep] = useState(0);
  const proceedRef = useRef(onProceedToClear);
  proceedRef.current = onProceedToClear;

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const timers: number[] = [];

    if (prefersReducedMotion) {
      timers.push(
        window.setTimeout(() => {
          setPhase('gnawing');
          setBiteStep(6);
          soundEngine.playMouseGnaw(1);
        }, 5000),
      );
      timers.push(
        window.setTimeout(() => {
          setPhase('blackout');
          soundEngine.playPaperTear();
        }, 6200),
      );
      timers.push(
        window.setTimeout(() => {
          proceedRef.current();
        }, 6700),
      );
      return () => timers.forEach((t) => window.clearTimeout(t));
    }

    const biteScheduleMs = [
      5000, // step 1
      5280, // step 2
      5560, // step 3
      5820, // step 4
      6080, // step 5
      6340, // step 6
      6580, // step 7
      6820, // step 8
      7060, // step 9
      7300, // step 10
      7540, // step 11
    ];

    biteScheduleMs.forEach((delay, idx) => {
      const nextStep = idx + 1;
      timers.push(
        window.setTimeout(() => {
          if (nextStep === 1) {
            setPhase('gnawing');
          }
          setBiteStep(nextStep);
          if (nextStep === 1 || nextStep === 3 || nextStep === 5 || nextStep === 7 || nextStep === 9) {
            soundEngine.playMouseGnaw(1 + idx * 0.25);
          }
          if (nextStep === 10) {
            soundEngine.playPaperTear();
          }
        }, delay),
      );
    });

    timers.push(
      window.setTimeout(() => {
        setBiteStep(12);
        setPhase('blackout');
        soundEngine.playPaperTear();
      }, 7820),
    );

    timers.push(
      window.setTimeout(() => {
        proceedRef.current();
      }, 8450),
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const activeBites = BITE_CHUNKS.filter((chunk) => chunk.step <= biteStep);
  const latestBite = activeBites[activeBites.length - 1];
  const visibleMice = activeBites
    .filter((b) => b.mouse && b.step >= Math.max(1, biteStep - 3))
    .slice(-3);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      data-phase={phase}
      data-bite-step={biteStep}
      className="relative min-h-screen bg-[#faf9f6] text-stone-900 flex flex-col overflow-hidden"
    >
      {/* Modern Personal Blog Layout */}
      <div
        className={`flex-1 flex flex-col transition-transform duration-150 ${
          phase === 'gnawing' && biteStep >= 5 ? 'animate-page-tremor' : ''
        }`}
      >
        {/* Clean 3-Zone Top Bar */}
        <header className="bg-white/95 backdrop-blur-sm border-b border-stone-200 sticky top-0 z-20">
          <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
            <a
              href="#blog-top"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('blog-top');
              }}
              className="text-base sm:text-lg font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0"
            >
              おひさまと私と、白いおうち。
            </a>

            <nav
              aria-label="ブログメニュー"
              className="hidden sm:flex items-center gap-6 text-sm font-medium text-stone-600"
            >
              <a
                href="#blog-top"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('blog-top');
                }}
                className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
              >
                ホーム
              </a>
              <a
                href="#blog-about"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('blog-about');
                }}
                className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
              >
                このブログについて
              </a>
              <a
                href="#blog-posts"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('blog-posts');
                }}
                className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
              >
                記事一覧
              </a>
            </nav>

            <button
              type="button"
              onClick={onProceedToClear}
              className="px-4 py-2 text-xs font-medium text-stone-700 border border-stone-300 bg-white rounded-lg hover:bg-stone-100 hover:text-stone-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              スキップ
            </button>
          </div>
        </header>

        {/* Main Hero & Overview Section (Title + Overview Only) */}
        <main id="blog-top" className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 sm:py-16 space-y-12">
          <section
            id="blog-about"
            className="bg-white border border-stone-200 rounded-2xl p-8 sm:p-12 space-y-6"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
              <Sun className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              <span>ohisama-shiroi-ouchi.blog.jp</span>
              <span aria-hidden="true">·</span>
              <span>日々の暮らしと記録</span>
            </div>

            <h1
              className="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900 leading-tight"
              style={{ textWrap: 'balance' }}
            >
              おひさまと私と、白いおうち。
            </h1>

            <div className="h-px bg-stone-200" />

            <div className="space-y-4 max-w-2xl">
              <h2 className="text-sm font-semibold text-stone-900">このブログについて</h2>
              <p className="text-base leading-relaxed text-stone-600">
                日当たりのよい白い家で暮らす毎日のことと、今年から始まるお見合い（お婿さん探し）の記録を気ままに綴っていくための個人ブログです。
              </p>
              <p className="text-base leading-relaxed text-stone-600">
                あたたかいおひさま、空を流れる黒い雲、吹き抜ける強い風、そしてどんな嵐も防いでくれる丈夫な白い壁。そんな穏やかな暮らしの中で見つけたものを、これから少しずつ言葉にして残していきます。
              </p>
            </div>
          </section>

          <section id="blog-posts" className="space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h2 className="text-lg font-semibold text-stone-900">記事一覧</h2>
              <span className="text-xs font-mono-tabular text-stone-400">0 件</span>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-8 sm:p-10 text-center space-y-2">
              <p className="text-sm font-medium text-stone-700">
                まだ公開されている記事はありません
              </p>
              <p className="text-xs text-stone-500">
                最初の記事を準備中です。しばらくお待ちください。
              </p>
            </div>
          </section>
        </main>

        <footer className="border-t border-stone-200 bg-white">
          <div className="max-w-4xl mx-auto px-6 py-6 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-stone-500">
              <span>© おひさまと私と、白いおうち。</span>
              <button
                type="button"
                onClick={onProceedToClear}
                className="text-stone-600 hover:text-stone-900 underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                クリア画面へ進む
              </button>
            </div>
            <FictionNotice tone="light" />
          </div>
        </footer>
      </div>

      {/* Mouse-Gnawing Overlay */}
      {phase !== 'reading' && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 pointer-events-none overflow-hidden"
        >
          {/* Full-screen chewed holes & torn paper borders (rims below voids to avoid inner seams) */}
          <svg
            viewBox="0 0 1200 800"
            preserveAspectRatio="none"
            className="w-full h-full block"
          >
            <g>
              {activeBites.map((chunk) => (
                <path
                  key={`rim-${chunk.step}`}
                  d={chunk.rimPath}
                  fill="#d6d3cd"
                  fillRule={chunk.step === 11 ? 'evenodd' : 'nonzero'}
                />
              ))}
            </g>
            <g>
              {activeBites.map((chunk) => (
                <path
                  key={`void-${chunk.step}`}
                  d={chunk.voidPath}
                  fill="#05070b"
                  fillRule={chunk.step === 11 ? 'evenodd' : 'nonzero'}
                />
              ))}
            </g>
          </svg>

          {/* Animated scurrying & gnawing mouse silhouettes along chewed borders */}
          {phase === 'gnawing' &&
            visibleMice.map((chunk) => {
              if (!chunk.mouse) return null;
              const { xPct, yPct, rotateDeg, flipX, scale = 1 } = chunk.mouse;
              return (
                <div
                  key={`mouse-${chunk.step}`}
                  className="absolute w-20 h-14 sm:w-28 sm:h-20"
                  style={{
                    left: `${xPct}%`,
                    top: `${yPct}%`,
                    transform: `translate(-50%, -50%) rotate(${rotateDeg}deg) scale(${
                      flipX ? -scale : scale
                    }, ${scale})`,
                  }}
                >
                  <div className="w-full h-full animate-mouse-gnaw">
                    <MouseSilhouetteSvg />
                  </div>
                </div>
              );
            })}

          {/* Falling paper scraps around active bites */}
          {phase === 'gnawing' &&
            latestBite?.crumbs?.map((crumb, idx) => (
              <div
                key={`crumb-${latestBite.step}-${idx}`}
                className="absolute w-3 h-2.5 bg-[#e7e5e4] border border-stone-400/70 animate-paper-crumble"
                style={
                  {
                    left: `${crumb.xPct}%`,
                    top: `${crumb.yPct}%`,
                    clipPath: 'polygon(10% 0%, 95% 22%, 78% 100%, 0% 76%)',
                    '--fall-x': crumb.fallX,
                    '--fall-rot': crumb.fallRot,
                  } as CSSProperties
                }
              />
            ))}

          {/* Final blackout fade when completely chewed away */}
          <div
            className={`absolute inset-0 bg-[#05070b] transition-opacity duration-500 ${
              phase === 'blackout' ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      )}
    </div>
  );
}
