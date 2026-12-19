# Lola Parle Tracker — Telegram Mini App

Уютный трекер успеваемости с геймификацией для учеников Lola Parle (12–20 лет, уровни A1–B2).

## Стек

- React 18 + TypeScript + Vite
- Tailwind CSS (кастомная конфигурация под палитру брендбука)
- Telegram Mini Apps SDK (`telegram-web-app.js`)
- Хранение данных MVP — localStorage (схема повторяет ТЗ: users / activities / achievements / resources → легко переключить на Supabase/Firebase)

## Запуск

```bash
npm install
npm run dev
```

Сборка:

```bash
npm run build
npm run preview
```

## Цвета (из брендбука)

| Роль | HEX |
|---|---|
| Фон | `#F5E9DD` |
| Карточки | `#E6D1B5` |
| Заголовки | `#C7A98A` |
| Кнопки / CTA | `#A67C58` |
| Текст | `#4A3B32` |
| Белый | `#FFFFFF` |

Шрифты: **Poppins** (заголовки, кнопки, цифры) и **Lora** (текст).

## Админ-панель репетитора

1. Укажите Telegram ID репетитора в `src/lib/config.ts` (`ADMIN_TG_IDS`).
2. Либо откройте приложение с параметром `?admin=1` (демо-режим).
3. Вкладка **Profil** → «Админ-панель для репетитора».

## Структура

```
src/
  App.tsx               — навигация, тосты, глобальная логика
  components/           — Dashboard, ActivityModal, Achievements,
                          Resources, Profile, Admin, Toast, ParisArt (SVG), icons
  lib/
    config.ts           — админ-ID, уровни A1–B2
    data.ts             — виды активности, стартовые материалы
    store.ts            — хранилище + логика очков/серии/достижений
    tg.ts               — обёртка Telegram WebApp SDK
    types.ts            — типы данных
tailwind.config.js      — фирменные цвета, шрифты, тени, радиусы
```

## Деплой

Vercel / Netlify: сборка `npm run build`, выходная папка `dist`.
Не забудьте указать домен в BotFather → Mini App → Web App URL.


```
## 📸 Скриншоты проекта

### Главный экран трекера
![Главный экран](lola-parle-tracker1.png)

### Открытки Парижа
![Открытки Парижа](lola-parle-tracker2.png)

### Видео и подкасты
![Видео и подкасты](lola-parle-tracker3.png)

### Профиль ученика
![Профиль ученика](lola-parle-tracker4.png)


