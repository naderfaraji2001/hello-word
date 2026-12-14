'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Pause } from '@phosphor-icons/react/dist/ssr/Pause';
import { Play } from '@phosphor-icons/react/dist/ssr/Play';
import styles from './logo-row.module.css';

type Logo = { name: string; src: string; height?: number; width?: number; badge?: boolean };

const pixelsPerSecond = 28;
const swipeRestMs = 750;

export function LogoRow({ label, logos, light = false }: {
  label: string;
  logos: readonly Logo[];
  light?: boolean;
}) {
  const id = useId();
  const viewportRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLUListElement>(null);
  const touching = useRef(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const group = groupRef.current;
    if (!viewport || !group || paused) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cycleWidth = group.getBoundingClientRect().width;
    let visible = false;
    let frame = 0;
    let previousTime = 0;
    let resumeAt = 0;
    let scroll = viewport.scrollLeft;
    let lastWrittenScroll = scroll;

    function advance(time: number) {
      if (!viewport) return;
      const elapsed = previousTime ? Math.min(time - previousTime, 50) : 0;
      previousTime = time;
      const currentScroll = viewport.scrollLeft;

      // Let the browser finish the swipe and its momentum before taking over again.
      if (currentScroll !== lastWrittenScroll) {
        scroll = lastWrittenScroll = currentScroll;
        resumeAt = time + swipeRestMs;
      }
      if (cycleWidth && !touching.current && time >= resumeAt && !viewport.matches(':focus-visible')) {
        scroll = (Math.max(0, scroll) + elapsed * pixelsPerSecond / 1000) % cycleWidth;
        viewport.scrollLeft = scroll;
        lastWrittenScroll = viewport.scrollLeft;
      }
      frame = requestAnimationFrame(advance);
    }

    function updateAnimation() {
      cancelAnimationFrame(frame);
      previousTime = 0;
      if (visible && !motion.matches) frame = requestAnimationFrame(advance);
    }

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateAnimation();
    });
    const resize = new ResizeObserver(([entry]) => {
      cycleWidth = entry.borderBoxSize[0].inlineSize;
    });
    visibility.observe(viewport);
    resize.observe(group);
    motion.addEventListener('change', updateAnimation);

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resize.disconnect();
      motion.removeEventListener('change', updateAnimation);
    };
  }, [paused]);

  return (
    <div className={styles.row} data-light={light || undefined}>
      <button
        className={styles.pause}
        type="button"
        aria-controls={id}
        aria-label={`Pause ${label.toLowerCase()} motion`}
        aria-pressed={paused}
        onClick={() => setPaused(value => !value)}
      >
        {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
      </button>
      <div
        id={id}
        className={styles.viewport}
        role="region"
        aria-label={label}
        tabIndex={0}
        ref={viewportRef}
        onTouchStart={() => { touching.current = true; }}
        onTouchEnd={event => { touching.current = event.touches.length > 0; }}
        onTouchCancel={event => { touching.current = event.touches.length > 0; }}
      >
        <div className={styles.track}>
          {[false, true].map(duplicate => (
            <ul
              key={String(duplicate)}
              ref={duplicate ? undefined : groupRef}
              className={styles.group}
              aria-hidden={duplicate || undefined}
            >
              {logos.map(({ name, src, height = 20, width = 154, badge }) => (
                <li key={name}>
                  <img src={src} alt={duplicate ? '' : name} className={badge ? styles.badge : undefined}
                    style={{ height, maxWidth: width }} draggable={false} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
