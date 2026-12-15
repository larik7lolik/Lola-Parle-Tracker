// Конфигурация приложения

/** Telegram ID репетитора (админ-панель). Можно добавить несколько через запятую. */
export const ADMIN_TG_IDS: string[] = [
  '674991529', // репетитор
];

/**
 * Username репетитора без @ — альтернативный вход в админку.
 * Удобно, если числового ID пока нет: достаточно открыть приложение
 * из аккаунта @prof1315.
 */
export const ADMIN_TG_USERNAMES: string[] = ['prof1315'];

/**
 * Доступ к админке:
 * 1) tg_id входит в ADMIN_TG_IDS
 * 2) username входит в ADMIN_TG_USERNAMES
 * 3) в URL добавлен параметр ?admin=1 (для демо/разработки)
 */
export function isAdmin(tgId: string, username?: string): boolean {
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('admin') === '1') {
    return true;
  }
  if (username && ADMIN_TG_USERNAMES.includes(username.toLowerCase())) return true;
  return ADMIN_TG_IDS.includes(tgId);
}

/** Пороги уровней: сумма заработанных кручассанов → уровень и прогресс. */
export const LEVELS: { level: 'A1' | 'A2' | 'B1' | 'B2'; from: number; to: number }[] = [
  { level: 'A1', from: 0, to: 300 },
  { level: 'A2', from: 300, to: 700 },
  { level: 'B1', from: 700, to: 1200 },
  { level: 'B2', from: 1200, to: 2000 },
];

export const LEVEL_NAMES: Record<string, string> = {
  A1: 'Débutant',
  A2: 'Élémentaire',
  B1: 'Intermédiaire',
  B2: 'Avancé',
};
