import { useState, useEffect, useRef, type MouseEvent, type PointerEvent } from 'react';
import { RotateCw, ShoppingBag, Volume2, VolumeX } from 'lucide-react';

type SpecimenTab = 'prisma' | 'tienda' | 'rendimiento';

interface SpecimenStageProps {
  reducedMotion: boolean;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
}

export function SpecimenStage({
  reducedMotion,
  isMusicPlaying,
  onToggleMusic,
}: SpecimenStageProps) {
  const [activeTab, setActiveTab] = useState<SpecimenTab>('prisma');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 40 });
  const [cartCount, setCartCount] = useState(2);
  const [cartPop, setCartPop] = useState(false);

  // Full 3D draggable cube physics state (runs RAF only while prisma tab & page are visible)
  const [cubeRotation, setCubeRotation] = useState({ x: -22, y: 34 });
  const [isDraggingCube, setIsDraggingCube] = useState(false);
  const [isHoveringCube, setIsHoveringCube] = useState(false);
  const cubeDragRef = useRef({
    dragging: false,
    hovering: false,
    lastX: 0,
    lastY: 0,
    rotX: -22,
    rotY: 34,
    velX: 0,
    velY: 0.34,
  });

  useEffect(() => {
    if (activeTab !== 'prisma') return;

    let rafId = 0;
    let lastTime = performance.now();
    let isVisible = !document.hidden;

    const tick = (now: number) => {
      if (!isVisible) return;
      const dt = Math.min((now - lastTime) / 16.6667, 2.5);
      lastTime = now;

      const state = cubeDragRef.current;

      if (!state.dragging) {
        const hasMomentum = Math.abs(state.velX) > 0.012 || Math.abs(state.velY) > 0.012;
        if (!reducedMotion || hasMomentum) {
          state.rotX += state.velX * dt;
          state.rotY += state.velY * dt;

          const damping = Math.pow(0.945, dt);
          state.velX *= damping;
          state.velY *= damping;

          if (!reducedMotion && !state.hovering) {
            state.velY += (0.34 - state.velY) * (1 - Math.pow(0.98, dt));
            const targetTiltX = -22 + Math.sin(now * 0.0011) * 5.5;
            state.rotX += (targetTiltX - state.rotX) * (1 - Math.pow(0.985, dt));
          }

          setCubeRotation({ x: state.rotX, y: state.rotY });
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible) {
        lastTime = performance.now();
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [activeTab, reducedMotion]);

  const handleCubePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingCube(true);
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0 }));
    cubeDragRef.current.dragging = true;
    cubeDragRef.current.lastX = e.clientX;
    cubeDragRef.current.lastY = e.clientY;
    cubeDragRef.current.velX = 0;
    cubeDragRef.current.velY = 0;
  };

  const handleCubePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const state = cubeDragRef.current;
    if (!state.dragging) return;
    e.stopPropagation();
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;

    const dRotY = dx * 0.72;
    const dRotX = -dy * 0.72;

    state.rotY += dRotY;
    state.rotX += dRotX;
    state.velY = dRotY * 0.55;
    state.velX = dRotX * 0.55;

    setCubeRotation({ x: state.rotX, y: state.rotY });
  };

  const handleCubePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!cubeDragRef.current.dragging) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    cubeDragRef.current.dragging = false;
    setIsDraggingCube(false);
  };

  const impulseCubeSpin = () => {
    cubeDragRef.current.velY += 6.2;
    cubeDragRef.current.velX += (Math.random() - 0.5) * 4.2;
  };

  const resetCubeAngle = () => {
    cubeDragRef.current.rotX = -22;
    cubeDragRef.current.rotY = 34;
    cubeDragRef.current.velX = 0;
    cubeDragRef.current.velY = 0.34;
    setCubeRotation({ x: -22, y: 34 });
  };

  const onMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || isDraggingCube) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 9,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const onMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 40 });
  };

  const addSampleItem = () => {
    setCartCount((c) => c + 1);
    setCartPop(true);
    setTimeout(() => setCartPop(false), 260);
  };

  return (
    <div
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className="relative h-full min-h-[370px] sm:min-h-[390px] rounded-3xl border border-[#22C55E]/35 dark:border-[#4ADE80]/20 bg-gradient-to-br from-white via-[#F1FDF5] to-[#DCFCE7]/85 dark:from-[#0D1610]/95 dark:via-[#0D1610]/95 dark:to-[#0D1610]/95 sm:backdrop-blur-md p-5 sm:p-7 flex flex-col justify-between gap-6 editorial-surface overflow-hidden select-none"
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Subtle reactive spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, rgba(34, 197, 94, 0.2), transparent 68%)`,
        }}
      />

      {/* Top Interactive Controls */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#16A34A]/20 dark:border-[#4ADE80]/15">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#DCFCE7] dark:bg-[#132218] border border-[#86EFAC] dark:border-[#243E2D]"
          role="tablist"
          aria-label="Demostraciones interactivas"
        >
          {(
            [
              { id: 'prisma', label: '01. Objeto 3D' },
              { id: 'tienda', label: '02. Tienda Viva' },
              { id: 'rendimiento', label: '03. Velocidad' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#16A34A] dark:bg-[#4ADE80] text-white dark:text-[#071A0E] shadow-xs'
                  : 'text-[#14532D] dark:text-[#9FC3AA] hover:text-[#0D3B1E] dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleMusic}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
            isMusicPlaying
              ? 'border-[#16A34A] dark:border-[#4ADE80] bg-[#DCFCE7] dark:bg-[#152B1D] text-[#14532D] dark:text-[#86EFAC]'
              : 'border-[#22C55E]/35 dark:border-[#4ADE80]/20 bg-[#ECFDF3] dark:bg-[#0A110C] text-[#15803D] dark:text-[#9FC3AA]'
          }`}
          title="Audio ambiental oficial 000GREEN"
        >
          {isMusicPlaying ? (
            <>
              <span className="flex items-end gap-[2px] h-3 w-3 justify-center" aria-hidden="true">
                <span className="w-[2px] h-full bg-[#16A34A] dark:bg-[#4ADE80] animate-sound-bar-1" />
                <span className="w-[2px] h-full bg-[#16A34A] dark:bg-[#4ADE80] animate-sound-bar-2" />
                <span className="w-[2px] h-full bg-[#16A34A] dark:bg-[#4ADE80] animate-sound-bar-3" />
              </span>
              <Volume2 className="w-3.5 h-3.5 sr-only" />
              <span>Sonando</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5" />
              <span>Música</span>
            </>
          )}
        </button>
      </div>

      {/* Center Stage Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-center">
        {activeTab === 'prisma' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center py-2">
            <div className="space-y-3">
              <div className="text-xs font-mono-num text-[#16A34A] dark:text-[#4ADE80] font-semibold">
                OBJETO 3D LIBRE
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0D3B1E] dark:text-[#ECF8EF] leading-tight">
                Geometría 3D <span className="italic font-normal text-[#16A34A] dark:text-[#4ADE80]">ultraligera</span> que puedes girar.
              </h2>
              <p className="text-xs sm:text-sm text-[#1B5130] dark:text-[#A4CBB1] leading-relaxed">
                Arrastra el cubo en cualquier dirección para explorarlo en 360° con física e
                inercia nativa a 60 cuadros por segundo.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={impulseCubeSpin}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#DCFCE7] dark:bg-[#14261A] border border-[#4ADE80] dark:border-[#2C4B36] text-xs font-semibold text-[#14532D] dark:text-[#ECF8EF] hover:bg-[#BBF7D0] dark:hover:bg-[#1B3524] hover:border-[#16A34A] dark:hover:border-[#4ADE80] transition-all active:scale-95 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80]" />
                  <span>Impulsar giro</span>
                </button>
                <button
                  type="button"
                  onClick={resetCubeAngle}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-[#15803D] dark:text-[#9FC3AA] hover:text-[#16A34A] dark:hover:text-[#4ADE80] cursor-pointer"
                >
                  Centrar
                </button>
              </div>
            </div>

            {/* Selected 3D Interactive Cube Element */}
            <div
              className={`relative flex flex-col items-center justify-center py-5 touch-none select-none ${
                isDraggingCube ? 'cursor-grabbing' : 'cursor-grab'
              }`}
              onPointerDown={handleCubePointerDown}
              onPointerMove={handleCubePointerMove}
              onPointerUp={handleCubePointerUp}
              onPointerCancel={handleCubePointerUp}
              onPointerEnter={() => {
                cubeDragRef.current.hovering = true;
                setIsHoveringCube(true);
              }}
              onPointerLeave={() => {
                cubeDragRef.current.hovering = false;
                setIsHoveringCube(false);
              }}
              onDoubleClick={resetCubeAngle}
              role="application"
              aria-label="Cubo 3D interactivo: arrastra para rotar en cualquier eje"
            >
              {/* Volumetric ambient emerald aura behind cube */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute w-40 h-40 rounded-full blur-2xl transition-all duration-300 ${
                  isDraggingCube
                    ? 'bg-[#22C55E]/35 dark:bg-[#4ADE80]/30 scale-110'
                    : isHoveringCube
                      ? 'bg-[#22C55E]/28 dark:bg-[#4ADE80]/22 scale-105'
                      : 'bg-[#22C55E]/18 dark:bg-[#4ADE80]/14 scale-100'
                }`}
              />

              <div className="cube-scene relative w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center">
                {/* Tilted 3D orbital track */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute w-40 h-40 sm:w-44 sm:h-44 rounded-full border border-dashed transition-colors duration-300 ${
                    isDraggingCube || isHoveringCube
                      ? 'border-[#16A34A]/55 dark:border-[#4ADE80]/55'
                      : 'border-[#16A34A]/30 dark:border-[#4ADE80]/25'
                  }`}
                  style={{
                    transform: `rotateX(74deg) rotateZ(${cubeRotation.y * 0.35}deg)`,
                  }}
                />

                {/* Smooth tactile scale spring */}
                <div
                  className="transition-transform duration-200 ease-out"
                  style={{
                    transform: isDraggingCube
                      ? 'scale(1.06)'
                      : isHoveringCube
                        ? 'scale(1.03)'
                        : 'scale(1)',
                  }}
                >
                  {/* Outer Glass Cube: exact 124px = 62px half-extent for airtight zero-seam edges */}
                  <div
                    className="relative w-[124px] h-[124px] cube-3d"
                    style={{
                      transform: `rotateX(${cubeRotation.x}deg) rotateY(${cubeRotation.y}deg)`,
                    }}
                  >
                    {[
                      { transform: 'translateZ(62px)', label: '000', sub: 'GREEN', accent: 'dot' as const },
                      { transform: 'rotateY(180deg) translateZ(62px)', label: 'WEB', sub: 'STUDIO', accent: 'browser' as const },
                      { transform: 'rotateY(90deg) translateZ(62px)', label: 'UI', sub: 'DESIGN', accent: 'bars' as const },
                      { transform: 'rotateY(-90deg) translateZ(62px)', label: 'UX', sub: 'FLOW', accent: 'nodes' as const },
                      { transform: 'rotateX(90deg) translateZ(62px)', label: '60FPS', sub: 'NATIVO', accent: 'wave' as const },
                      { transform: 'rotateX(-90deg) translateZ(62px)', label: '3D', sub: 'INTERACTIVO', accent: 'frame' as const },
                    ].map((face) => (
                      <div
                        key={face.label}
                        className="absolute inset-0 rounded-[18px] border border-[#16A34A]/85 dark:border-[#4ADE80]/75 bg-gradient-to-br from-[#BBF7D0]/65 via-[#86EFAC]/45 to-[#22C55E]/55 dark:from-[#184027]/68 dark:via-[#0D2818]/52 dark:to-[#07180E]/72 flex flex-col items-center justify-center gap-1 overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_0_24px_rgba(22,163,74,0.22)] dark:shadow-[inset_0_1px_0_rgba(134,239,172,0.32),inset_0_0_26px_rgba(74,222,128,0.22)]"
                        style={{ transform: face.transform }}
                      >
                        {/* Micro coordinate grid inside glass face */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 opacity-25 dark:opacity-20"
                          style={{
                            backgroundImage:
                              'linear-gradient(to right, rgba(34,197,94,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,197,94,0.45) 1px, transparent 1px)',
                            backgroundSize: '18px 18px',
                          }}
                        />

                        {/* Diagonal specular glass sheen */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent dark:via-[#86EFAC]/12"
                        />

                        {/* Corner precision brackets */}
                        <span className="pointer-events-none absolute top-2 left-2 w-2 h-2 border-t border-l border-[#15803D]/70 dark:border-[#86EFAC]/65 rounded-tl-[2px]" />
                        <span className="pointer-events-none absolute top-2 right-2 w-2 h-2 border-t border-r border-[#15803D]/70 dark:border-[#86EFAC]/65 rounded-tr-[2px]" />
                        <span className="pointer-events-none absolute bottom-2 left-2 w-2 h-2 border-b border-l border-[#15803D]/70 dark:border-[#86EFAC]/65 rounded-bl-[2px]" />
                        <span className="pointer-events-none absolute bottom-2 right-2 w-2 h-2 border-b border-r border-[#15803D]/70 dark:border-[#86EFAC]/65 rounded-br-[2px]" />

                        {/* Face miniature emblem */}
                        <div className="relative z-10 flex items-center justify-center h-3">
                          {face.accent === 'dot' && (
                            <span className="w-2 h-2 rounded-full bg-[#16A34A] dark:bg-[#4ADE80] shadow-[0_0_8px_#4ADE80]" />
                          )}
                          {face.accent === 'browser' && (
                            <span className="flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] dark:bg-[#4ADE80]" />
                              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]/60 dark:bg-[#4ADE80]/60" />
                              <span className="w-4 h-1 rounded-full bg-[#16A34A]/50 dark:bg-[#4ADE80]/50" />
                            </span>
                          )}
                          {face.accent === 'bars' && (
                            <span className="flex items-center gap-1">
                              <span className="w-3 h-1.5 rounded-full bg-[#16A34A] dark:bg-[#4ADE80]" />
                              <span className="w-2 h-1.5 rounded-full bg-[#16A34A]/55 dark:bg-[#4ADE80]/55" />
                            </span>
                          )}
                          {face.accent === 'nodes' && (
                            <span className="flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full border border-[#16A34A] dark:border-[#4ADE80]" />
                              <span className="w-3 h-[1.5px] bg-[#16A34A]/70 dark:bg-[#4ADE80]/70" />
                              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] dark:bg-[#4ADE80]" />
                            </span>
                          )}
                          {face.accent === 'wave' && (
                            <span className="flex items-end gap-[2px] h-2.5">
                              <span className="w-[2px] h-1.5 bg-[#16A34A] dark:bg-[#4ADE80]" />
                              <span className="w-[2px] h-2.5 bg-[#16A34A] dark:bg-[#4ADE80]" />
                              <span className="w-[2px] h-2 bg-[#16A34A] dark:bg-[#4ADE80]" />
                            </span>
                          )}
                          {face.accent === 'frame' && (
                            <span className="w-2.5 h-2.5 rounded-[3px] border border-[#16A34A] dark:border-[#4ADE80] rotate-45" />
                          )}
                        </div>

                        <span className="relative z-10 font-mono-num text-sm font-bold tracking-widest text-[#052E16] dark:text-[#ECFDF5] drop-shadow-[0_1px_1px_rgba(255,255,255,0.35)] dark:drop-shadow-[0_1px_6px_rgba(74,222,128,0.45)]">
                          {face.label}
                        </span>
                        <span className="relative z-10 font-mono-num text-[9px] font-semibold tracking-[0.18em] text-[#14532D]/85 dark:text-[#86EFAC]/85">
                          {face.sub}
                        </span>
                      </div>
                    ))}

                    {/* True 6-Faced 3D Inner Energy Core floating & counter-rotating inside */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-1/2 w-[50px] h-[50px] -ml-[25px] -mt-[25px] cube-core-3d"
                      style={{
                        transform: `rotateX(${-cubeRotation.x * 0.45}deg) rotateY(${-cubeRotation.y * 0.45}deg)`,
                      }}
                    >
                      {[
                        'translateZ(25px)',
                        'rotateY(180deg) translateZ(25px)',
                        'rotateY(90deg) translateZ(25px)',
                        'rotateY(-90deg) translateZ(25px)',
                        'rotateX(90deg) translateZ(25px)',
                        'rotateX(-90deg) translateZ(25px)',
                      ].map((t, idx) => (
                        <div
                          key={idx}
                          className="absolute inset-0 rounded-lg border border-[#DCFCE7]/80 dark:border-[#BBF7D0]/75 bg-gradient-to-br from-[#22C55E]/90 via-[#16A34A]/85 to-[#15803D]/95 dark:from-[#4ADE80]/85 dark:via-[#22C55E]/80 dark:to-[#16A34A]/90 shadow-[inset_0_0_12px_rgba(255,255,255,0.35),0_0_14px_rgba(74,222,128,0.35)]"
                          style={{ transform: t }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Ground shadow light pool & subtle interaction cue */}
              <div
                aria-hidden="true"
                className={`mt-1 h-2.5 w-24 rounded-full blur-md transition-all duration-300 ${
                  isDraggingCube
                    ? 'bg-[#16A34A]/45 dark:bg-[#4ADE80]/45 w-28'
                    : 'bg-[#16A34A]/25 dark:bg-[#4ADE80]/25'
                }`}
              />
              <span
                className={`mt-1.5 text-[10px] font-mono-num tracking-wider transition-opacity duration-200 ${
                  isDraggingCube
                    ? 'text-[#16A34A] dark:text-[#4ADE80] opacity-100'
                    : 'text-[#15803D]/80 dark:text-[#86EFAC]/75 opacity-85'
                }`}
              >
                {isDraggingCube ? 'ROTANDO 360°' : 'ARRASTRA EN 360° · DOBLE CLIC CENTRA'}
              </span>
            </div>
          </div>
        )}

        {activeTab === 'tienda' && (
          <div className="space-y-4 py-2">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono-num text-[#16A34A] dark:text-[#4ADE80] font-semibold">
                  CATÁLOGO E-COMMERCE
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#0D3B1E] dark:text-[#ECF8EF]">
                  Catálogo conectado directo a Instagram y correo
                </h2>
              </div>
              <div
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#DCFCE7] dark:bg-[#14261A] border border-[#86EFAC] dark:border-[#2C4B36] text-xs font-mono-num font-semibold text-[#14532D] dark:text-[#ECF8EF] transition-transform duration-200 shrink-0 ${
                  cartPop ? 'scale-110' : 'scale-100'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80]" />
                <span>{cartCount} items</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { title: 'Edición Menta', price: '₲ 235.000', tag: 'Disponible' },
                { title: 'Edición Primavera', price: '₲ 275.000', tag: 'Nuevo' },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#22C55E]/30 dark:border-[#4ADE80]/20 bg-[#ECFDF3] dark:bg-[#111E15] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-[11px] font-mono-num text-[#15803D] dark:text-[#8EB69B]">
                      {item.tag}
                    </div>
                    <div className="text-sm font-bold text-[#0D3B1E] dark:text-[#ECF8EF]">
                      {item.title}
                    </div>
                    <div className="text-xs font-mono-num text-[#16A34A] dark:text-[#4ADE80] mt-0.5">
                      {item.price}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={addSampleItem}
                    className="px-3 py-2 rounded-xl bg-[#16A34A] dark:bg-[#4ADE80] text-white dark:text-[#071A0E] text-xs font-semibold cursor-pointer active:scale-95 transition-transform"
                  >
                    + Sumar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'rendimiento' && (
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <div className="text-xs font-mono-num text-[#16A34A] dark:text-[#4ADE80] font-semibold">
                ARQUITECTURA OPTIMIZADA
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#0D3B1E] dark:text-[#ECF8EF]">
                Diseños vistosos que cargan en menos de un segundo.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { val: '< 200 KB', label: 'Carga inicial ligera' },
                { val: '60 fps', label: 'Animaciones fluidas' },
                { val: '100%', label: 'Adaptado a todo equipo' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#22C55E]/30 dark:border-[#4ADE80]/20 bg-[#ECFDF3] dark:bg-[#111E15] p-3.5"
                >
                  <div className="font-mono-num text-base sm:text-lg font-bold text-[#16A34A] dark:text-[#4ADE80]">
                    {stat.val}
                  </div>
                  <div className="text-[11px] text-[#15803D] dark:text-[#A4CBB1] mt-1">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
