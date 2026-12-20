"use client";

import { ZoomIn } from "lucide-react";

// One gallery video on a city page, presented like the service gallery
// videos: it leads the grid and plays on its own — autoplay, muted,
// looping, inline, poster while it loads, no controls in the grid. The
// figure matches the photo figures around it (4 / 3 box, cover, rounded
// corners) so the grid stays even. The muted property is forced through
// the ref because React only sets the attribute, and some browsers will
// not autoplay a video whose muted property is not set.
//
// When `onExpand` is provided, the video gains the same corner expand
// button the service gallery videos have: tapping it opens the
// expanded view, where the video plays large with controls. The
// wrapper reuses the service gallery's media box classes so the
// button shows on hover / focus and stays visible on touch devices,
// with inline overrides keeping this grid's 4 / 3 box, 12px corners
// and transparent background unchanged.
export default function CityGalleryVideo({
  src,
  poster,
  caption,
  onExpand,
}: {
  src: string;
  poster?: string;
  caption?: string;
  onExpand?: () => void;
}) {
  const video = (inBox: boolean) => (
    <video
      ref={(el) => {
        if (el) el.muted = true;
      }}
      src={src}
      poster={poster || undefined}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      style={
        inBox
          ? {
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }
          : {
              width: "100%",
              height: "auto",
              aspectRatio: "4 / 3",
              objectFit: "cover",
              borderRadius: "12px",
              display: "block",
            }
      }
    />
  );

  if (!onExpand) {
    return (
      <figure style={{ margin: 0 }}>
        {video(false)}
        <figcaption>{caption ?? ""}</figcaption>
      </figure>
    );
  }

  return (
    <figure style={{ margin: 0 }}>
      <div
        className="service-gallery-media"
        style={{
          aspectRatio: "4 / 3",
          borderRadius: "12px",
          background: "transparent",
          border: "none",
        }}
      >
        {video(true)}

        <button
          type="button"
          className="service-gallery-expandBtn service-gallery-expandBtn--corner"
          onClick={onExpand}
          aria-label="Expand video"
        >
          <ZoomIn size={18} aria-hidden="true" />
        </button>
      </div>
      <figcaption>{caption ?? ""}</figcaption>
    </figure>
  );
}
