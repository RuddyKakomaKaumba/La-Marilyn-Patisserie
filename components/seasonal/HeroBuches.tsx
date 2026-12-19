"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { BucheSlide } from "@/lib/creations";
import { formatFcfa } from "@/lib/pricing";
import { WHATSAPP_CTAS, WHATSAPP_URL } from "@/lib/site";
import { btnArrow, btnGold, btnOutlineLightQuiet } from "../buttons";
import { ArrowRight } from "../icons";

/*
 * Hero de Noël : carrousel des quatre bûches.
 *
 * - Visuel horizontal sur grand écran, recadrage portrait 4:5 sur mobile
 *   et tablette (balise <picture>, une seule image chargée par slide).
 * - Fond, nom, texte, prix et bouton changent ensemble.
 * - Défilement automatique (6,5 s), en boucle ; pause au survol du texte,
 *   au focus, onglet masqué ou via le bouton pause. Aucun défilement
 *   automatique si l'utilisateur préfère réduire les animations.
 * - Première slide tirée au hasard sans écart d'hydratation : un petit
 *   script (app/layout.tsx) pose `data-hero-start` sur <html> avant
 *   l'affichage ; le CSS (app/seasonal.css) montre cette slide jusqu'à
 *   l'hydratation, puis l'état React prend le relais avec le même index.
 *   Le rendu serveur, lui, ne dépend d'aucune valeur aléatoire.
 */

export const HERO_START_ATTR = "data-hero-start";
const DELAY = 6500;

function pictureSources(slide: BucheSlide) {
  const common = { alt: slide.alt, fill: true, sizes: "100vw" };
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...common, src: slide.heroSrc });
  const { props: mobile } = getImageProps({ ...common, src: slide.cardSrc });
  return { desktop, mobile };
}

export default function HeroBuches({ slides }: { slides: BucheSlide[] }) {
  const count = slides.length;
  const [active, setActive] = useState<number | null>(null);
  const [paused, setPaused] = useState(false); // choix explicite (bouton)
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touchX = useRef<number | null>(null);

  // Index de départ : celui tiré par le script d'amorçage, sinon au hasard
  // (navigation côté client). Exécuté avant le premier affichage client.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const fromScript = Number(root.getAttribute(HERO_START_ATTR));
    const start =
      Number.isInteger(fromScript) && fromScript >= 0 && fromScript < count
        ? fromScript
        : Math.floor(Math.random() * count);
    root.removeAttribute(HERO_START_ATTR);
    setActive(start);
  }, [count]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    const vis = () => setHidden(document.hidden);
    sync();
    vis();
    mq.addEventListener("change", sync);
    document.addEventListener("visibilitychange", vis);
    return () => {
      mq.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  const go = useCallback(
    (i: number) => setActive(((i % count) + count) % count),
    [count],
  );

  const playing =
    active !== null && !paused && !hovered && !focused && !hidden && !reduced;

  useEffect(() => {
    if (!playing || active === null) return;
    const t = window.setTimeout(() => go(active + 1), DELAY);
    return () => window.clearTimeout(t);
  }, [playing, active, go]);

  const current = active ?? 0;
  const ready = active !== null;

  return (
    <div
      className="hb"
      data-ready={ready}
      role="region"
      aria-roledescription="carrousel"
      aria-label="Bûches de Noël"
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          setFocused(false);
      }}
    >
      {/* Visuels */}
      <div
        className="hb-media"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null || active === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 45) go(active + (dx < 0 ? 1 : -1));
        }}
      >
        {slides.map((slide, i) => {
          const { desktop, mobile } = pictureSources(slide);
          const on = ready && i === current;
          return (
            <div
              key={slide.name}
              className="hb-slide"
              data-i={i}
              data-active={ready ? on : undefined}
              aria-hidden={ready ? !on : undefined}
            >
              <picture>
                <source
                  media="(min-width: 1024px)"
                  srcSet={desktop}
                  sizes="100vw"
                />
                {/* eslint-disable-next-line jsx-a11y/alt-text -- alt fourni par getImageProps */}
                <img
                  {...mobile}
                  loading="eager"
                  className="hb-img object-cover object-[50%_50%] lg:object-[62%_50%]"
                />
              </picture>
            </div>
          );
        })}
        {/* Fondus pour la lisibilité */}
        <div className="hb-shade" aria-hidden="true" />
      </div>

      {/* Texte */}
      <div className="hb-copy relative mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-12">
        {/* Pause au survol du texte et des commandes (pas de tout le visuel,
            sinon le carrousel resterait figé sous la souris en plein écran). */}
        <div
          className="max-w-[22rem] sm:max-w-[30rem] lg:max-w-[33rem]"
          onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          <h1
            id="hero-title"
            data-enter
            style={{ "--enter-delay": "150ms" } as React.CSSProperties}
          >
            <span className="hb-badge">
              <span aria-hidden="true">✦</span> Collection de Noël
            </span>
            <span className="sr-only"> : les bûches de Noël La Marilyn</span>
          </h1>

          <div
            className="hb-stack mt-4 md:mt-6"
            data-enter
            style={{ "--enter-delay": "300ms" } as React.CSSProperties}
            aria-live={playing ? "off" : "polite"}
          >
            {slides.map((slide, i) => {
              const on = ready && i === current;
              return (
                <div
                  key={slide.name}
                  className="hb-text"
                  data-i={i}
                  data-active={ready ? on : undefined}
                  aria-hidden={ready ? !on : undefined}
                  role="group"
                  aria-roledescription="diapositive"
                  aria-label={`${i + 1} sur ${count} : ${slide.name}`}
                >
                  <p className="display text-balance text-[clamp(2.4rem,10.5vw,3.4rem)] leading-[1] text-ivory sm:text-[3.75rem] lg:text-[4.5rem] xl:text-[5rem]">
                    {slide.title}
                  </p>
                  <p className="mt-3 max-w-[24rem] text-[0.9375rem] leading-[1.5] text-ivory/80 md:mt-5 lg:text-base lg:leading-relaxed">
                    {slide.description}
                  </p>
                  <p className="mt-3 flex items-baseline gap-2 md:mt-5">
                    <span className="display text-[1.5rem] leading-none text-gold-light lg:text-[1.75rem]">
                      {formatFcfa(slide.price)}
                    </span>
                    <span className="text-[0.8125rem] text-ivory/60">
                      la bûche
                    </span>
                  </p>
                  <div className="mt-5 flex flex-col items-start gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5 md:mt-8">
                    <Link
                      href="/nos-creations#buches-noel"
                      className={btnGold}
                      tabIndex={ready && !on ? -1 : undefined}
                    >
                      {slide.cta}
                      <ArrowRight className={btnArrow} />
                    </Link>
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={btnOutlineLightQuiet}
                      tabIndex={ready && !on ? -1 : undefined}
                    >
                      {WHATSAPP_CTAS.general.label}
                      <ArrowRight className={btnArrow} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Navigation discrète */}
          <div
            className="mt-7 flex items-center gap-4 md:mt-10"
            data-enter
            style={{ "--enter-delay": "450ms" } as React.CSSProperties}
          >
            <span
              className="text-[0.75rem] tabular-nums tracking-[0.14em] text-ivory/60"
              aria-hidden="true"
            >
              {String(current + 1).padStart(2, "0")} /{" "}
              {String(count).padStart(2, "0")}
            </span>
            <div
              className="flex items-center gap-1"
              role="group"
              aria-label="Choisir une bûche"
            >
              {slides.map((slide, i) => {
                const on = ready && i === current;
                return (
                  <button
                    key={slide.name}
                    type="button"
                    className="hb-dot"
                    data-active={on}
                    aria-label={`Afficher ${slide.name}`}
                    aria-current={on ? "true" : undefined}
                    onClick={() => go(i)}
                    onKeyDown={(e) => {
                      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft")
                        return;
                      e.preventDefault();
                      const next =
                        (i + (e.key === "ArrowRight" ? 1 : -1) + count) % count;
                      go(next);
                      const dots =
                        e.currentTarget.parentElement?.querySelectorAll(
                          "button",
                        );
                      (dots?.[next] as HTMLButtonElement | undefined)?.focus();
                    }}
                  >
                    <span className="hb-dot__bar">
                      {on && (
                        <span
                          key={`${current}-${playing}`}
                          className="hb-dot__fill"
                          data-running={playing}
                          style={{ animationDuration: `${DELAY}ms` }}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
            {!reduced && (
              <button
                type="button"
                className="hb-pause"
                onClick={() => setPaused((p) => !p)}
                aria-label={
                  paused
                    ? "Reprendre le défilement des bûches"
                    : "Mettre en pause le défilement des bûches"
                }
                aria-pressed={paused}
              >
                {paused ? (
                  <svg
                    viewBox="0 0 16 16"
                    aria-hidden="true"
                    className="h-3 w-3"
                  >
                    <path d="M4.5 3v10l8-5Z" fill="currentColor" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 16 16"
                    aria-hidden="true"
                    className="h-3 w-3"
                  >
                    <path
                      d="M4.5 3h2.4v10H4.5Zm4.6 0h2.4v10H9.1Z"
                      fill="currentColor"
                    />
                  </svg>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
