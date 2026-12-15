import { useEffect, useRef, useState } from 'react';
import { ACTIVITY_KINDS } from '../lib/data';
import type { ActivityType } from '../lib/types';
import { haptic, hapticSelect } from '../lib/tg';
import { IconCheck } from './icons';

interface Props {
  onClose: () => void;
  onSubmit: (type: ActivityType, note: string) => void;
}

/** Модальное окно ручного ввода прогресса (ТЗ, модуль 2). */
export function ActivityModal({ onClose, onSubmit }: Props) {
  const [type, setType] = useState<ActivityType>('hw');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const lastRef = useRef(0); // защита от двойных кликов

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = () => {
    const now = Date.now();
    if (saving || now - lastRef.current < 1500) return; // анти-двойной клик
    lastRef.current = now;
    setSaving(true);
    haptic('medium');
    onSubmit(type, note);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div className="animate-pop-in relative max-h-[92vh] w-full overflow-y-auto rounded-t-modal bg-cream p-5 pb-8 shadow-lift sm:max-w-md sm:rounded-modal">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-sand sm:hidden" />
        <div className="mb-4 flex items-start justify-between">
          <div>
            <p className="font-display text-xs font-medium uppercase tracking-[0.18em] text-taupe">
              Nouvelle activité
            </p>
            <h2 className="text-h2 text-coffee">Отметить занятие</h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-taupe"
            aria-label="Закрыть"
          >
            ✕
          </button>
        </div>

        {/* Тип активности */}
        <div className="space-y-2.5">
          {ACTIVITY_KINDS.map((k) => {
            const active = type === k.type;
            return (
              <button
                key={k.type}
                onClick={() => {
                  setType(k.type);
                  hapticSelect();
                }}
                className={`flex w-full items-center gap-3 rounded-btn border px-4 py-3 text-left ${
                  active
                    ? 'border-coffee bg-white shadow-soft'
                    : 'border-sand bg-white/60 hover:bg-white'
                }`}
              >
                <span className="text-xl">{k.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-sm font-semibold text-ink">{k.label}</span>
                  <span className="block font-body text-xs text-ink/60">{k.hint}</span>
                </span>
                <span
                  className={`flex h-9 min-w-[64px] items-center justify-center rounded-full px-2 font-display text-sm font-bold ${
                    active ? 'bg-coffee text-white' : 'bg-sand text-coffee'
                  }`}
                >
                  +{k.points}
                </span>
              </button>
            );
          })}
        </div>

        {/* Заметка (опционально) */}
        <label className="mt-4 block">
          <span className="mb-1.5 block font-display text-xs font-medium uppercase tracking-[0.14em] text-taupe">
            Заметка — необязательно
          </span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            maxLength={200}
            placeholder="Что было сложно? Новое слово дня?"
            className="input-cozy resize-none"
          />
        </label>

        <button
          onClick={submit}
          disabled={saving}
          className="btn-primary mt-4 h-14 w-full text-base disabled:opacity-70"
        >
          {saving ? (
            'Сохраняем…'
          ) : (
            <>
              <IconCheck className="h-5 w-5 stroke-white" />
              Сохранить
            </>
          )}
        </button>
        <p className="mt-3 text-center font-body text-xs text-taupe">
          Данные сохраняются сразу — это займёт меньше 30 секунд ✨
        </p>
      </div>
    </div>
  );
}
