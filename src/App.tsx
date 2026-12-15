import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { ActivityModal } from './components/ActivityModal';
import { Achievements } from './components/Achievements';
import { Resources } from './components/Resources';
import { Profile } from './components/Profile';
import { Admin } from './components/Admin';
import { Toast, type ToastData } from './components/Toast';
import { IconBook, IconCard, IconHome, IconUser } from './components/icons';
import { getTgUser, hapticSelect, hapticSuccess, openLolaChat } from './lib/tg';
import { isAdmin } from './lib/config';
import {
  loadDB,
  logActivity,
  registerPodcastOpen,
  registerUser,
  saveDB,
  type DB,
} from './lib/store';
import { mergeRemote, pullAll } from './lib/sync';
import { supabaseReady } from './lib/supabase';
import type { ActivityType, CEFRLevel, Resource } from './lib/types';
import { Register } from './components/Register';

type Tab = 'home' | 'success' | 'resources' | 'profile';

const TABS: { id: Tab; label: string; Icon: (p: { className?: string }) => JSX.Element }[] = [
  { id: 'home', label: 'Accueil', Icon: IconHome },
  { id: 'success', label: 'Succès', Icon: IconCard },
  { id: 'resources', label: 'Ressources', Icon: IconBook },
  { id: 'profile', label: 'Profil', Icon: IconUser },
];

export default function App() {
  const { tgId, name, username, photoUrl } = useMemo(() => getTgUser(), []);
  const [db, setDb] = useState<DB>(() => loadDB(tgId, name));
  const [tab, setTab] = useState<Tab>('home');
  const [showActivity, setShowActivity] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);

  const admin = isAdmin(tgId, username);
  const inTelegram = tgId !== 'demo';

  // Мягкое уведомление живёт ~2.8с
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  // Авто-регистрация в Telegram: имя из профиля, уровень A1, без формы
  const autoRegistered = useRef(false);
  useEffect(() => {
    if (db.user.registered || !inTelegram || autoRegistered.current) return;
    autoRegistered.current = true;
    const next = registerUser(db, name, 'A1');
    setDb(next);
    hapticSuccess();
    notify({
      title: `Bienvenue, ${name}! 🥐`,
      subtitle: 'Профиль создан автоматически — можно отмечать занятия',
      emoji: '💌',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, inTelegram, name]);

  // Загрузка данных из общей базы Supabase при запуске
  useEffect(() => {
    if (!supabaseReady) return;
    let cancelled = false;
    void pullAll(tgId).then((remote) => {
      if (!remote || cancelled) return;
      setDb((prev) => {
        const merged = mergeRemote(prev, remote);
        saveDB(merged);
        return merged;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [tgId]);

  const notify = useCallback((data: Omit<ToastData, 'id'>) => {
    setToast({ ...data, id: Date.now() });
  }, []);

  /** Регистрация нового ученика: имя + уровень, Telegram ID — автоматически. */
  const handleRegister = useCallback(
    (n: string, l: CEFRLevel) => {
      setDb(registerUser(db, n, l));
      hapticSuccess();
      notify({
        title: `Bienvenue, ${n}! 🥐`,
        subtitle: 'Профиль создан — можно отмечать занятия',
        emoji: '💌',
      });
    },
    [db, notify],
  );

  /** Модуль 2: сохранение отметки занятия. */
  const handleSubmitActivity = useCallback(
    (type: ActivityType, note: string) => {
      const result = logActivity(db, type, note);
      setDb(result.db);
      setShowActivity(false);
      hapticSuccess();

      const kindLabel =
        type === 'hw' ? 'домашнее задание' : type === 'lesson' ? 'урок' : type === 'pronunciation' ? 'произношение' : 'серия 7 дней';

      notify({
        title: `Bravo! +${result.croissantsGained} круассанов!`,
        subtitle: `Отмечено: ${kindLabel} 🥐`,
        emoji: '🥐',
      });

      // Открытка за серию 7 дней (критерий приёмки)
      if (result.db.user.streakDays === 7) {
        setTimeout(() => {
          notify({
            title: 'Parisien! Открытка с Парижем 🗼',
            subtitle: 'Серия 7 дней — загляни во вкладку Succès',
            emoji: '💌',
          });
        }, 3000);
      }

      if (result.unlocked.length > 0) {
        setTimeout(() => {
          notify({
            title: `Новая открытка: ${result.unlocked[0].title}!`,
            subtitle: 'Поздравление от вашего репетитора ждёт во вкладке Succès',
            emoji: '🎉',
          });
        }, result.db.user.streakDays === 7 ? 6000 : 3000);
      }
    },
    [db, notify],
  );

  /** Модуль 4: открытие материала + счётчик подкастов для достижения «Меломан». */
  const handleOpenResource = useCallback(
    (r: Resource) => {
      if (r.type === 'podcast') {
        setDb(registerPodcastOpen(db));
      }
      window.open(r.url, '_blank', 'noopener,noreferrer');
    },
    [db],
  );

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-cream">
      {/* В Telegram — авто-регистрация, показываем загрузку, пока профиль создаётся */}
      {!db.user.registered && inTelegram && (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4">
          <img src="/logo.png" alt="Lola Parlé" className="h-24 w-24 animate-pop-in object-contain" />
          <p className="font-body text-sm italic text-taupe">Bonjour… создаём профиль</p>
        </div>
      )}

      {/* Вне Telegram (демо в браузере) — регистрация вручную */}
      {!db.user.registered && !inTelegram && (
        <>
          <Register defaultName={name} tgId={tgId} onRegister={handleRegister} />
          {toast && <Toast toast={toast} />}
        </>
      )}

      {db.user.registered && (
        <>
          <main className="flex-1 px-4 pb-28 pt-5">
        {tab === 'home' && (
          <Dashboard
            user={db.user}
            photoUrl={photoUrl}
            onLogActivity={() => setShowActivity(true)}
            onOpenLola={openLolaChat}
          />
        )}
        {tab === 'success' && <Achievements achievements={db.achievements} total={db.achievements.length} />}
        {tab === 'resources' && (
          <Resources
            resources={db.resources}
            onOpenResource={handleOpenResource}
            onOpenLola={openLolaChat}
          />
        )}
        {tab === 'profile' && (
          <Profile
            user={db.user}
            photoUrl={photoUrl}
            activities={db.activities}
            achievementCount={db.achievements.length}
            isAdmin={admin}
            onOpenLola={openLolaChat}
            onOpenAdmin={() => setShowAdmin(true)}
          />
        )}
      </main>

      {/* Нижняя навигация */}
      <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md border-t border-sand bg-cream/95 backdrop-blur">
        <div className="grid grid-cols-4 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2">
          {TABS.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                onClick={() => {
                  setTab(id);
                  hapticSelect();
                }}
                className="flex flex-col items-center gap-1 rounded-btn py-1.5"
              >
                <span
                  className={`flex h-9 w-14 items-center justify-center rounded-full transition-all ${
                    active ? 'bg-coffee/12 shadow-soft' : ''
                  }`}
                >
                  <Icon className={`h-6 w-6 ${active ? '' : 'opacity-55'}`} />
                </span>
                <span
                  className={`font-display text-[11px] ${
                    active ? 'font-semibold text-coffee' : 'text-taupe'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {showActivity && (
        <ActivityModal onClose={() => setShowActivity(false)} onSubmit={handleSubmitActivity} />
      )}

      {showAdmin && <Admin db={db} setDb={setDb} onClose={() => setShowAdmin(false)} />}

      {toast && <Toast toast={toast} />}
        </>
      )}
    </div>
  );
}
