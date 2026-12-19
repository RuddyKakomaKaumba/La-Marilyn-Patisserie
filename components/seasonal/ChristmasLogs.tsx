import Image from "next/image";
import Link from "next/link";
import { BUCHES_NOEL, BUCHES_TAGLINES } from "@/lib/creations";
import { priceSummary } from "@/lib/pricing";
import { SHOW_BUCHES_NOEL } from "@/lib/seasonal";
import { btnArrow, btnGold } from "../buttons";
import { ArrowRight } from "../icons";
import BucheCartAction from "./BucheCartAction";

/*
 * Accueil, version des fêtes : section « Bûches de Noël ».
 * Encadré bordeaux à liseré doré, ruban au sommet, branches de sapin dans
 * les coins, quatre cartes (photo 4:5, nom, accroche, prix, ajout au
 * panier) et un CTA vers la rubrique du catalogue. Rendue seulement si
 * SHOW_BUCHES_NOEL (lib/seasonal.ts) : la version classique n'est pas
 * concernée. Styles : app/seasonal.css (« Section Bûches de Noël »).
 */
export default function ChristmasLogs() {
  if (!SHOW_BUCHES_NOEL) return null;
  return (
    <section
      aria-labelledby="xmas-logs-title"
      className="xmas-logs bg-cream px-4 pb-12 pt-14 sm:px-8 md:pb-20 md:pt-20 lg:px-12 lg:pb-24 lg:pt-24"
    >
      <div data-reveal className="xmas-frame mx-auto max-w-[1280px]">
        <Bow />
        <Branches className="xmas-branches xmas-branches--tl" />
        <Branches className="xmas-branches xmas-branches--br" />
        <span
          aria-hidden="true"
          className="xmas-twinkle"
          style={{ left: "12%", top: "22%", animationDelay: "0s" }}
        />
        <span
          aria-hidden="true"
          className="xmas-twinkle"
          style={{ right: "14%", top: "14%", animationDelay: "2.2s" }}
        />
        <span
          aria-hidden="true"
          className="xmas-twinkle"
          style={{ left: "46%", bottom: "6%", animationDelay: "4.1s" }}
        />

        <header className="relative mx-auto max-w-[34rem] text-center">
          <p className="xmas-badge">
            <span aria-hidden="true">✦</span> Collection de Noël 2026
          </p>
          <h2
            id="xmas-logs-title"
            className="display mt-4 text-[2.25rem] leading-[1.05] text-ivory md:mt-5 md:text-[3rem] lg:text-[3.5rem]"
          >
            Bûches de Noël
          </h2>
          <p className="mx-auto mt-3 max-w-[26rem] text-[0.9375rem] leading-relaxed text-ivory/75 md:mt-4">
            Quatre créations pour terminer vos repas de fête tout en douceur.
          </p>
        </header>

        <ul className="xmas-grid relative mt-8 md:mt-10">
          {BUCHES_NOEL.map((product, i) => (
            <li
              key={product.name}
              data-reveal
              style={
                { "--reveal-delay": `${120 + i * 90}ms` } as React.CSSProperties
              }
            >
              <article className="xmas-card group/card">
                <div
                  className="relative aspect-[4/5] overflow-hidden"
                  style={{ backgroundColor: product.tone }}
                >
                  {product.image && (
                    <Image
                      src={product.image.src}
                      alt={product.image.alt}
                      fill
                      sizes="(min-width: 1024px) 260px, (min-width: 768px) 22vw, (min-width: 340px) 46vw, 92vw"
                      className="object-cover transition-transform duration-[900ms] ease-soft group-hover/card:scale-[1.05]"
                      style={{
                        objectPosition: product.image.position ?? "50% 50%",
                      }}
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col px-3 pb-3.5 pt-3 sm:px-4 sm:pb-4 md:px-3 md:pb-4 lg:px-5 lg:pb-5 lg:pt-4">
                  <h3 className="font-sans text-[0.875rem] font-semibold leading-snug text-ink md:text-base">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-[0.75rem] leading-[1.5] text-muted md:mt-1.5 md:text-[0.84375rem]">
                    {BUCHES_TAGLINES[product.name] ?? product.description}
                  </p>
                  <p className="mt-2 font-sans text-[0.8125rem] font-semibold text-gold-deep md:mt-2.5 md:text-[0.9375rem]">
                    {priceSummary(product.pricing)}
                  </p>
                  <div className="mt-auto pt-3 md:pt-4">
                    <BucheCartAction product={product} />
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>

        <div className="relative mt-8 flex justify-center md:mt-10">
          <Link href="/nos-creations#buches-noel" className={btnGold}>
            Découvrir les bûches de Noël
            <ArrowRight className={btnArrow} />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* Nœud de ruban posé sur le liseré supérieur. */
function Bow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 112" className="xmas-bow">
      <defs>
        <linearGradient id="xmas-ribbon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b02a3c" />
          <stop offset="1" stopColor="#6c1120" />
        </linearGradient>
      </defs>
      <g
        fill="url(#xmas-ribbon)"
        stroke="#dcbd80"
        strokeWidth="1.3"
        strokeLinejoin="round"
      >
        {/* Pans */}
        <path d="M94 46 70 106l12-6 6 11 13-61Z" />
        <path d="M106 46l24 60-12-6-6 11-13-61Z" />
        {/* Boucles */}
        <path d="M100 42C76 6 26 4 28 36c2 26 46 24 72 6Z" />
        <path d="M100 42c24-36 74-38 72-6-2 26-46 24-72 6Z" />
      </g>
      {/* Plis dorés */}
      <g
        fill="none"
        stroke="#e8cf9c"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.55"
      >
        <path d="M92 38C74 20 48 16 40 30" />
        <path d="M108 38c18-18 44-22 52-8" />
      </g>
      <rect
        x="89"
        y="30"
        width="22"
        height="24"
        rx="7"
        fill="#8f1b2c"
        stroke="#dcbd80"
        strokeWidth="1.3"
      />
    </svg>
  );
}

/* Branches de sapin (aiguilles générées, rendu identique serveur / client). */
type Pt = [number, number];
const q = (a: Pt, c: Pt, b: Pt, t: number): Pt => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t ** 2 * b[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t ** 2 * b[1],
];

function needles(a: Pt, c: Pt, b: Pt, steps: number, len: number) {
  let d = `M${a[0]} ${a[1]}Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const [x, y] = q(a, c, b, t);
    const [x2, y2] = q(a, c, b, Math.min(1, t + 0.01));
    const ang = Math.atan2(y2 - y, x2 - x);
    const l = len * (1 - t * 0.55);
    for (const s of [-1, 1]) {
      const a2 = ang + s * 0.95;
      d += `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a2) * l).toFixed(1)} ${(Math.sin(a2) * l).toFixed(1)}`;
    }
  }
  return d;
}

const BRANCHES = [
  needles([0, 22], [72, 18], [160, 52], 40, 17),
  needles([14, 0], [46, 52], [58, 128], 34, 16),
  needles([0, 8], [62, 36], [112, 100], 34, 15),
  needles([30, 14], [80, 6], [120, 22], 22, 11),
];

function Branches({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 180 140" className={className}>
      <g fill="none" strokeLinecap="round">
        {BRANCHES.map((d, i) => (
          <path
            key={i}
            d={d}
            stroke={i % 2 ? "#2f6a50" : "#1d4636"}
            strokeWidth="2.6"
          />
        ))}
      </g>
      {/* Petites décorations */}
      <g>
        <line
          x1="96"
          y1="58"
          x2="96"
          y2="74"
          stroke="#caa56c"
          strokeWidth="0.9"
        />
        <circle cx="96" cy="82" r="8.5" fill="#caa56c" />
        <circle cx="93" cy="79" r="2.4" fill="#f3e2bb" opacity="0.8" />
        <circle cx="40" cy="58" r="4" fill="#a8243a" />
        <circle cx="47" cy="63" r="3.4" fill="#c13248" />
        <circle cx="38" cy="66" r="3" fill="#8f1b2c" />
        <path d="M128 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#e2c796" />
      </g>
    </svg>
  );
}
