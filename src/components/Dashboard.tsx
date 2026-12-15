import { useEffect, useRef, useState } from 'react';
import type { User } from '../lib/types';
import { LEVEL_NAMES, LEVELS } from '../lib/config';
import { IconFlame, IconPlus } from './icons';

/** Плавный «отсчёт» цифр при обновлении баланса (ТЗ: анимация появления). */
function useCountUp(target: number, duration = 700): number {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    const from = fromRef.current;
    if (from === target) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(from + (target - from) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

function levelInfo(total: number) {
  for (const l of LEVELS) {
    if (total < l.to) {
      return {
        level: l.level,
        name: LEVEL_NAMES[l.level],
        progress: Math.min(100, Math.round(((total - l.from) / (l.to - l.from)) * 100)),
        left: l.to - total,
        next: LEVELS[LEVELS.indexOf(l) + 1]?.level ?? null,
      };
    }
  }
  const last = LEVELS[LEVELS.length - 1];
  return { level: last.level, name: LEVEL_NAMES[last.level], progress: 100, left: 0, next: null };
}

interface Props {
  user: User;
  photoUrl?: string;
  onLogActivity: () => void;
  onOpenLola: () => void;
}

export function Dashboard({ user, photoUrl, onLogActivity, onOpenLola }: Props) {
  const balance = useCountUp(user.croissantsBalance);
  const lvl = levelInfo(user.croissantsTotal);
  const streakBroken = user.streakDays === 0;
  const [photoOk, setPhotoOk] = useState(true);
  const showPhoto = Boolean(photoUrl) && photoOk;

  return (
    <div className="animate-fade-up space-y-4 pb-2">
      {/* Приветствие */}
      <header className="flex items-center gap-3">
        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-sand bg-coffee">
          {showPhoto ? (
            <img
              src={photoUrl}
              alt={user.name}
              onError={() => setPhotoOk(false)}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-display text-lg font-bold text-white">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <p className="font-body text-sm italic text-taupe">Lola Parle · votre espace</p>
          <h1 className="text-h1 text-coffee">
            Bonjour, {user.name}! <span className="align-middle">☕</span>
          </h1>
        </div>
      </header>

      {/* Баланс круассанов */}
      <section className="card relative overflow-hidden text-center">
        <div
          className="absolute inset-x-0 top-0 h-16 opacity-40"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.7), rgba(255,255,255,0))',
          }}
        />
        <p className="relative font-display text-xs font-medium uppercase tracking-[0.18em] text-taupe">
          Vos croissants
        </p>
        <p className="relative mt-1 font-display text-6xl font-bold leading-none text-coffee font-num">
          {balance}
        </p>
        <p className="relative mt-2 font-body text-sm text-ink/70">круассанов за всё время: {user.croissantsTotal}</p>
        <div className="relative mt-3 flex justify-center gap-2">
          <span className="chip">+10 🥐 ДЗ</span>
          <span className="chip">+20 📚 Урок</span>
          <span className="chip">+50 ✨</span>
        </div>
      </section>

      {/* Текущий уровень */}
      <section className="card">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="font-display text-xs font-medium uppercase tracking-[0.18em] text-taupe">Niveau</p>
            <p className="font-display text-3xl font-bold text-coffee">{lvl.level}</p>
          </div>
          <div className="text-right">
            <p className="font-body text-sm text-ink/80">{lvl.name}</p>
            {lvl.next && (
              <p className="font-body text-xs text-taupe">
                до {lvl.next}: {lvl.left} 🥐
              </p>
            )}
          </div>
        </div>
        <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-white">
          <div
            className="h-full rounded-full bg-coffee transition-all duration-500 ease-in-out"
            style={{ width: `${lvl.progress}%` }}
          />
        </div>
        <p className="mt-2 text-right font-display text-xs font-medium text-taupe">{lvl.progress}%</p>
      </section>

      {/* Серия занятий */}
      <section className="card flex items-center gap-4">
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${
            streakBroken ? 'bg-white' : 'bg-coffee/10'
          }`}
        >
          <IconFlame className={`h-7 w-7 ${streakBroken ? 'opacity-40' : ''}`} />
        </div>
        <div className="min-w-0">
          <p className="font-display text-lg font-semibold text-ink">
            {user.streakDays > 0 ? `Серия: ${user.streakDays} ${plural(user.streakDays, 'день', 'дня', 'дней')} подряд 🔥` : 'Серия ещё не началась'}
          </p>
          <p className="font-body text-sm text-ink/70">
            {streakBroken
              ? 'Ничего страшного — сегодняшняя отметка вернёт серию ☕'
              : 'Отметь занятие сегодня, чтобы не прервать серию.'}
          </p>
        </div>
      </section>

      {/* Основной CTA */}
      <button onClick={onLogActivity} className="btn-primary h-14 w-full text-base">
        <IconPlus className="h-5 w-5 stroke-white" />
        Отметить занятие
      </button>

      {/* Связь с репетитором */}
      <button onClick={onOpenLola} className="btn-ghost h-12 w-full text-sm">
        Есть вопрос? Напиши репетитору 💬
      </button>
    </div>
  );
}

function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}
