"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import SvgIcon from "@/components/common/SvgIcons";

export type BeforeAfterComparison = {
  title: string;
  // Spanish caption (Sanity titleEs on the comparison). The service
  // template resolves it before rendering, so `title` is already the
  // display title in the page locale; the field stays on the type so
  // the GROQ shape typechecks.
  titleEs?: string;
  beforeImage?: { asset?: { url?: string }; alt?: string; altEs?: string };
  afterImage?: { asset?: { url?: string }; alt?: string; altEs?: string };
};

export type BeforeAfterData = {
  heading?: string;
  subheading?: string;
  comparisons?: BeforeAfterComparison[];
};

type Props = {
  data?: BeforeAfterData | null;
  locale?: "en" | "es";
};

export default function BeforeAfterSection({ data, locale = "en" }: Props) {
  const isSpanish = locale === "es";
  const comparisons = useMemo(
    () => (data?.comparisons ?? []).filter(Boolean),
    [data?.comparisons]
  );

  const hasAny = comparisons.some(
    (c) => Boolean(c?.beforeImage?.asset?.url) && Boolean(c?.afterImage?.asset?.url)
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [percent, setPercent] = useState(50);

  useEffect(() => {
    setPercent(50);
  }, [activeIndex]);

  if (!hasAny) return null;

  const safeIndex = Math.min(Math.max(activeIndex, 0), comparisons.length - 1);
  const active = comparisons[safeIndex];

  const beforeUrl = active?.beforeImage?.asset?.url;
  const afterUrl = active?.afterImage?.asset?.url;
  if (!beforeUrl || !afterUrl) return null;

  const heading = data?.heading?.trim() || (isSpanish ? "Resultados Antes y Después" : "Before & After Results");
  const subheading = data?.subheading?.trim() || (isSpanish ? "Mira la transformación de nuestros proyectos recientes" : "See the transformation from our recent projects");

  const beforeClip = `inset(0 ${100 - percent}% 0 0)`;
  const afterClip = `inset(0 0 0 ${percent}%)`;

  return (
    <section className="beforeafter-section" aria-label={isSpanish ? "Resultados antes y después" : "Before and after results"}>
      <div className="beforeafter-section-container">
        <div className="beforeafter-card">
          <div className="beforeafter-header">
            <div className="beforeafter-titleRow">
              <span className="beforeafter-icon" aria-hidden>
                <span className="beforeafter-iconEmoji">📸</span>
              </span>
              <h2 className="beforeafter-title">{heading}</h2>
            </div>
            <p className="beforeafter-subtitle">{subheading}</p>
          </div>

          <div className="beforeafter-sliderWrap">
            {/* DOM order is before-then-after (the old order had the
                after layer first, so a text reading met "after" before
                "before"). Visually nothing changes: the two layers are
                clipped to complementary halves. */}
            <div className="beforeafter-slider" role="group" aria-label={active.title}>
              <div
                className="beforeafter-layer before-layer"
                style={{ clipPath: beforeClip, WebkitClipPath: beforeClip as any }}
              >
                <Image
                  src={beforeUrl}
                  alt={(isSpanish ? active?.beforeImage?.altEs : active?.beforeImage?.alt) || active?.beforeImage?.alt || (isSpanish ? "Antes" : "Before")}
                  fill
                  sizes="(max-width: 768px) 100vw, 1000px"
                  className="beforeafter-img"
                  priority={false}
                />
              </div>

              <div
                className="beforeafter-layer after-layer"
                style={{ clipPath: afterClip, WebkitClipPath: afterClip as any }}
              >
                <Image
                  src={afterUrl}
                  alt={(isSpanish ? active?.afterImage?.altEs : active?.afterImage?.alt) || active?.afterImage?.alt || (isSpanish ? "Después" : "After")}
                  fill
                  sizes="(max-width: 768px) 100vw, 1000px"
                  className="beforeafter-img"
                  priority={false}
                />
              </div>

              <span className="beforeafter-badge before" aria-hidden>
                {isSpanish ? "ANTES" : "BEFORE"}
              </span>
              <span className="beforeafter-badge after" aria-hidden>
                {isSpanish ? "DESPUÉS" : "AFTER"}
              </span>

              <input
                className="beforeafter-range"
                type="range"
                min={0}
                max={100}
                value={percent}
                onChange={(e) => setPercent(Number(e.target.value))}
                aria-label={isSpanish ? "Arrastra para comparar antes y después" : "Drag to compare before and after"}
              />

              <div className="beforeafter-handle" style={{ left: `${percent}%` }} aria-hidden>
                <span className="beforeafter-handleLine" />
                <span className="beforeafter-handleKnob">
                  <SvgIcon
                    name="chevron-left"
                    size={18}
                    color="#0b0f19"
                    className="beforeafter-handleChevron"
                  />
                  <SvgIcon
                    name="chevron-right"
                    size={18}
                    color="#0b0f19"
                    className="beforeafter-handleChevron"
                  />
                </span>
              </div>
            </div>

            <div className="beforeafter-caption">{active.title}</div>

            {/* No dragging needed to understand it: the left side is
                the before, the right side the after. */}
            <p className="beforeafter-sideNote">
              {isSpanish
                ? "A la izquierda, el antes; a la derecha, el después."
                : "On the left, the before; on the right, the after."}
            </p>

            {comparisons.length > 1 && (
              <div className="beforeafter-thumbs" role="tablist" aria-label={isSpanish ? "Seleccionar comparación" : "Select comparison"}>
                {comparisons.map((c, idx) => {
                  const thumbUrl = c?.beforeImage?.asset?.url || c?.afterImage?.asset?.url;
                  if (!thumbUrl) return null;
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={`${idx}-${c.title}`}
                      type="button"
                      className={`beforeafter-thumb ${isActive ? "active" : ""}`}
                      onClick={() => setActiveIndex(idx)}
                      role="tab"
                      aria-selected={isActive}
                      aria-label={isSpanish ? `Ver comparación ${idx + 1}` : `View comparison ${idx + 1}`}
                    >
                      <span className="beforeafter-thumbImg">
                        <Image
                          src={thumbUrl}
                          alt={(isSpanish ? (c?.beforeImage?.altEs || c?.afterImage?.altEs) : (c?.beforeImage?.alt || c?.afterImage?.alt)) || c?.beforeImage?.alt || c?.afterImage?.alt || (isSpanish ? `Comparación ${idx + 1}` : `Comparison ${idx + 1}`)}
                          // Fixed 86x58 (the thumb button size): with `fill`
                          // + sizes="96px" Next.js shipped the full 15-entry
                          // srcset (~2.3 KB per thumb) even though the thumb
                          // never renders larger than 86px. Fixed dimensions
                          // emit only the 1x/2x entries (~0.3 KB) and render
                          // identically — the button is a fixed 86x58 box.
                          width={86}
                          height={58}
                          className="beforeafter-thumbImage"
                        />
                      </span>
                      <span className="beforeafter-thumbBadge">#{idx + 1}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="beforeafter-hint">
              <span className="beforeafter-hintIcon" aria-hidden>
                👆
              </span>
              {isSpanish ? "Arrastra el control a la izquierda o a la derecha para comparar antes y después" : "Drag the slider left or right to compare before and after"}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
