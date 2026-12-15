// Синхронизация с Supabase.
// Локальный localStorage остаётся источником мгновенного отображения (UI),
// а в фоне данные уходят в общую базу и подтягиваются оттуда.
// Если Supabase не настроен — все функции-заглушки, приложение работает как раньше.

import { supabase } from './supabase';
import type { Achievement, Activity, DB, Resource, Student, User } from './types';

// ——— Маппинг строк БД ↔ типы приложения ———

const userToRow = (u: User) => ({
  tg_id: u.tgId,
  name: u.name,
  registered: u.registered,
  level: u.level,
  croissants_balance: u.croissantsBalance,
  croissants_total: u.croissantsTotal,
  streak_days: u.streakDays,
  last_activity_date: u.lastActivityDate,
  week_start: u.weekStart,
  week_count: u.weekCount,
  podcast_count: u.podcastCount,
  note_count: u.noteCount,
  joined_at: u.joinedAt,
  updated_at: new Date().toISOString(),
});

const rowToUser = (r: Record<string, unknown>): User => ({
  tgId: String(r.tg_id),
  name: String(r.name ?? 'ami'),
  registered: Boolean(r.registered),
  level: (r.level as User['level']) ?? 'A1',
  croissantsBalance: Number(r.croissants_balance ?? 0),
  croissantsTotal: Number(r.croissants_total ?? 0),
  streakDays: Number(r.streak_days ?? 0),
  lastActivityDate: (r.last_activity_date as string | null) ?? null,
  weekStart: (r.week_start as string | null) ?? '',
  weekCount: Number(r.week_count ?? 0),
  podcastCount: Number(r.podcast_count ?? 0),
  noteCount: Number(r.note_count ?? 0),
  joinedAt: String(r.joined_at ?? new Date().toISOString()),
});

const activityToRow = (a: Activity) => ({
  id: a.id,
  user_id: a.userId,
  type: a.type,
  points: a.points,
  note: a.note,
  created_at: a.createdAt,
});

const rowToActivity = (r: Record<string, unknown>): Activity => ({
  id: String(r.id),
  userId: String(r.user_id),
  type: r.type as Activity['type'],
  points: Number(r.points ?? 0),
  note: String(r.note ?? ''),
  createdAt: String(r.created_at),
});

const rowToAchievement = (r: Record<string, unknown>): Achievement => ({
  id: String(r.id),
  userId: String(r.user_id),
  title: String(r.title ?? ''),
  message: String(r.message ?? ''),
  art: (r.art as Achievement['art']) ?? 'eiffel',
  unlockedAt: String(r.unlocked_at ?? new Date().toISOString()),
});

const rowToResource = (r: Record<string, unknown>): Resource => ({
  id: String(r.id),
  title: String(r.title),
  url: String(r.url),
  type: r.type as Resource['type'],
  levelTag: r.level_tag as Resource['levelTag'],
  description: String(r.description ?? ''),
  addedAt: String(r.added_at),
});

const studentToRow = (s: Student) => ({
  tg_id: s.tgId,
  name: s.name,
  croissants: s.croissants,
  streak: s.streak,
  last_active: s.lastActive,
});

const rowToStudent = (r: Record<string, unknown>): Student => ({
  tgId: String(r.tg_id),
  name: String(r.name ?? 'ami'),
  croissants: Number(r.croissants ?? 0),
  streak: Number(r.streak ?? 0),
  lastActive: (r.last_active as string | null) ?? null,
});

// ——— Загрузка ———

export interface RemoteData {
  user: User | null;
  activities: Activity[];
  achievements: Achievement[];
  resources: Resource[];
}

/** Тянем все данные ученика из общей базы. null = Supabase не настроен / ошибка. */
export async function pullAll(tgId: string): Promise<RemoteData | null> {
  if (!supabase) return null;
  try {
    const [uRes, aRes, cRes, rRes] = await Promise.all([
      supabase.from('users').select('*').eq('tg_id', tgId).maybeSingle(),
      supabase
        .from('activities')
        .select('*')
        .eq('user_id', tgId)
        .order('created_at', { ascending: false })
        .limit(300),
      supabase.from('achievements').select('*').eq('user_id', tgId),
      supabase.from('resources').select('*').order('added_at', { ascending: false }),
    ]);
    if (uRes.error) throw uRes.error;
    if (aRes.error) throw aRes.error;
    if (cRes.error) throw cRes.error;
    if (rRes.error) throw rRes.error;

    return {
      user: uRes.data ? rowToUser(uRes.data as Record<string, unknown>) : null,
      activities: (aRes.data ?? []).map((r) => rowToActivity(r as Record<string, unknown>)),
      achievements: (cRes.data ?? []).map((r) => rowToAchievement(r as Record<string, unknown>)),
      resources: (rRes.data ?? []).map((r) => rowToResource(r as Record<string, unknown>)),
    };
  } catch (e) {
    console.warn('[supabase] pull failed:', e);
    return null;
  }
}

/**
 * Слияние удалённых данных с локальными.
 * Правила: локальный зарегистрированный профиль приоритетнее незарегистрированного;
 * списки объединяются по id (union), локальное — источник мгновенности.
 */
export function mergeRemote(prev: DB, remote: RemoteData): DB {
  let user = prev.user;

  if (remote.user && remote.user.registered) {
    user = remote.user;
  } else {
    // локального либо нет, либо он новее — отправляем его в базу
    if (!remote.user || (prev.user.registered && !remote.user.registered)) {
      pushUser(prev.user);
      pushStudentFromUser(prev.user);
    } else if (remote.user) {
      user = remote.user;
    }
  }

  const byId = new Map<string, Activity>();
  for (const a of prev.activities) byId.set(a.id, a);
  for (const a of remote.activities) if (!byId.has(a.id)) byId.set(a.id, a);
  const activities = [...byId.values()].sort(
    (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
  );

  const achById = new Map<string, Achievement>();
  for (const a of prev.achievements) achById.set(a.id, a);
  for (const a of remote.achievements) if (!achById.has(a.id)) achById.set(a.id, a);

  const resById = new Map<string, Resource>();
  for (const r of prev.resources) resById.set(r.id, r);
  if (remote.resources.length === 0) {
    // база пуста — инициализируем её стартовыми материалами
    for (const r of prev.resources) pushResource(r);
  }
  for (const r of remote.resources) resById.set(r.id, r);

  return {
    user,
    activities,
    achievements: [...achById.values()],
    resources: [...resById.values()].sort(
      (a, b) => +new Date(b.addedAt) - +new Date(a.addedAt),
    ),
  };
}

// ——— Запись (fire-and-forget: UI не ждёт) ———

const safe = (p: PromiseLike<unknown>) =>
  Promise.resolve(p).catch((e) => console.warn('[supabase] push failed:', e));

export function pushUser(user: User): void {
  if (!supabase) return;
  safe(supabase.from('users').upsert(userToRow(user)));
}

export function pushActivity(activity: Activity): void {
  if (!supabase) return;
  safe(supabase.from('activities').upsert(activityToRow(activity)));
}

export function pushAchievements(list: Achievement[]): void {
  if (!supabase || list.length === 0) return;
  const rows = list.map((a) => ({
    id: a.id,
    user_id: a.userId,
    title: a.title,
    message: a.message,
    art: a.art,
    unlocked_at: a.unlockedAt,
  }));
  safe(supabase.from('achievements').upsert(rows));
}

export function pushResource(r: Resource): void {
  if (!supabase) return;
  safe(
    supabase.from('resources').upsert({
      id: r.id,
      title: r.title,
      url: r.url,
      type: r.type,
      level_tag: r.levelTag,
      description: r.description,
      added_at: r.addedAt,
    }),
  );
}

export function removeResourceRow(id: string): void {
  if (!supabase) return;
  safe(supabase.from('resources').delete().eq('id', id));
}

export function pushStudent(s: Student): void {
  if (!supabase) return;
  safe(supabase.from('students').upsert(studentToRow(s)));
}

export function pushStudents(list: Student[]): void {
  if (!supabase || list.length === 0) return;
  safe(supabase.from('students').upsert(list.map(studentToRow)));
}

export function removeStudentRow(tgId: string): void {
  if (!supabase) return;
  safe(supabase.from('students').delete().eq('tg_id', tgId));
}

export async function pullStudents(): Promise<Student[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from('students').select('*').order('name');
    if (error) throw error;
    return (data ?? []).map((r) => rowToStudent(r as Record<string, unknown>));
  } catch (e) {
    console.warn('[supabase] pull students failed:', e);
    return null;
  }
}

/** Обновляет зеркало ученика в админ-списке по текущему профилю. */
export function pushStudentFromUser(user: User): void {
  pushStudent({
    tgId: user.tgId,
    name: user.name,
    croissants: user.croissantsBalance,
    streak: user.streakDays,
    lastActive: user.lastActivityDate,
  });
}
