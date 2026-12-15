import { useState } from 'react';
import type { CEFRLevel } from '../lib/types';
import { LEVEL_NAMES } from '../lib/config';
import { haptic } from '../lib/tg';

interface Props {
  defaultName: string;
  tgId: string;
  onRegister: (name: string, level: CEFRLevel) => void;
}

const LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2'];

/** Экран первой регистрации: ученик представляется, ID берётся из Telegram. */
export function Register({ defaultName, tgId, onRegister }: Props) {
  const [name, setName] = useState(defaultName);
  const [level, setLevel] = useState<CEFRLevel>('A1');
  const [busy, setBusy] = useState(false);

  const valid = name.trim().length >= 2 && !busy;
  const inTelegram = tgId !== 'demo';

  const submit = () => {
    if (!valid) return;
    setBusy(true);
    haptic('medium');
    onRegister(name.trim(), level);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm animate-fade-up">
        {/* Логотип */}
        <div className="mb-6 flex flex-col items-center text-center">
          <img src="/logo.png" alt="Lola Parlé" className="h-28 w-28 object-contain" />
          <p className="mt-3 font-body text-sm italic text-taupe">Lola Parlé · espace élève</p>
          <h1 className="mt-1 text-h1 text-coffee">Bienvenue !</h1>
          <p className="mt-2 font-body text-sm text-ink/75">
            Результат без стресса — сделай первый лёгкий шаг, чтобы начать.
          </p>
        </div>

        {/* Форма */}
        <div className="card space-y-4">
          <label className="block">
            <span className="mb-1.5 block font-display text-xs font-medium uppercase tracking-[0.14em] text-taupe">
              Как тебя зовут?
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={30}
              placeholder="Твоё имя"
              className="input-cozy"
              autoFocus
            />
          </label>

          <div>
            <span className="mb-1.5 block font-display text-xs font-medium uppercase tracking-[0.14em] text-taupe">
              Твой уровень
            </span>
            <div className="grid grid-cols-4 gap-2">
              {LEVELS.map((l) => (
                <button
                  key={l}
                  onClick={() => {
                    setLevel(l);
                    haptic();
                  }}
                  className={`rounded-btn border py-2.5 font-display text-sm font-semibold ${
                    level === l
                      ? 'border-coffee bg-coffee text-white shadow-soft'
                      : 'border-sand bg-white text-coffee'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-center font-body text-xs text-taupe">{LEVEL_NAMES[level]}</p>
          </div>

          {/* Telegram ID — подхватывается автоматически */}
          <div className="rounded-btn bg-white/70 px-4 py-3">
            <p className="font-display text-[11px] font-medium uppercase tracking-[0.14em] text-taupe">
              Telegram ID
            </p>
            <p className="mt-0.5 font-display text-base font-semibold text-coffee">
              {inTelegram ? tgId : 'демо-режим (вне Telegram)'}
            </p>
            <p className="mt-0.5 font-body text-[11px] text-ink/60">
              {inTelegram ? 'Определён автоматически — менять не нужно' : 'В Telegram ID подхватится сам'}
            </p>
          </div>

          <button onClick={submit} disabled={!valid} className="btn-primary h-14 w-full text-base disabled:opacity-60">
            {busy ? 'Создаём профиль…' : "C'est parti ! Начать 🥐"}
          </button>
        </div>

        <p className="mt-4 text-center font-body text-xs text-taupe">
          «Лёгкие шаги к французскому языку.»
        </p>
      </div>
    </div>
  );
}
