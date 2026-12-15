// Обёртка над Telegram WebApp SDK (telegram-web-app.js)
// Вне Telegram всё работает в режиме мягкой деградации.

interface TelegramWebAppUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  close: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  HapticFeedback?: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
    selectionChanged: () => void;
  };
  MainButton?: {
    text: string;
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
  initDataUnsafe?: {
    user?: TelegramWebAppUser;
  };
  initData?: string;
  colorScheme?: 'light' | 'dark';
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

export const tg = window.Telegram?.WebApp;

export function initTelegram(): void {
  if (!tg) return;
  try {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.('#F5E9DD');
    tg.setBackgroundColor?.('#F5E9DD');
  } catch {
    // вне Telegram или старая версия клиента — просто игнорируем
  }
}

export interface TgUser {
  tgId: string;
  name: string;
  username?: string;
  photoUrl?: string;
}

/** Достаём пользователя Telegram; вне Telegram — демо-пользователь. */
export function getTgUser(): TgUser {
  const u = tg?.initDataUnsafe?.user;
  if (u) {
    const name = u.first_name || u.username || 'ami';
    return { tgId: String(u.id), name, username: u.username, photoUrl: u.photo_url };
  }
  return { tgId: 'demo', name: 'Chérie' };
}

export function haptic(style: 'light' | 'medium' | 'heavy' | 'soft' = 'light'): void {
  tg?.HapticFeedback?.impactOccurred(style);
}

export function hapticSuccess(): void {
  tg?.HapticFeedback?.notificationOccurred('success');
}

export function hapticSelect(): void {
  tg?.HapticFeedback?.selectionChanged();
}

/** Открывает канал/чат с репетитором в Telegram. */
export function openLolaChat(): void {
  const target = 'prof1315'; // личный канал репетитора
  const web = window.open(`https://t.me/${target}`, '_blank');
  if (!web) window.location.href = `https://t.me/${target}`;
}
