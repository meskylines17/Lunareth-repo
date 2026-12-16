import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

interface WaveRevealProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}

export function WaveReveal({
  children,
  delayMs = 0,
  className = '',
}: WaveRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }

    const checkInView = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 48 && rect.bottom > -48) {
        setVisible(true);
        return true;
      }
      return false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.01,
        rootMargin: '48px 0px -8px 0px',
      }
    );

    observer.observe(el);

    const raf = window.requestAnimationFrame(() => {
      if (checkInView()) {
        observer.disconnect();
      }
    });

    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  const style = {
    '--wave-delay': `${delayMs}ms`,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      data-visible={visible ? 'true' : 'false'}
      style={style}
      className={`wave-item ${className}`}
    >
      {children}
    </div>
  );
}
