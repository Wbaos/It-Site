"use client";

// One gallery video on a city page, presented like the service gallery
// videos: it leads the grid and plays on its own — autoplay, muted,
// looping, inline, poster while it loads, no controls in the grid. The
// figure matches the photo figures around it (4 / 3 box, cover, rounded
// corners) so the grid stays even. The muted property is forced through
// the ref because React only sets the attribute, and some browsers will
// not autoplay a video whose muted property is not set.
export default function CityGalleryVideo({
  src,
  poster,
  caption,
}: {
  src: string;
  poster?: string;
  caption?: string;
}) {
  return (
    <figure style={{ margin: 0 }}>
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
        style={{
          width: "100%",
          height: "auto",
          aspectRatio: "4 / 3",
          objectFit: "cover",
          borderRadius: "12px",
          display: "block",
        }}
      />
      <figcaption>{caption ?? ""}</figcaption>
    </figure>
  );
}
