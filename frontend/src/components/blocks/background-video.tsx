'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

/*
 * BackgroundVideo — 06-COMPONENT-SPEC.md §BackgroundVideo. A muted, looping
 * video behind a hero, with the pause button WCAG 2.2.2 requires. Visitors who
 * ask their device for reduced motion get the poster until they press play.
 *
 * The parent must be `relative`; the video sits at z-0 and the button at z-20.
 */

export interface BackgroundVideoProps {
  src: string;
  fallbackSrc: string;
  poster: string;
}

export function BackgroundVideo({
  src,
  fallbackSrc,
  poster,
}: BackgroundVideoProps): ReactNode {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (
      video === null ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    video.muted = true;
    // A browser may refuse autoplay; the button then offers "Play".
    video.play().catch(() => undefined);
  }, [src]);

  const toggle = (): void => {
    const video = videoRef.current;
    if (video === null) {
      return;
    }
    if (video.paused) {
      video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  };

  return (
    <>
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          loop
          muted
          playsInline
          poster={poster}
          aria-hidden="true"
          onPlay={() => {
            setIsPlaying(true);
          }}
          onPause={() => {
            setIsPlaying(false);
          }}
          className="absolute inset-0 h-full w-full object-cover opacity-85"
        >
          <source src={src} type="video/mp4" />
          <source src={fallbackSrc} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/20 bg-gradient-to-b from-black/55 via-black/20 to-black/60" />
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-label={
          isPlaying ? 'Pause background video' : 'Play background video'
        }
        className="absolute right-6 bottom-6 z-20 flex size-12 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-black/70 text-white transition-colors hover:bg-black"
      >
        <svg
          aria-hidden="true"
          className="size-4 fill-current"
          viewBox="0 0 24 24"
        >
          {isPlaying ? (
            <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
          ) : (
            <path d="M5 3l14 9-14 9z" />
          )}
        </svg>
      </button>
    </>
  );
}
