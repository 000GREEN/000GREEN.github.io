import { useEffect, useRef } from 'react';

interface AmbientCanvasProps {
  theme: 'light' | 'dark';
  reducedMotion: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  radius: number;
  alpha: number;
  depth: number;
  tone: number;
  phase: number;
  orbitSign: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export function AmbientCanvas({ theme, reducedMotion }: AmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({
    x: -9999,
    y: -9999,
    smoothX: -9999,
    smoothY: -9999,
    vx: 0,
    vy: 0,
    active: false,
    lastTouchTime: 0,
  });
  const ripplesRef = useRef<Ripple[]>([]);
  const scrollDeltaRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animId = 0;
    let isVisible = !document.hidden;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let lastScrollY = window.scrollY;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let lastFrameTime = performance.now();

    const getParticleCount = (w: number, h: number) => {
      if (w < 640) return 18;
      if (w < 1024) return 26;
      return Math.min(38, Math.max(24, Math.floor((w * h) / 36000)));
    };

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    const isDark = theme === 'dark';
    const glowRadius = 210;
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = glowRadius * 2;
    glowCanvas.height = glowRadius * 2;
    const glowCtx = glowCanvas.getContext('2d');
    if (glowCtx) {
      const grad = glowCtx.createRadialGradient(glowRadius, glowRadius, 0, glowRadius, glowRadius, glowRadius);
      grad.addColorStop(0, isDark ? 'rgba(74, 222, 128, 0.16)' : 'rgba(34, 197, 94, 0.20)');
      grad.addColorStop(0.55, isDark ? 'rgba(34, 197, 94, 0.05)' : 'rgba(134, 239, 172, 0.10)');
      grad.addColorStop(1, 'rgba(74, 222, 128, 0)');
      glowCtx.fillStyle = grad;
      glowCtx.fillRect(0, 0, glowCanvas.width, glowCanvas.height);
    }

    const particles: Particle[] = Array.from({ length: getParticleCount(width, height) }, (_, i) => {
      const baseVx = (Math.random() - 0.5) * 0.36;
      const baseVy = (Math.random() - 0.5) * 0.36;
      const depth = 0.6 + Math.random() * 0.9;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: baseVx,
        vy: baseVy,
        baseVx,
        baseVy,
        radius: 1.8 + Math.random() * 2.4,
        alpha: 0.38 + Math.random() * 0.44,
        depth,
        tone: Math.random(),
        phase: Math.random() * Math.PI * 2,
        orbitSign: i % 2 === 0 ? 1 : -1,
      };
    });

    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 120);
    };

    const updatePointerPosition = (clientX: number, clientY: number, isTouch: boolean) => {
      const prevX = pointerRef.current.active ? pointerRef.current.x : clientX;
      const prevY = pointerRef.current.active ? pointerRef.current.y : clientY;
      pointerRef.current.vx = Math.max(-28, Math.min(28, clientX - prevX));
      pointerRef.current.vy = Math.max(-28, Math.min(28, clientY - prevY));
      pointerRef.current.x = clientX;
      pointerRef.current.y = clientY;
      if (!pointerRef.current.active) {
        pointerRef.current.smoothX = clientX;
        pointerRef.current.smoothY = clientY;
      }
      pointerRef.current.active = true;
      if (isTouch) {
        pointerRef.current.lastTouchTime = performance.now();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointerPosition(e.clientX, e.clientY, e.pointerType !== 'mouse');
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      updatePointerPosition(e.clientX, e.clientY, e.pointerType !== 'mouse');

      ripplesRef.current.push({
        x: e.clientX,
        y: e.clientY,
        radius: 10,
        maxRadius: width < 640 ? 170 : 240,
        alpha: theme === 'dark' ? 0.52 : 0.46,
      });
      if (ripplesRef.current.length > 4) {
        ripplesRef.current.shift();
      }

      const pushRadius = width < 640 ? 190 : 240;
      const pushRadiusSq = pushRadius * pushRadius;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - e.clientX;
        const dy = p.y - e.clientY;
        const distSq = dx * dx + dy * dy;
        if (distSq < pushRadiusSq && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const falloff = (pushRadius - dist) / pushRadius;
          const push = falloff * 5.2 * p.depth;
          p.vx += (dx / dist) * push;
          p.vy += (dy / dist) * push;
        }
      }
    };

    const onScroll = () => {
      const nowY = window.scrollY;
      const dy = nowY - lastScrollY;
      lastScrollY = nowY;
      scrollDeltaRef.current += dy * 0.09;
    };

    const LINK_DIST = width < 640 ? 120 : 148;
    const LINK_DIST_SQ = LINK_DIST * LINK_DIST;
    const CURSOR_LINK_DIST = width < 640 ? 165 : 210;
    const CURSOR_LINK_SQ = CURSOR_LINK_DIST * CURSOR_LINK_DIST;
    const CURSOR_FORCE_DIST = 220;
    const CURSOR_FORCE_SQ = CURSOR_FORCE_DIST * CURSOR_FORCE_DIST;

    const drawFrame = (now: number) => {
      if (!isVisible) return;

      const dt = Math.min(2.2, Math.max(0.5, (now - lastFrameTime) / 16.667));
      lastFrameTime = now;

      if (
        pointerRef.current.active &&
        pointerRef.current.lastTouchTime > 0 &&
        now - pointerRef.current.lastTouchTime > 1200
      ) {
        pointerRef.current.active = false;
      }

      ctx.clearRect(0, 0, width, height);

      const primaryRgb = isDark ? '74, 222, 128' : '22, 163, 74';
      const brightRgb = isDark ? '163, 230, 53' : '34, 197, 94';
      const haloRgb = isDark ? '134, 239, 172' : '16, 185, 129';

      if (pointerRef.current.active) {
        const lerp = 1 - Math.pow(0.84, dt);
        pointerRef.current.smoothX += (pointerRef.current.x - pointerRef.current.smoothX) * lerp;
        pointerRef.current.smoothY += (pointerRef.current.y - pointerRef.current.smoothY) * lerp;

        ctx.drawImage(
          glowCanvas,
          pointerRef.current.smoothX - glowRadius,
          pointerRef.current.smoothY - glowRadius
        );
      }

      const scrollStep = scrollDeltaRef.current * dt;
      scrollDeltaRef.current *= Math.pow(0.85, dt);

      for (let r = ripplesRef.current.length - 1; r >= 0; r--) {
        const rip = ripplesRef.current[r];
        rip.radius += ((rip.maxRadius - rip.radius) * 0.085 + 2.1) * dt;
        rip.alpha *= Math.pow(0.93, dt);
        if (rip.alpha < 0.02 || rip.radius >= rip.maxRadius) {
          ripplesRef.current.splice(r, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${primaryRgb}, ${rip.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      const dampFactor = Math.pow(0.97, dt);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let cursorBoost = 0;

        if (!reducedMotion) {
          p.phase += 0.015 * dt * p.depth;
          const driftX = Math.cos(p.phase) * 0.008;
          const driftY = Math.sin(p.phase * 0.85) * 0.008;

          if (pointerRef.current.active) {
            const dx = pointerRef.current.smoothX - p.x;
            const dy = pointerRef.current.smoothY - p.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < CURSOR_FORCE_SQ && distSq > 1) {
              const dist = Math.sqrt(distSq);
              const proximity = (CURSOR_FORCE_DIST - dist) / CURSOR_FORCE_DIST;
              cursorBoost = proximity;

              const nx = dx / dist;
              const ny = dy / dist;

              const swirl = 0.042 * proximity * p.depth * p.orbitSign;
              p.vx += (-ny * swirl + pointerRef.current.vx * 0.009 * proximity) * dt;
              p.vy += (nx * swirl + pointerRef.current.vy * 0.009 * proximity) * dt;

              const targetGap = 96;
              if (dist < targetGap) {
                const repel = ((targetGap - dist) / targetGap) * 0.16 * dt;
                p.vx -= nx * repel;
                p.vy -= ny * repel;
              } else {
                const attract = proximity * 0.022 * dt;
                p.vx += nx * attract;
                p.vy += ny * attract;
              }
            }
          }

          p.vx = p.vx * dampFactor + (p.baseVx + driftX - p.vx) * 0.022 * dt;
          p.vy = p.vy * dampFactor + (p.baseVy + driftY - p.vy) * 0.022 * dt;

          const speedSq = p.vx * p.vx + p.vy * p.vy;
          if (speedSq > 25) {
            const s = 5 / Math.sqrt(speedSq);
            p.vx *= s;
            p.vy *= s;
          }

          p.x += p.vx * p.depth * dt;
          p.y += p.vy * p.depth * dt - scrollStep * p.depth;

          if (p.x < -18) p.x = width + 18;
          if (p.x > width + 18) p.x = -18;
          if (p.y < -18) p.y = height + 18;
          if (p.y > height + 18) p.y = -18;
        }

        const rgb = p.tone > 0.58 ? brightRgb : primaryRgb;
        const activeRadius = p.radius + cursorBoost * 2.2;
        const activeAlpha = Math.min(0.95, p.alpha + cursorBoost * 0.42 + (isDark ? 0 : 0.08));

        if (cursorBoost > 0.25) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, activeRadius + 4.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${haloRgb}, ${cursorBoost * (isDark ? 0.22 : 0.24)})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, activeRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${activeAlpha})`;
        ctx.fill();

        if (pointerRef.current.active && !reducedMotion) {
          const pdx = pointerRef.current.smoothX - p.x;
          const pdy = pointerRef.current.smoothY - p.y;
          const pDistSq = pdx * pdx + pdy * pdy;
          if (pDistSq < CURSOR_LINK_SQ) {
            const pd = Math.sqrt(pDistSq);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointerRef.current.smoothX, pointerRef.current.smoothY);
            ctx.strokeStyle = `rgba(${brightRgb}, ${(1 - pd / CURSOR_LINK_DIST) * (isDark ? 0.36 : 0.34)})`;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }
        }

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < LINK_DIST_SQ) {
            const d = Math.sqrt(dSq);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${primaryRgb}, ${(1 - d / LINK_DIST) * (isDark ? 0.2 : 0.26)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      pointerRef.current.vx *= Math.pow(0.84, dt);
      pointerRef.current.vy *= Math.pow(0.84, dt);

      if (!reducedMotion && isVisible) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
      if (isVisible && !reducedMotion) {
        lastFrameTime = performance.now();
        cancelAnimationFrame(animId);
        animId = requestAnimationFrame(drawFrame);
      } else {
        cancelAnimationFrame(animId);
      }
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    animId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(animId);
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [theme, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 opacity-95"
    />
  );
}
