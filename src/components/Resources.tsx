import { useMemo, useState } from 'react';
import type { Resource } from '../lib/types';
import { IconPlay, IconChat } from './icons';
import { haptic } from '../lib/tg';

interface Props {
  resources: Resource[];
  onOpenResource: (r: Resource) => void;
  onOpenLola: () => void;
}

type SortMode = 'level' | 'date';

const LEVEL_ORDER: Record<string, number> = { A1: 0, 'A1-B2': 1, A2: 2, B1: 3, B2: 4 };

/** Раздел полезных материалов «Ressources» (ТЗ, модуль 4). */
export function Resources({ resources, onOpenResource, onOpenLola }: Props) {
  const [sort, setSort] = useState<SortMode>('level');
  const [filter, setFilter] = useState<'all' | 'video' | 'podcast'>('all');

  const list = useMemo(() => {
    let out = [...resources];
    if (filter !== 'all') out = out.filter((r) => r.type === filter);
    out.sort((a, b) =>
      sort === 'level'
        ? (LEVEL_ORDER[a.levelTag] ?? 9) - (LEVEL_ORDER[b.levelTag] ?? 9)
        : +new Date(b.addedAt) - +new Date(a.addedAt),
    );
    return out;
  }, [resources, sort, filter]);

  return (
    <div className="animate-fade-up space-y-4 pb-2">
      <header>
        <p className="font-body text-sm italic text-taupe">Pour progresser</p>
        <h1 className="text-h1 text-coffee">Ressources</h1>
        <p className="mt-1 font-body text-sm text-ink/70">Видео и подкасты — смотри и слушай в своём темпе.</p>
      </header>

      {/* Сортировка и фильтр */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setSort('level')}
          className={`chip ${sort === 'level' ? '!bg-coffee !text-white' : ''}`}
        >
          По уровню
        </button>
        <button
          onClick={() => setSort('date')}
          className={`chip ${sort === 'date' ? '!bg-coffee !text-white' : ''}`}
        >
          По дате
        </button>
        <span className="mx-1 w-px shrink-0 bg-sand" />
        {(['all', 'video', 'podcast'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`chip ${filter === f ? '!bg-coffee !text-white' : ''}`}
          >
            {f === 'all' ? 'Все' : f === 'video' ? 'Видео 🎬' : 'Подкасты 🎧'}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {list.map((r) => (
          <article key={r.id} className="card overflow-hidden !p-0">
            {/* Обложка — фирменный градиент вместо внешних картинок */}
            <div
              className="relative flex h-24 items-center justify-between px-4"
              style={{
                background:
                  'linear-gradient(135deg, #E6D1B5 0%, #C7A98A 55%, #A67C58 100%)',
              }}
            >
              <div>
                <span className="chip">{r.levelTag}</span>
                <p className="mt-1.5 font-display text-lg font-semibold text-white">
                  {r.type === 'video' ? '🎬' : '🎧'} {r.type === 'video' ? 'Video' : 'Podcast'}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/25">
                <IconPlay className="h-7 w-7 stroke-white" />
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-display text-base font-semibold text-ink">{r.title}</h3>
              <p className="mt-1 font-body text-sm text-ink/70">{r.description}</p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => {
                    haptic('light');
                    onOpenResource(r);
                  }}
                  className="btn-primary h-11 flex-1 text-sm"
                >
                  {r.type === 'video' ? 'Смотреть' : 'Слушать'}
                </button>
              </div>
            </div>
          </article>
        ))}

        {list.length === 0 && (
          <div className="card text-center">
            <p className="font-body text-sm text-ink/70">Пока пусто — репетитор скоро добавит материалы ☕</p>
          </div>
        )}
      </div>

      <button onClick={onOpenLola} className="btn-ghost h-12 w-full text-sm">
        <IconChat className="h-5 w-5" />
        Не нашёл материал? Спроси репетитора
      </button>
    </div>
  );
}
