// Типы данных Lola Parle Tracker (схема из ТЗ, раздел 4)

export type ActivityType = 'hw' | 'lesson' | 'pronunciation' | 'streak';

export interface User {
  tgId: string;
  name: string;
  registered: boolean; // прошёл ли ученик регистрацию
  level: CEFRLevel;
  croissantsBalance: number;
  croissantsTotal: number;
  streakDays: number;
  lastActivityDate: string | null; // YYYY-MM-DD
  weekStart: string;              // понедельник текущей недели
  weekCount: number;              // занятий в текущей неделе
  podcastCount: number;
  noteCount: number;
  joinedAt: string;
}

export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2';

export interface Activity {
  id: string;
  userId: string;
  type: ActivityType;
  points: number;
  note: string;
  createdAt: string; // ISO
}

export interface Achievement {
  id: string;
  userId: string;
  title: string;
  message: string; // персональное поздравление от репетитора
  art: 'eiffel' | 'montmartre' | 'seine';
  unlockedAt: string; // ISO
}

export interface Resource {
  id: string;
  title: string;
  url: string;
  type: 'video' | 'podcast';
  levelTag: CEFRLevel | 'A1-B2';
  description: string;
  addedAt: string;
}

export type ActivityKind = {
  type: ActivityType;
  label: string;
  points: number;
  emoji: string;
  hint: string;
};

/** Полный снимок данных одного ученика (users + activities + ...). */
export interface DB {
  user: User;
  activities: Activity[];
  achievements: Achievement[];
  resources: Resource[];
}

/** Запись в списке учеников админ-панели (зеркало users). */
export interface Student {
  tgId: string;
  name: string;
  croissants: number;
  streak: number;
  lastActive: string | null;
}
