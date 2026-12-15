// Хранилище данных MVP.
// MVP работает на localStorage (мгновенно, без бэкенда).
// Схема повторяет ТЗ (users / activities / achievements / resources),
// поэтому позже можно переключить на Supabase/Firebase, не трогая UI.

import { ACTIVITY_KINDS, SEED_RESOURCES } from './data';
import { LEVELS } from './config';
import type { Achievement, Activity, ActivityType, CEFRLevel, DB, Resource, Student, User } from './types';
import {
  pushAchievements,
  pushActivity,
  pushResource,
  pushStudents,
  pushStudentFromUser,
  pushUser,
  removeResourceRow,
} from './sync';

export type { DB, Student };

const KEY = 'lola-parle-v1';

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function mondayOf(d = new Date()): string {
  const date = new Date(d);
  const day = (date.getDay() + 6) % 7; // 0 = понедельник
  date.setDate(date.getDate() - day);
  return date.toISOString().slice(0, 10);
}

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

function blankUser(tgId: string, name: string): User {
  return {
    tgId,
    name,
    registered: false,
    level: 'A1',
    croissantsBalance: 0,
    croissantsTotal: 0,
    streakDays: 0,
    lastActivityDate: null,
    weekStart: mondayOf(),
    weekCount: 0,
    podcastCount: 0,
    noteCount: 0,
    joinedAt: new Date().toISOString(),
  };
}

export function levelFor(total: number): { level: CEFRLevel; progress: number; next: CEFRLevel | null } {
  for (const l of LEVELS) {
    if (total < l.to) {
      const progress = Math.min(100, Math.round(((total - l.from) / (l.to - l.from)) * 100));
      const next = LEVELS[LEVELS.indexOf(l) + 1]?.level ?? null;
      return { level: l.level, progress, next };
    }
  }
  const last = LEVELS[LEVELS.length - 1];
  return { level: last.level, progress: 100, next: null };
}

function computeStreak(user: User, today = todayISO()): number {
  if (!user.lastActivityDate) return 0;
  const gap = daysBetween(user.lastActivityDate, today);
  if (gap <= 1) return user.streakDays; // серия живёт день-в-день
  return 0; // серия мягко прервалась — начинаем заново
}

function freshDB(tgId: string, name: string): DB {
  return {
    user: blankUser(tgId, name),
    activities: [],
    achievements: [],
    resources: SEED_RESOURCES,
  };
}

export function loadDB(tgId: string, name: string): DB {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const db = JSON.parse(raw) as DB;
      if (db.user?.tgId === tgId) {
        // старые профили (до появления регистрации) считаем зарегистрированными
        if (db.user.registered === undefined) db.user.registered = true;
        // мягкая проверка серии и недели при загрузке
        db.user.streakDays = computeStreak(db.user);
        if (db.user.weekStart !== mondayOf()) {
          db.user.weekStart = mondayOf();
          db.user.weekCount = 0;
        }
        return db;
      }
    }
  } catch {
    // повреждённые данные — начинаем чисто
  }
  const db = freshDB(tgId, name);
  saveDB(db);
  return db;
}

export function saveDB(db: DB): void {
  localStorage.setItem(KEY, JSON.stringify(db));
}

export interface LogResult {
  db: DB;
  activity: Activity;
  unlocked: Achievement[];
  croissantsGained: number;
}

/** Полная логика отметки занятия: очки, серия, уровень, достижения. */
export function logActivity(db: DB, type: ActivityType, note: string): LogResult {
  const kind = ACTIVITY_KINDS.find((k) => k.type === type)!;
  const now = new Date();
  const today = todayISO();
  const prev = db.user;
  const streak = computeStreak(prev, today);
  const streakDays = prev.lastActivityDate === today ? Math.max(streak, prev.streakDays) : streak + 1;

  const weekStart = prev.weekStart === mondayOf() ? prev.weekStart : mondayOf();
  const weekCount = (prev.weekStart === mondayOf() ? prev.weekCount : 0) + 1;

  const user: User = {
    ...prev,
    croissantsBalance: prev.croissantsBalance + kind.points,
    croissantsTotal: prev.croissantsTotal + kind.points,
    streakDays,
    lastActivityDate: today,
    weekStart,
    weekCount,
    noteCount: prev.noteCount + (note.trim() ? 1 : 0),
    level: levelFor(prev.croissantsTotal + kind.points).level,
  };

  const activity: Activity = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    userId: user.tgId,
    type,
    points: kind.points,
    note: note.trim(),
    createdAt: now.toISOString(),
  };

  const next: DB = { ...db, user, activities: [activity, ...db.activities] };
  const unlocked = evaluateAchievements(next);
  if (unlocked.length) {
    next.achievements = [...db.achievements, ...unlocked];
  }
  saveDB(next);

  // фоновая синхронизация с Supabase
  pushUser(next.user);
  pushActivity(activity);
  pushAchievements(unlocked);
  pushStudentFromUser(next.user);

  return { db: next, activity, unlocked, croissantsGained: kind.points };
}

/** Триггеры достижений (ТЗ, модуль 3). */
export function evaluateAchievements(db: DB): Achievement[] {
  const have = new Set(db.achievements.map((a) => a.id));
  const { user, activities } = db;
  const found: Achievement[] = [];

  const push = (id: string, title: string, message: string, art: Achievement['art']) => {
    if (!have.has(id)) {
      found.push({ id, userId: user.tgId, title, message, art, unlockedAt: new Date().toISOString() });
    }
  };

  const count = (t: ActivityType) => activities.filter((a) => a.type === t).length;

  if (count('hw') >= 1) {
    push('first_hw', 'Premières pas', 'Браво за первое домашнее задание! Париж уже ближе. — Ваш репетитор 🥐', 'eiffel');
  }
  if (count('lesson') >= 1) {
    push('first_lesson', 'Premier cours', 'Первый урок позади — это уже победа! — Ваш репетитор ☕', 'montmartre');
  }
  if (user.streakDays >= 7) {
    push('streak_7', 'Parisien', 'Серия 7 дней! Ты настоящий парижанин. Горжусь тобой. — Ваш репетитор 🔥', 'eiffel');
  }
  if (user.podcastCount >= 5) {
    push('podcasts_5', 'Mélomane', '5 подкастов прослушано — ухо отточено! — Ваш репетитор 🎧', 'seine');
  }
  if (count('pronunciation') >= 1) {
    push('pronunciation_1', 'Chef du prononc', 'Произношение — шикарно! Bravo! — Ваш репетитор ✨', 'montmartre');
  }
  if (user.croissantsTotal >= 500) {
    push('croissants_500', 'Gourmand', '500 круассанов — сладкий прогресс! — Ваш репетитор 🥐', 'seine');
  }
  if (user.weekCount >= 7) {
    push('perfect_week', 'Semaine parfaite', '7 занятий за неделю. Идеальная неделя! — Ваш репетитор 💛', 'eiffel');
  }
  if (user.noteCount >= 1) {
    push('first_note', 'Petit auteur', 'Первая заметка — отмечать важное уже в привычку. — Ваш репетитор 📝', 'seine');
  }

  return found;
}

export function registerPodcastOpen(db: DB): DB {
  const next: DB = { ...db, user: { ...db.user, podcastCount: db.user.podcastCount + 1 } };
  const unlocked = evaluateAchievements(next);
  if (unlocked.length) next.achievements = [...db.achievements, ...unlocked];
  saveDB(next);
  pushUser(next.user);
  pushAchievements(unlocked);
  pushStudentFromUser(next.user);
  return next;
}

/** Админ: ручная корректировка круассанов. */
export function adjustCroissants(db: DB, targetTgId: string, delta: number): DB {
  const next: DB = {
    ...db,
    user:
      db.user.tgId === targetTgId
        ? {
            ...db.user,
            croissantsBalance: Math.max(0, db.user.croissantsBalance + delta),
            croissantsTotal: Math.max(0, db.user.croissantsTotal + delta),
            level: levelFor(Math.max(0, db.user.croissantsTotal + delta)).level,
          }
        : db.user,
    activities:
      db.user.tgId === targetTgId && delta !== 0
        ? [
            {
              id: `admin-${Date.now()}`,
              userId: targetTgId,
              type: 'hw' as ActivityType,
              points: delta,
              note: delta > 0 ? 'Корректировка от репетитора' : 'Списание от репетитора',
              createdAt: new Date().toISOString(),
            },
            ...db.activities,
          ]
        : db.activities,
  };
  saveDB(next);
  pushUser(next.user);
  if (next.activities !== db.activities) pushActivity(next.activities[0]);
  pushStudentFromUser(next.user);
  return next;
}

export function addResource(db: DB, res: Omit<Resource, 'id' | 'addedAt'>): DB {
  const resource: Resource = { ...res, id: `r-${Date.now()}`, addedAt: new Date().toISOString() };
  const next: DB = { ...db, resources: [resource, ...db.resources] };
  saveDB(next);
  pushResource(resource);
  return next;
}

export function removeResource(db: DB, id: string): DB {
  const next: DB = { ...db, resources: db.resources.filter((r) => r.id !== id) };
  saveDB(next);
  removeResourceRow(id);
  return next;
}

// ——— Регистрация ученика ———

const STUDENTS_KEY = 'lola-parle-students';

export function loadStudents(): Student[] {
  try {
    return JSON.parse(localStorage.getItem(STUDENTS_KEY) ?? '[]') as Student[];
  } catch {
    return [];
  }
}

export function saveStudents(list: Student[]): void {
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(list));
  pushStudents(list); // зеркало в общую базу
}

/** Первый запуск: ученик вводит имя и уровень, ID берётся из Telegram. */
export function registerUser(db: DB, name: string, level: CEFRLevel): DB {
  const clean = name.trim() || 'ami';
  const user: User = { ...db.user, name: clean, level, registered: true, joinedAt: new Date().toISOString() };
  const next: DB = { ...db, user };
  saveDB(next);

  // Попадает в список учеников у репетитора (общая база + локальный кэш)
  const list = loadStudents();
  if (!list.some((s) => s.tgId === user.tgId)) {
    saveStudents([...list, { tgId: user.tgId, name: clean, croissants: 0, streak: 0, lastActive: null }]);
  }
  pushUser(user);
  pushStudentFromUser(user);
  return next;
}
