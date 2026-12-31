'use client';

import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';

import { Container } from '@/components/layout/container';
import { IconButton } from '@/components/primitives/icon-button';
import type { Announcement } from '@/types/api';

/*
 * AnnouncementBar — 06-COMPONENT-SPEC.md §SiteFooter, SocialLinks,
 * AnnouncementBar, Breadcrumbs. Above the header, rendered by PageShell only
 * when `global.announcement !== null`, so every route carries it.
 *
 * Client, per the register in §0: the dismissal is persisted to sessionStorage.
 * The key is a hash of the announcement text, so changed copy reappears for
 * someone who dismissed the previous notice.
 *
 * The stored flag is read in an effect rather than during render. Reading
 * sessionStorage while rendering would disagree with the server-rendered HTML
 * and trip a hydration error; the cost is that a dismissed bar is briefly
 * present on first paint, which lasts one frame and only within a session.
 *
 * Height is published to the document as `--announcement-bar-height` because
 * the Home header is `position: fixed` over the hero and would otherwise cover
 * the bar. globals.css offsets that header by this value. It is measured rather
 * than tokenised because the copy wraps to two or three lines on narrow
 * viewports, and it is removed on dismissal so the header returns to the top.
 */

export interface AnnouncementBarProps {
  announcement: Announcement;
}

const STORAGE_PREFIX = 'gotg:announcement-dismissed:';

/*
 * FNV-1a, 32-bit, rendered base-36. Not a security hash — it only has to change
 * when the copy changes and stay stable across reloads of the same copy.
 */
function hashText(text: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36);
}

export function AnnouncementBar({
  announcement,
}: AnnouncementBarProps): ReactNode {
  const { text, href } = announcement;
  const [dismissed, setDismissed] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const storageKey = `${STORAGE_PREFIX}${hashText(text)}`;

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(storageKey) === '1') {
        setDismissed(true);
      }
    } catch {
      // Private-mode or blocked storage: the bar simply stays dismissible
      // for this page view and reappears on the next one.
    }
  }, [storageKey]);

  useEffect(() => {
    const element = barRef.current;
    const root = document.documentElement;

    if (dismissed || !element) {
      root.style.removeProperty('--announcement-bar-height');
      return undefined;
    }

    const publishHeight = (): void => {
      root.style.setProperty(
        '--announcement-bar-height',
        `${element.offsetHeight}px`,
      );
    };

    publishHeight();
    const observer = new ResizeObserver(publishHeight);
    observer.observe(element);

    return () => {
      observer.disconnect();
      root.style.removeProperty('--announcement-bar-height');
    };
  }, [dismissed]);

  if (dismissed) {
    return null;
  }

  const handleDismiss = (): void => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(storageKey, '1');
    } catch {
      // See above: a failed write only costs the persistence, not the dismissal.
    }
  };

  const style: CSSProperties = { zIndex: 'var(--z-raised)' };

  return (
    <div
      ref={barRef}
      role="region"
      aria-label="Announcement"
      className="relative bg-danger text-ink-inverse"
      style={style}
    >
      <Container as="div">
        <div className="flex items-center justify-between gap-3 py-2">
          <p className="font-body text-body-sm font-medium">
            {href === undefined ? (
              text
            ) : (
              <Link
                href={href}
                className="underline decoration-2 underline-offset-2 hover:no-underline"
              >
                {text}
              </Link>
            )}
          </p>
          <IconButton
            icon="close"
            label="Dismiss announcement"
            size="sm"
            onClick={handleDismiss}
            className="gotg-announcement-dismiss shrink-0"
          />
        </div>
      </Container>
    </div>
  );
}
