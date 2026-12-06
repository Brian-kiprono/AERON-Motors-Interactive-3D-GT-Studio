import React, { useEffect, useRef } from 'react';
import { Play, Pause } from 'lucide-react';
import { CINEMATIC_CHAPTERS } from '../data/vehicles';
import { CinematicChapter } from '../types/configurator';

interface CinematicChaptersProps {
  activeChapterId: string | null;
  scrollSyncEnabled: boolean;
  onToggleScrollSync: () => void;
  onActivateChapter: (chapter: CinematicChapter) => void;
}

export const CinematicChapters: React.FC<CinematicChaptersProps> = ({
  activeChapterId,
  scrollSyncEnabled,
  onToggleScrollSync,
  onActivateChapter,
}) => {
  const chapterRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!scrollSyncEnabled) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-chapter-id');
            const found = CINEMATIC_CHAPTERS.find((c) => c.id === id);
            if (found) {
              onActivateChapter(found);
            }
          }
        }
      },
      {
        rootMargin: '-38% 0px -38% 0px',
        threshold: 0.15,
      },
    );

    Object.values(chapterRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [scrollSyncEnabled, onActivateChapter]);

  return (
    <div
      id="showcase"
      className="bg-[#0B0D10] border-t border-l-0 lg:border-l border-white/10 px-6 py-12 space-y-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-400">Cinematic Presentation</p>
          <h2 className="mt-1 text-xl font-semibold text-white tracking-tight">
            Engineering Tour
          </h2>
          <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
            Scroll or select a chapter below to glide the camera, shift lighting scenes, and reveal cabin & aero hardware.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleScrollSync}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            scrollSyncEnabled
              ? 'bg-amber-400/15 text-amber-300 border-amber-400/40'
              : 'bg-[#151922] text-zinc-300 border-white/12 hover:border-white/25'
          }`}
        >
          {scrollSyncEnabled ? (
            <>
              <Pause className="w-3.5 h-3.5" />
              <span>Auto-Sync On</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              <span>Auto-Sync Off</span>
            </>
          )}
        </button>
      </div>

      <div className="space-y-6">
        {CINEMATIC_CHAPTERS.map((chapter) => {
          const isActive = activeChapterId === chapter.id;
          return (
            <div
              key={chapter.id}
              ref={(el) => {
                chapterRefs.current[chapter.id] = el;
              }}
              data-chapter-id={chapter.id}
              className={`rounded-xl border p-5 transition-colors ${
                isActive
                  ? 'bg-[#141923] border-amber-400/60'
                  : 'bg-[#101319] border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono-tabular text-amber-400">
                  {chapter.index}. {chapter.subtitle}
                </span>
                <span className="text-[11px] font-mono-tabular text-zinc-400">
                  {chapter.environmentId.charAt(0).toUpperCase() + chapter.environmentId.slice(1)}
                </span>
              </div>

              <h3 className="mt-2 text-lg font-semibold text-white">{chapter.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">{chapter.description}</p>

              <div className="mt-4 pt-3 border-t border-white/8 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] text-zinc-500">{chapter.metricLabel}</p>
                  <p className="text-sm font-semibold text-white font-mono-tabular">
                    {chapter.metricValue}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onActivateChapter(chapter)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-amber-400 text-[#0B0D10] font-semibold'
                      : 'bg-[#1B212D] text-zinc-200 hover:bg-[#242C3B]'
                  }`}
                >
                  {isActive ? 'Inspecting' : 'Focus Camera'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
