import { Monitor, Smartphone, Sparkles, Layers } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

interface ProjectArtworkProps {
  project: ProjectItem;
  viewport?: 'desktop' | 'mobile';
}

export function ProjectArtwork({ project, viewport = 'desktop' }: ProjectArtworkProps) {
  const isMobile = viewport === 'mobile';

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center p-5 overflow-hidden bg-gradient-to-br from-[#CCFCE0] via-[#ECFDF3] to-[#BBF7D0] dark:from-[#0C160F] dark:via-[#0F1B13] dark:to-[#132418] ${
        isMobile ? 'py-6' : ''
      }`}
    >
      <div
        aria-hidden="true"
        className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full pointer-events-none opacity-45 dark:opacity-20 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-125 group-hover:opacity-65 dark:group-hover:opacity-35"
        style={{ backgroundColor: project.accentHex, filter: 'blur(42px)' }}
      />

      <div
        className={`relative z-10 rounded-xl border border-[#4ADE80]/70 dark:border-[#2C4734] bg-[#F7FEF9] dark:bg-[#0A110C] shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035] group-hover:-translate-y-0.5 group-hover:border-[#16A34A]/80 dark:group-hover:border-[#4ADE80]/60 motion-reduce:group-hover:scale-100 motion-reduce:group-hover:translate-y-0 ${
          isMobile ? 'w-[220px] p-3.5' : 'w-full max-w-[430px] p-4'
        }`}
      >
        {/* Browser Header */}
        <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#BCEFD0] dark:border-[#1D3023] text-[10px] font-mono-num text-[#15803D] dark:text-[#98BBA3]">
          <span className="flex items-center gap-1.5">
            {isMobile ? (
              <Smartphone className="w-3 h-3 text-[#16A34A] dark:text-[#4ADE80]" />
            ) : (
              <Monitor className="w-3 h-3 text-[#16A34A] dark:text-[#4ADE80]" />
            )}
            <span>{project.id.toUpperCase()}</span>
          </span>
          <span className="font-semibold text-[#16A34A] dark:text-[#4ADE80]">
            {project.categoryLabel}
          </span>
        </div>

        {project.visualKind === 'cyber-store' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="h-2.5 w-24 rounded bg-[#D1F2DC] dark:bg-[#1E3626]" />
              <div className="h-5 w-16 rounded bg-[#22C55E]/20 border border-[#4ADE80]/60" />
            </div>
            <div className={`grid ${isMobile ? 'grid-cols-1 gap-2' : 'grid-cols-3 gap-2.5'}`}>
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#D8F2E1] dark:border-[#213829] bg-[#F5FCF7] dark:bg-[#101B13] p-2.5 space-y-2"
                >
                  <div className="aspect-square rounded bg-[#E1F8E9] dark:bg-[#17281D] flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" />
                  </div>
                  <div className="h-2 w-3/4 rounded bg-[#BEE8CC] dark:bg-[#24412D]" />
                  <div className="h-2 w-1/2 rounded bg-[#4ADE80]" />
                </div>
              ))}
            </div>
          </div>
        )}

        {project.visualKind === 'apparel-lab' && (
          <div className={`grid ${isMobile ? 'grid-cols-1 gap-2.5' : 'grid-cols-2 gap-3'} items-center`}>
            <div className="aspect-[4/3] rounded-lg border border-[#CBEAD4] dark:border-[#223B2B] bg-[#EAFBF1] dark:bg-[#112217] flex flex-col items-center justify-center gap-1.5">
              <Layers className="w-7 h-7 text-[#0D9488] dark:text-[#5EEAD4]" />
              <span className="text-[10px] font-mono-num font-semibold text-[#0F766E] dark:text-[#5EEAD4]">
                GIRO 360°
              </span>
            </div>
            <div className="space-y-2">
              <div className="h-3 w-4/5 rounded bg-[#B5E7C8] dark:bg-[#25442F]" />
              <div className="h-2 w-full rounded bg-[#DFF5E7] dark:bg-[#182B1F]" />
              <div className="flex gap-1.5 pt-1">
                {['38', '40', '42', '44'].map((sz, i) => (
                  <span
                    key={sz}
                    className={`px-2 py-1 rounded text-[10px] font-mono-num font-semibold border ${
                      i === 2
                        ? 'bg-[#16A34A] text-white border-[#16A34A] dark:bg-[#4ADE80] dark:text-[#071A0E] dark:border-[#4ADE80]'
                        : 'border-[#CBEAD4] dark:border-[#243E2D] text-[#2E533B] dark:text-[#A4C8B0] bg-[#F4FBF6] dark:bg-[#101C14]'
                    }`}
                  >
                    {sz}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {project.visualKind === 'landing-studio' && (
          <div className="space-y-3">
            <div className="rounded-lg border border-[#D5F2DF] dark:border-[#213829] bg-[#F3FCF6] dark:bg-[#101C14] p-3 space-y-2">
              <div className="h-2 w-20 rounded bg-[#84CC16]" />
              <div className="h-3.5 w-4/5 rounded bg-[#16A34A]/35 dark:bg-[#4ADE80]/35" />
              <div className="h-2 w-2/3 rounded bg-[#CDEED8] dark:bg-[#1E3325]" />
              <div className="pt-1 flex items-center gap-2">
                <div className="h-6 w-24 rounded bg-[#16A34A] dark:bg-[#4ADE80]" />
                <div className="h-6 w-20 rounded border border-[#A7E4BC] dark:border-[#2B4B36] bg-white dark:bg-[#0A110C]" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="h-10 rounded border border-[#D5F2DF] dark:border-[#213829] bg-[#F8FDF9] dark:bg-[#0E1711] p-2"
                >
                  <div className="h-2 w-8 rounded bg-[#4ADE80] mb-1.5" />
                  <div className="h-1.5 w-full rounded bg-[#D1F2DC] dark:bg-[#1E3325]" />
                </div>
              ))}
            </div>
          </div>
        )}

        {project.visualKind === 'mobile-catalog' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between rounded-md bg-[#F2FBF5] dark:bg-[#101C14] border border-[#D3F0DC] dark:border-[#213829] px-3 py-2">
              <div className="h-2 w-24 rounded bg-[#A8DFBA] dark:bg-[#2A4D36]" />
              <div className="h-2 w-10 rounded bg-[#16A34A] dark:bg-[#4ADE80]" />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[0, 1].map((n) => (
                <div
                  key={n}
                  className="rounded-lg bg-[#F6FCF8] dark:bg-[#101C14] border border-[#D3F0DC] dark:border-[#213829] p-2.5 space-y-2"
                >
                  <div className="h-14 rounded bg-[#DCFCE7] dark:bg-[#182E1F]" />
                  <div className="h-2 w-3/4 rounded bg-[#A8DFBA] dark:bg-[#284A33]" />
                  <div className="h-5 w-full rounded bg-[#22C55E] dark:bg-[#4ADE80]" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
