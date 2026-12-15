import { useEffect, useState } from 'react';
import type { Resource } from '../lib/types';
import {
  addResource,
  adjustCroissants,
  loadStudents,
  removeResource,
  saveStudents,
  type DB,
  type Student,
} from '../lib/store';
import { pullStudents, removeStudentRow } from '../lib/sync';
import { supabaseReady } from '../lib/supabase';
import { haptic, hapticSuccess } from '../lib/tg';

interface Props {
  db: DB;
  setDb: (db: DB) => void;
  onClose: () => void;
}

/** Админ-панель репетитора (ТЗ, модуль 6). */
export function Admin({ db, setDb, onClose }: Props) {
  const [students, setStudents] = useState<Student[]>(loadStudents);
  const [tgId, setTgId] = useState('');
  const [name, setName] = useState('');
  const [delta, setDelta] = useState('10');

  const [resTitle, setResTitle] = useState('');
  const [resUrl, setResUrl] = useState('');
  const [resType, setResType] = useState<'video' | 'podcast'>('video');
  const [resLevel, setResLevel] = useState<Resource['levelTag']>('A1');
  const [resDesc, setResDesc] = useState('');

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Подтягиваем общий список учеников из Supabase и объединяем с локальным
  useEffect(() => {
    if (!supabaseReady) return;
    let cancelled = false;
    void pullStudents().then((remote) => {
      if (!remote || cancelled) return;
      const local = loadStudents();
      const merged = [...remote];
      for (const s of local) {
        if (!merged.some((m) => m.tgId === s.tgId)) merged.push(s);
      }
      setStudents(merged);
      saveStudents(merged);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const totalCroissants = db.user.croissantsTotal + students.reduce((s, x) => s + x.croissants, 0);

  const addStudent = () => {
    if (!tgId.trim() || students.some((s) => s.tgId === tgId.trim())) return;
    const next = [
      ...students,
      { tgId: tgId.trim(), name: name.trim() || `Ученик ${tgId.trim()}`, croissants: 0, streak: 0, lastActive: null },
    ];
    setStudents(next);
    saveStudents(next);
    setTgId('');
    setName('');
    hapticSuccess();
  };

  const changeStudent = (tgIdKey: string, d: number) => {
    if (tgIdKey === db.user.tgId) {
      // это текущий аккаунт — правим через единый стор, чтобы баланс совпадал
      setDb(adjustCroissants(db, tgIdKey, d));
    }
    const next = students.map((s) => (s.tgId === tgIdKey ? { ...s, croissants: Math.max(0, s.croissants + d) } : s));
    setStudents(next);
    saveStudents(next);
    haptic('light');
  };

  const removeStudent = (tgIdKey: string) => {
    const next = students.filter((s) => s.tgId !== tgIdKey);
    setStudents(next);
    saveStudents(next);
    removeStudentRow(tgIdKey);
  };

  const publish = () => {
    if (!resTitle.trim() || !resUrl.trim()) return;
    setDb(
      addResource(db, {
        title: resTitle.trim(),
        url: resUrl.trim(),
        type: resType,
        levelTag: resLevel,
        description: resDesc.trim() || 'Материал от репетитора.',
      }),
    );
    setResTitle('');
    setResUrl('');
    setResDesc('');
    hapticSuccess();
  };

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-cream">
      <div className="mx-auto max-w-lg space-y-4 p-4 pb-10">
        <header className="flex items-start justify-between">
          <div>
            <p className="font-body text-sm italic text-taupe">Espace professeur</p>
            <h1 className="text-h1 text-coffee">Админ-панель</h1>
          </div>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-coffee shadow-soft"
            aria-label="Закрыть"
          >
            ✕
          </button>
        </header>

        {/* Общая статистика */}
        <section className="grid grid-cols-3 gap-3">
          {[
            { label: 'Учеников', value: students.length + 1 },
            { label: 'Круассанов', value: totalCroissants },
            { label: 'Занятий', value: db.activities.length },
          ].map((s) => (
            <div key={s.label} className="card text-center !p-3">
              <p className="font-display text-xl font-bold text-coffee font-num">{s.value}</p>
              <p className="font-body text-[11px] text-ink/70">{s.label}</p>
            </div>
          ))}
        </section>

        {/* Ученики */}
        <section className="card space-y-3">
          <h2 className="text-h3 text-coffee">Ученики</h2>

          <div className="rounded-btn bg-white p-3">
            <p className="mb-2 font-display text-xs font-medium uppercase tracking-[0.14em] text-taupe">
              Добавить по Telegram ID
            </p>
            <div className="flex gap-2">
              <input
                value={tgId}
                onChange={(e) => setTgId(e.target.value)}
                placeholder="Telegram ID"
                inputMode="numeric"
                className="input-cozy !py-2 text-sm"
              />
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Имя"
                className="input-cozy !py-2 text-sm"
              />
            </div>
            <button onClick={addStudent} className="btn-primary mt-2 h-10 w-full text-sm">
              Добавить ученика
            </button>
          </div>

          {/* Текущий аккаунт — показываем, только если его ещё нет в списке учеников */}
          {!students.some((s) => s.tgId === db.user.tgId) && (
            <StudentRow
              name={`${db.user.name} (ты)`}
              tgId={db.user.tgId}
              croissants={db.user.croissantsBalance}
              streak={db.user.streakDays}
              lastActive={db.user.lastActivityDate}
              onDelta={(d) => setDb(adjustCroissants(db, db.user.tgId, Number(delta) * Math.sign(d) || d))}
              onRemove={undefined}
            />
          )}

          {students.map((s) => {
            // если это текущий аккаунт — показываем живые значения из профиля
            const live = s.tgId === db.user.tgId;
            return (
              <StudentRow
                key={s.tgId}
                name={s.name}
                tgId={s.tgId}
                croissants={live ? db.user.croissantsBalance : s.croissants}
                streak={live ? db.user.streakDays : s.streak}
                lastActive={live ? db.user.lastActivityDate : s.lastActive}
                onDelta={(d) => changeStudent(s.tgId, d * (Number(delta) || 10))}
                onRemove={() => removeStudent(s.tgId)}
              />
            );
          })}

          <label className="block">
            <span className="mb-1 block font-display text-xs text-taupe">
              Шаг ручной корректировки (круассаны)
            </span>
            <input
              value={delta}
              onChange={(e) => setDelta(e.target.value.replace(/[^\d]/g, ''))}
              inputMode="numeric"
              className="input-cozy !py-2 text-sm"
            />
          </label>
        </section>

        {/* Публикация материала */}
        <section className="card space-y-2.5">
          <h2 className="text-h3 text-coffee">Новый материал</h2>
          <input
            value={resTitle}
            onChange={(e) => setResTitle(e.target.value)}
            placeholder="Название"
            className="input-cozy !py-2.5 text-sm"
          />
          <input
            value={resUrl}
            onChange={(e) => setResUrl(e.target.value)}
            placeholder="Ссылка (URL)"
            className="input-cozy !py-2.5 text-sm"
          />
          <textarea
            value={resDesc}
            onChange={(e) => setResDesc(e.target.value)}
            rows={2}
            placeholder="Короткое описание"
            className="input-cozy resize-none !py-2.5 text-sm"
          />
          <div className="flex gap-2">
            <select
              value={resType}
              onChange={(e) => setResType(e.target.value as 'video' | 'podcast')}
              className="input-cozy !w-1/2 !py-2.5 text-sm"
            >
              <option value="video">🎬 Видео</option>
              <option value="podcast">🎧 Подкаст</option>
            </select>
            <select
              value={resLevel}
              onChange={(e) => setResLevel(e.target.value as Resource['levelTag'])}
              className="input-cozy !w-1/2 !py-2.5 text-sm"
            >
              {['A1', 'A2', 'B1', 'B2', 'A1-B2'].map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <button onClick={publish} className="btn-primary h-12 w-full text-sm">
            Опубликовать
          </button>
        </section>

        {/* Список материалов */}
        <section className="card space-y-2">
          <h2 className="text-h3 text-coffee">Материалы ({db.resources.length})</h2>
          {db.resources.map((r) => (
            <div key={r.id} className="flex items-center gap-2 rounded-btn bg-white px-3 py-2">
              <span className="min-w-0 flex-1 truncate font-body text-sm text-ink">{r.title}</span>
              <span className="chip !py-0.5">{r.levelTag}</span>
              <button
                onClick={() => setDb(removeResource(db, r.id))}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-sand text-coffee"
                aria-label="Удалить"
              >
                ✕
              </button>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

function StudentRow({
  name,
  tgId,
  croissants,
  streak,
  lastActive,
  onDelta,
  onRemove,
}: {
  name: string;
  tgId: string;
  croissants: number;
  streak: number;
  lastActive: string | null;
  onDelta: (d: number) => void;
  onRemove?: () => void;
}) {
  return (
    <div className="rounded-btn bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-semibold text-ink">{name}</p>
          <p className="font-body text-xs text-taupe">
            ID {tgId} · 🔥 {streak} · последняя: {lastActive ?? '—'}
          </p>
        </div>
        <p className="shrink-0 font-display text-lg font-bold text-coffee font-num">{croissants} 🥐</p>
      </div>
      <div className="mt-2 flex gap-2">
        <button onClick={() => onDelta(+1)} className="btn-ghost h-9 flex-1 text-sm">
          + круассан
        </button>
        <button onClick={() => onDelta(-1)} className="btn-ghost h-9 flex-1 text-sm">
          − круассан
        </button>
        {onRemove && (
          <button
            onClick={onRemove}
            className="flex h-9 w-9 items-center justify-center rounded-btn bg-sand text-coffee"
            aria-label="Удалить ученика"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
