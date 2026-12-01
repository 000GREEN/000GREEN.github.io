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
  const [cubeRotation, setCubeRotation] = useState({ x: -20, y: 32 });
  const [isDraggingCube, setIsDraggingCube] = useState(false);
  const cubeDragRef = useRef({
    dragging: false,
    hovering: false,
    lastX: 0,
    lastY: 0,
    rotX: -20,
    rotY: 32,
    velX: 0,
    velY: 0.25,
  });

  useEffect(() => {
    if (activeTab !== 'prisma') return;

    let rafId = 0;
    let isVisible = !document.hidden;

    const tick = () => {
      if (!isVisible) return;
      const state = cubeDragRef.current;

      if (!state.dragging) {
        const hasMomentum = Math.abs(state.velX) > 0.01 || Math.abs(state.velY) > 0.01;
        if (!reducedMotion || hasMomentum) {
          state.rotX += state.velX;
          state.rotY += state.velY;

          state.velX *= 0.94;
          state.velY *= 0.94;

          if (!reducedMotion && !state.hovering) {
            state.velY += (0.28 - state.velY) * 0.02;
          }

          setCubeRotation({ x: state.rotX, y: state.rotY });
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible) {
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
    cubeDragRef.current.velY += 5.5;
    cubeDragRef.current.velX += (Math.random() - 0.5) * 3.5;
  };

  const resetCubeAngle = () => {
    cubeDragRef.current.rotX = -20;
    cubeDragRef.current.rotY = 32;
    cubeDragRef.current.velX = 0;
    cubeDragRef.current.velY = 0.25;
    setCubeRotation({ x: -20, y: 32 });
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
              className={`flex flex-col items-center justify-center py-4 touch-none select-none ${
                isDraggingCube ? 'cursor-grabbing' : 'cursor-grab'
              }`}
              onPointerDown={handleCubePointerDown}
              onPointerMove={handleCubePointerMove}
              onPointerUp={handleCubePointerUp}
              onPointerCancel={handleCubePointerUp}
              onPointerEnter={() => {
                cubeDragRef.current.hovering = true;
              }}
              onPointerLeave={() => {
                cubeDragRef.current.hovering = false;
              }}
              onDoubleClick={resetCubeAngle}
              role="application"
              aria-label="Cubo 3D interactivo: arrastra para rotar en cualquier eje"
            >
              <div className="cube-scene w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center">
                <div
                  className="relative w-24 h-24 sm:w-26 sm:h-26 cube-3d"
                  style={{
                    transform: `rotateX(${cubeRotation.x}deg) rotateY(${cubeRotation.y}deg)`,
                  }}
                >
                  {[
                    { transform: 'translateZ(50px)', label: '000' },
                    { transform: 'rotateY(180deg) translateZ(50px)', label: 'WEB' },
                    { transform: 'rotateY(90deg) translateZ(50px)', label: 'UI' },
                    { transform: 'rotateY(-90deg) translateZ(50px)', label: 'UX' },
                    { transform: 'rotateX(90deg) translateZ(50px)', label: '60FPS' },
                    { transform: 'rotateX(-90deg) translateZ(50px)', label: '3D' },
                  ].map((face) => (
                    <div
                      key={face.label}
                      className="absolute inset-0 rounded-xl border border-[#16A34A] dark:border-[#4ADE80]/75 bg-gradient-to-br from-[#BBF7D0]/95 via-[#86EFAC]/85 to-[#4ADE80]/80 dark:from-[#163621]/90 dark:to-[#0C1F13]/90 flex items-center justify-center font-mono-num text-xs font-bold tracking-wider text-[#064E3B] dark:text-[#86EFAC] shadow-[inset_0_0_16px_rgba(22,163,74,0.2)]"
                      style={{ transform: face.transform }}
                    >
                      {face.label}
                    </div>
                  ))}

                  {/* Inner Core Cube for extra 3D depth */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-6 rounded-lg bg-[#16A34A]/45 dark:bg-[#4ADE80]/30 border border-[#16A34A]/70 dark:border-[#86EFAC]/50"
                    style={{ transform: 'translateZ(0px)' }}
                  />
                </div>
              </div>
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
