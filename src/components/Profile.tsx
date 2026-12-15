import { useState } from 'react';
import type { Activity, User } from '../lib/types';
import { LEVEL_NAMES } from '../lib/config';
import { IconChat, IconSettings } from './icons';

interface Props {
  user: User;
  photoUrl?: string;
  activities: Activity[];
  achievementCount: number;
  isAdmin: boolean;
  onOpenLola: () => void;
  onOpenAdmin: () => void;
}

/** Профиль: статистика ученика и связь с репетитором. */
export function Profile({
  user,
  photoUrl,
  activities,
  achievementCount,
  isAdmin,
  onOpenLola,
  onOpenAdmin,
}: Props) {
  // Фото из Telegram; если не загрузилось или его нет — показываем букву
  const [photoOk, setPhotoOk] = useState(true);
  const showPhoto = Boolean(photoUrl) && photoOk;
  // Свой Telegram ID — чтобы репетитор мог узнать его для админ-панели
  const myId = user.tgId;
  const stats = [
    { label: 'Занятий', value: activities.length },
    { label: 'Серия', value: `${user.streakDays} дн.` },
    { label: 'Открыток', value: achievementCount },
    { label: 'Всего 🥐', value: user.croissantsTotal },
  ];

  return (
    <div className="animate-fade-up space-y-4 pb-2">
      <header>
        <p className="font-body text-sm italic text-taupe">Votre profil</p>
        <h1 className="text-h1 text-coffee">{user.name}</h1>
      </header>

      <section className="card flex items-center gap-4">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-coffee">
          {showPhoto ? (
            <img
              src={photoUrl}
              alt={user.name}
              onError={() => setPhotoOk(false)}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-display text-2xl font-bold text-white">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>
        <div>
          <p className="font-display text-lg font-semibold text-ink">
            Уровень {user.level} · {LEVEL_NAMES[user.level]}
          </p>
          <p className="font-body text-sm text-ink/70">
            В Lola Parle с {new Date(user.joinedAt).toLocaleDateString('ru-RU')}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="card text-center">
            <p className="font-display text-2xl font-bold text-coffee font-num">{s.value}</p>
            <p className="mt-0.5 font-body text-xs text-ink/70">{s.label}</p>
          </div>
        ))}
      </section>

      <button onClick={onOpenLola} className="btn-primary h-14 w-full text-base">
        <IconChat className="h-5 w-5 stroke-white" />
        Question pour votre prof 💬
      </button>
      <p className="-mt-2 text-center font-body text-xs text-taupe">
        «Ваш французский — это про лёгкие шаги и комфорт.»
      </p>

      <button
        onClick={() => {
          navigator.clipboard?.writeText(myId);
        }}
        className="mx-auto flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 font-body text-xs text-taupe"
        title="Нажми, чтобы скопировать ID"
      >
        Ваш Telegram ID: <span className="font-display font-semibold text-coffee">{myId}</span> · копируется по тапу
      </button>

      {/* Для тестов: полный сброс — вернёт экран регистрации */}
      <button
        onClick={() => {
          if (!confirm('Сбросить профиль и вернуться к регистрации?')) return;
          localStorage.removeItem('lola-parle-v1');
          localStorage.removeItem('lola-parle-students');
          window.location.reload();
        }}
        className="mx-auto flex items-center gap-2 rounded-full px-4 py-1.5 font-body text-[11px] text-taupe/80 underline decoration-dotted"
        title="Очистить локальные данные и пройти регистрацию заново"
      >
        Сбросить профиль (для теста)
      </button>

      {isAdmin && (
        <button onClick={onOpenAdmin} className="btn-ghost h-12 w-full text-sm">
          <IconSettings className="h-5 w-5" />
          Админ-панель для репетитора
        </button>
      )}
    </div>
  );
}
