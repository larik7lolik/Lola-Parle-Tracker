import { useState } from 'react';
import type { Achievement } from '../lib/types';
import { ParisArt } from './ParisArt';
import { IconLock } from './icons';
import { haptic, hapticSuccess } from '../lib/tg';

interface Props {
  achievements: Achievement[];
  total: number;
}

const CATALOG: { id: string; title: string; art: Achievement['art'] }[] = [
  { id: 'first_hw', title: 'Premières pas', art: 'eiffel' },
  { id: 'first_lesson', title: 'Premier cours', art: 'montmartre' },
  { id: 'streak_7', title: 'Parisien', art: 'eiffel' },
  { id: 'podcasts_5', title: 'Mélomane', art: 'seine' },
  { id: 'pronunciation_1', title: 'Chef du prononc', art: 'montmartre' },
  { id: 'croissants_500', title: 'Gourmand', art: 'seine' },
  { id: 'perfect_week', title: 'Semaine parfaite', art: 'eiffel' },
  { id: 'first_note', title: 'Petit auteur', art: 'seine' },
];

/** Галерея достижений: открытки с Парижем, открываются как конверт (ТЗ, модуль 3). */
export function Achievements({ achievements, total }: Props) {
  const [opened, setOpened] = useState<Achievement | null>(null);
  const map = new Map(achievements.map((a) => [a.id, a]));

  return (
    <div className="animate-fade-up space-y-4 pb-2">
      <header>
        <p className="font-body text-sm italic text-taupe">Vos succès</p>
        <h1 className="text-h1 text-coffee">Открытки Парижа</h1>
        <p className="mt-1 font-body text-sm text-ink/70">
          Открыто {total} из {CATALOG.length} — только твои, без рейтингов 💛
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3">
        {CATALOG.map((c) => {
          const hit = map.get(c.id);
          const unlocked = Boolean(hit);
          return (
            <button
              key={c.id}
              onClick={() => {
                if (!hit) {
                  haptic('light');
                  return;
                }
                hapticSuccess();
                setOpened(hit);
              }}
              className={`overflow-hidden rounded-card border text-left shadow-soft transition-transform active:scale-[0.98] ${
                unlocked ? 'border-coffee/30 bg-white' : 'border-sand bg-sand/50'
              }`}
            >
              <div className="relative aspect-[8/5] w-full overflow-hidden">
                {unlocked ? (
                  <ParisArt variant={c.art} />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-sand">
                    <IconLock className="h-7 w-7 opacity-50" />
                    <span className="font-body text-[11px] text-taupe">конверт запечатан</span>
                  </div>
                )}
              </div>
              <div className="px-3 py-2.5">
                <p
                  className={`font-display text-sm font-semibold ${
                    unlocked ? 'text-coffee' : 'text-taupe'
                  }`}
                >
                  {c.title}
                </p>
                <p className="font-body text-[11px] text-ink/60">
                  {unlocked ? 'Открыто 🎉' : 'Ещё впереди'}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Открытие конверта */}
      {opened && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4" onClick={() => setOpened(null)}>
          <div className="absolute inset-0 bg-ink/50" />
          <div
            className="animate-pop-in relative w-full max-w-sm overflow-hidden rounded-modal bg-white shadow-lift"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[8/5] w-full">
              <ParisArt variant={opened.art} />
            </div>
            <div className="p-5 text-center">
              <p className="font-display text-xs font-medium uppercase tracking-[0.18em] text-taupe">
                Carte de Paris
              </p>
              <h3 className="mt-1 text-h3 text-coffee">{opened.title}</h3>
              <p className="mt-2 font-body text-sm italic text-ink/80">«{opened.message}»</p>
              <p className="mt-3 font-body text-xs text-taupe">
                {new Date(opened.unlockedAt).toLocaleDateString('ru-RU')}
              </p>
              <button onClick={() => setOpened(null)} className="btn-primary mt-4 h-12 w-full">
                Merci ! 🥐
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
