"use client";

import { Dialog } from "@headlessui/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import CityGalleryVideo from "@/components/CityGalleryVideo";

// The "Our Work" gallery on city pages, with the same expanded view
// (lightbox) the service pages already have. In the grid nothing
// changes: videos lead and autoplay muted on a loop with no controls,
// photos sit in 4 / 3 figures with their captions underneath. Tapping
// a photo opens it full-screen; tapping a video's expand button opens
// it large with playback controls. The expanded view walks the same
// order as the grid (videos first, then photos) and mirrors the
// service gallery exactly: close button, previous/next buttons,
// keyboard arrows, swipe on touch (except when the swipe starts on
// the video itself), pagination dots, and the modal offset below the
// announcement bar and sticky header. It reuses the service gallery's
// global modal styles, so it looks and behaves like the one on the
// service pages. The large rendition of a photo is only requested
// when the expanded view renders it; grid thumbnails keep the widths
// they already use.
export type CityGalleryItem =
  | {
      kind: "video";
      src: string;
      poster?: string;
      title?: string;
      caption?: string;
    }
  | { kind: "image"; src: string; alt: string; caption?: string };

const GRID_STYLE = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: "16px",
} as const;

export default function CityGalleryClient({
  items,
}: {
  items: CityGalleryItem[];
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [topOffset, setTopOffset] = useState(0);
  const touchStartRef = useRef<{
    x: number;
    y: number;
    startedOnVideo: boolean;
  } | null>(null);

  useEffect(() => {
    if (items.length === 0) return;
    if (activeIndex < items.length) return;
    setActiveIndex(0);
  }, [items.length, activeIndex]);

  const openAt = (idx: number) => {
    setActiveIndex(idx);
    setOpen(true);
  };

  const goPrev = () => {
    if (items.length <= 1) return;
    setActiveIndex((idx) => (idx - 1 + items.length) % items.length);
  };

  const goNext = () => {
    if (items.length <= 1) return;
    setActiveIndex((idx) => (idx + 1) % items.length);
  };

  useEffect(() => {
    if (!open) return;

    const computeOffset = () => {
      const announcement = document.querySelector<HTMLElement>(".announcement-bar");
      const header = document.querySelector<HTMLElement>(".site-header");

      const announcementH = announcement?.getBoundingClientRect().height ?? 0;
      const headerH = header?.getBoundingClientRect().height ?? 0;
      setTopOffset(Math.max(0, Math.round(announcementH + headerH)));
    };

    computeOffset();
    window.addEventListener("resize", computeOffset);
    return () => window.removeEventListener("resize", computeOffset);
  }, [open ]);

  useEffect(() => {
    if (!open) return;
    if (items.length <= 1) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;

      const activeEl = document.activeElement as HTMLElement | null;
      const tag = activeEl?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (tag === "video") return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, items.length]);

  const onTouchStart = (e: React.TouchEvent) => {
    if (items.length <= 1) return;
    const touch = e.touches[0];
    const target = e.target as HTMLElement | null;
    const startedOnVideo = target?.closest("video") != null;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, startedOnVideo };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    if (start.startedOnVideo) return;
    if (items.length <= 1) return;

    const touch = e.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dy) > 50) return;
    if (Math.abs(dx) < 60) return;

    if (dx < 0) goNext();
    else goPrev();
  };

  if (items.length === 0) {
    return <div className="spr-gallery-grid" style={GRID_STYLE} />;
  }

  const active = items[activeIndex];

  return (
    <>
      <div className="spr-gallery-grid" style={GRID_STYLE}>
        {items.map((item, idx) => {
          if (item.kind === "video") {
            return (
              <CityGalleryVideo
                key={`city-gallery-video-${idx}`}
                src={item.src}
                poster={item.poster}
                caption={item.caption ?? item.title ?? ""}
                onExpand={() => openAt(idx)}
              />
            );
          }

          return (
            <figure key={`city-gallery-image-${idx}`} style={{ margin: 0 }}>
              <button
                type="button"
                className="service-gallery-media service-gallery-mediaBtn"
                onClick={() => openAt(idx)}
                aria-label="Expand image"
                style={{
                  width: "100%",
                  aspectRatio: "4 / 3",
                  borderRadius: "12px",
                  background: "transparent",
                  border: "none",
                }}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={900}
                  height={675}
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />

                <span
                  className="service-gallery-zoomBadge service-gallery-zoomBadge--center"
                  aria-hidden="true"
                >
                  <ZoomIn size={18} />
                </span>
              </button>
              <figcaption>{item.caption ?? ""}</figcaption>
            </figure>
          );
        })}
      </div>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        className="service-gallery-modal"
        style={{
          ["--gallery-top-offset" as any]: `${topOffset}px`,
        }}
      >
        <div className="service-gallery-modalOverlay" aria-hidden="true" />

        <div className="service-gallery-modalWrap" onClick={() => setOpen(false)}>
          <Dialog.Panel className="service-gallery-modalPanel">
            <button
              type="button"
              className="service-gallery-modalClose"
              onClick={() => setOpen(false)}
              aria-label="Close"
            >
              <X size={18} />
            </button>

            {items.length > 1 && (
              <>
                <button
                  type="button"
                  className="service-gallery-modalNavBtn service-gallery-modalNavBtn--prev"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrev();
                  }}
                  aria-label="Previous"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  type="button"
                  className="service-gallery-modalNavBtn service-gallery-modalNavBtn--next"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNext();
                  }}
                  aria-label="Next"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}

            {active.kind === "image" ? (
              <div className="service-gallery-modalMedia">
                <div
                  className="service-gallery-modalContent"
                  onClick={(e) => e.stopPropagation()}
                  onTouchStart={onTouchStart}
                  onTouchEnd={onTouchEnd}
                >
                  <Image
                    src={active.src}
                    alt={active.alt}
                    width={1600}
                    height={1200}
                    className="service-gallery-modalImg"
                    sizes="(max-width: 900px) 92vw, 1100px"
                    priority
                  />
                </div>

                {items.length > 1 && (
                  <div
                    className="service-gallery-modalPagination"
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Gallery pagination"
                    role="navigation"
                  >
                    {items.map((_, idx) => (
                      <button
                        key={`gallery-dot-${idx}`}
                        type="button"
                        className={
                          idx === activeIndex
                            ? "service-gallery-modalDot service-gallery-modalDot--active"
                            : "service-gallery-modalDot"
                        }
                        aria-label={`Go to item ${idx + 1}`}
                        aria-current={idx === activeIndex ? "true" : undefined}
                        onClick={() => setActiveIndex(idx)}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="service-gallery-modalMedia">
                <div
                  className="service-gallery-modalContent"
                  onClick={(e) => e.stopPropagation()}
                  onTouchStart={onTouchStart}
                  onTouchEnd={onTouchEnd}
                >
                  <video
                    className="service-gallery-modalVideo"
                    controls
                    preload="metadata"
                    playsInline
                    poster={active.poster || undefined}
                    src={active.src}
                    onError={(e) => {
                      // eslint-disable-next-line no-console
                      console.error(
                        "City gallery modal video failed to load:",
                        active.src,
                        e.currentTarget.error
                      );
                    }}
                  >
                    Your browser does not support the video tag.
                  </video>

                  {(active.title || active.caption) && (
                    <div className="service-gallery-modalCaption">
                      {active.title && (
                        <div className="service-gallery-captionTitle">{active.title}</div>
                      )}
                      {active.caption && (
                        <div className="service-gallery-captionText">{active.caption}</div>
                      )}
                    </div>
                  )}
                </div>

                {items.length > 1 && (
                  <div
                    className="service-gallery-modalPagination"
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Gallery pagination"
                    role="navigation"
                  >
                    {items.map((_, idx) => (
                      <button
                        key={`gallery-dot-${idx}`}
                        type="button"
                        className={
                          idx === activeIndex
                            ? "service-gallery-modalDot service-gallery-modalDot--active"
                            : "service-gallery-modalDot"
                        }
                        aria-label={`Go to item ${idx + 1}`}
                        aria-current={idx === activeIndex ? "true" : undefined}
                        onClick={() => setActiveIndex(idx)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </Dialog.Panel>
        </div>
      </Dialog>
    </>
  );
}
