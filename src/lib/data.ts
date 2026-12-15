import type { ActivityType, Resource } from './types';

/** Очки за тип активности (ТЗ, модуль 2). */
export const ACTIVITY_KINDS: {
  type: ActivityType;
  label: string;
  points: number;
  emoji: string;
  hint: string;
}[] = [
  { type: 'hw', label: 'Домашнее задание', points: 10, emoji: '🥐', hint: 'Сделал ДЗ' },
  { type: 'lesson', label: 'Урок', points: 20, emoji: '📚', hint: 'Побыл на уроке' },
  { type: 'pronunciation', label: 'Идеальное произношение', points: 50, emoji: '✨', hint: 'Шикарно зазвучал' },
  { type: 'streak', label: 'Серия 7 дней', points: 100, emoji: '🔥', hint: 'Неделя без пропусков' },
];

/** Стартовые материалы для раздела Ressources. */
export const SEED_RESOURCES: Resource[] = [
  {
    id: 'r1',
    title: 'Les salutations en français',
    url: 'https://www.youtube.com/results?search_query=french+greetings+beginners',
    type: 'video',
    levelTag: 'A1',
    description: 'Bonjour, salut, enchantée — базовые приветствия за 10 минут.',
    addedAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'r2',
    title: 'Coffee Break French — Season 1',
    url: 'https://coffeebreaklanguages.com/coffee-break-french/',
    type: 'podcast',
    levelTag: 'A1',
    description: 'Уютный подкаст для дороги: французский негромко и с заботой.',
    addedAt: '2026-12-02T10:00:00.000Z',
  },
  {
    id: 'r3',
    title: 'L’imparfait vs le passé composé',
    url: 'https://www.youtube.com/results?search_query=imparfait+vs+passe+compose',
    type: 'video',
    levelTag: 'A2',
    description: 'Разбираем главную пару прошедшего времени без зубрёжки.',
    addedAt: '2026-12-04T10:00:00.000Z',
  },
  {
    id: 'r4',
    title: 'InnerFrench — Hugo',
    url: 'https://innerfrench.com/',
    type: 'podcast',
    levelTag: 'B1',
    description: 'Медленный, тёплый подкаст о жизни и культуре Франции.',
    addedAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'r5',
    title: 'Le subjonctif sans panique',
    url: 'https://www.youtube.com/results?search_query=subjonctif+explication',
    type: 'video',
    levelTag: 'B2',
    description: 'Субъюнктив в повседневных фразах — спокойно и по делу.',
    addedAt: '2026-12-06T10:00:00.000Z',
  },
  {
    id: 'r6',
    title: 'Français Authentique — Podcast',
    url: 'https://www.francaisauthentique.com/podcast/',
    type: 'podcast',
    levelTag: 'B1',
    description: 'Живая речь на слух: короткие эпизоды на актуальные темы.',
    addedAt: '2026-12-07T10:00:00.000Z',
  },
];
