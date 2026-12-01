import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
  reducedMotion: boolean;
}

export function Reveal({ children, delayMs = 0, className = '', reducedMotion }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <div
      ref={ref}
      className={className}
      style={
        reducedMotion
          ? undefined
          : {
              opacity: visible ? 1 : 0,
              transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 18px, 0)',
              transition: `opacity 540ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, transform 540ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`,
            }
      }
    >
      {children}
    </div>
  );
}

interface MagneticProps {
  children: ReactNode;
  strength?: number;
  className?: string;
  reducedMotion: boolean;
}

export function Magnetic({ children, strength = 0.25, className = '', reducedMotion }: MagneticProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setOffset({
      x: (e.clientX - cx) * strength,
      y: (e.clientY - cy) * strength,
    });
  };

  const handleLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-block ${className}`}
      style={{
        transform: reducedMotion ? undefined : `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition:
          offset.x === 0 && offset.y === 0
            ? 'transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1)'
            : 'transform 110ms ease-out',
      }}
    >
      {children}
    </div>
  );
}

interface KineticHeadlineProps {
  text: string;
  italicWords?: string[];
  reducedMotion: boolean;
}

export function KineticHeadline({ text, italicWords = [], reducedMotion }: KineticHeadlineProps) {
  const words = text.split(' ');
  return (
    <h1
      className="font-display font-semibold text-[#0D3B1E] dark:text-[#ECF8EF] text-balance tracking-tight leading-[1.03]"
      style={{ fontSize: 'clamp(2.45rem, 4.6vw, 4.2rem)' }}
    >
      {words.map((word, idx) => {
        const clean = word.replace(/[.,]/g, '').toLowerCase();
        const isItalic = italicWords.includes(clean);
        return (
          <span
            key={`${word}-${idx}`}
            className={`inline-block mr-[0.23em] transition-transform duration-200 ${
              reducedMotion ? '' : 'animate-word-glide hover:-translate-y-1'
            } ${isItalic ? 'italic font-medium text-[#16A34A] dark:text-[#4ADE80]' : ''}`}
            style={reducedMotion ? undefined : { animationDelay: `${idx * 48}ms` }}
          >
            {word}
          </span>
        );
      })}
    </h1>
  );
}

interface ScrollVelocityMarqueeProps {
  items: string[];
  reducedMotion: boolean;
}

export function ScrollVelocityMarquee({ items, reducedMotion }: ScrollVelocityMarqueeProps) {
  const [skew, setSkew] = useState(0);
  const lastScrollY = useRef(0);
  const decayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;
      lastScrollY.current = currentY;

      const clamped = Math.max(-5, Math.min(5, delta * 0.18));
      setSkew(clamped);

      if (decayTimer.current) clearTimeout(decayTimer.current);
      decayTimer.current = setTimeout(() => setSkew(0), 120);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (decayTimer.current) clearTimeout(decayTimer.current);
    };
  }, [reducedMotion]);

  const repeated = [...items, ...items];

  return (
    <div
      className="border-y border-[#16A34A]/25 dark:border-[#4ADE80]/15 bg-[#DCFCE7] dark:bg-[#0D1710] py-3.5 overflow-hidden select-none"
      aria-hidden="true"
    >
      <div
        className="animate-marquee text-xs tracking-[0.18em] uppercase text-[#14532D] dark:text-[#CBEFD7] font-semibold flex items-center gap-7"
        style={{
          transform: reducedMotion ? undefined : `skewX(${skew}deg)`,
          transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {repeated.map((label, idx) => (
          <span key={`${label}-${idx}`} className="inline-flex items-center gap-7 whitespace-nowrap">
            <span>{label}</span>
            <span className="text-[#16A34A] dark:text-[#4ADE80]">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}
