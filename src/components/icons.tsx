// Иконки линейные, stroke 2, цвет #A67C58 (ТЗ, UI/UX)

type P = { className?: string };

const base = 'stroke-coffee fill-none';

export const IconHome = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={className} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path className={base} d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19Z" />
    <path className={base} d="M9.5 20.5v-6h5v6" />
  </svg>
);

export const IconCard = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={className} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <rect className={base} x="3" y="5" width="18" height="14" rx="2.5" />
    <path className={base} d="m3.5 7 8.5 6 8.5-6" />
  </svg>
);

export const IconBook = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={className} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path className={base} d="M12 6.5C10.5 5 8.5 4.5 5 4.8v13c3.5-.3 5.5.2 7 1.7 1.5-1.5 3.5-2 7-1.7v-13c-3.5-.3-5.5.2-7 1.7Z" />
    <path className={base} d="M12 6.5v13" />
  </svg>
);

export const IconUser = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={className} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <circle className={base} cx="12" cy="8.5" r="3.5" />
    <path className={base} d="M5 20c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5" />
  </svg>
);

export const IconFlame = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={className} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path className={base} d="M12 3s5 4 5 8.5a5 5 0 0 1-10 0C7 9 9 7.5 9 7.5s.5 2 2 2.5c0-3 1-5 1-7Z" />
    <path className={base} d="M12 21a3 3 0 0 0 3-3c0-2-3-4-3-4s-3 2-3 4a3 3 0 0 0 3 3Z" />
  </svg>
);

export const IconPlus = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={className} strokeWidth="2" strokeLinecap="round" fill="none">
    <path className={base} d="M12 5v14M5 12h14" />
  </svg>
);

export const IconChat = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={className} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path className={base} d="M20 12c0 4-3.6 7-8 7-1.2 0-2.3-.2-3.3-.6L4 20l1.4-3.6C4.5 15.2 4 13.7 4 12c0-4 3.6-7 8-7s8 3 8 7Z" />
  </svg>
);

export const IconCheck = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={className} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path className={base} d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export const IconLock = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={className} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <rect className={base} x="5" y="10.5" width="14" height="9.5" rx="2.5" />
    <path className={base} d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
  </svg>
);

export const IconPlay = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={className} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <circle className={base} cx="12" cy="12" r="8.5" />
    <path className={base} d="m10 8.5 6 3.5-6 3.5Z" />
  </svg>
);

export const IconSettings = ({ className = '' }: P) => (
  <svg viewBox="0 0 24 24" className={className} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <circle className={base} cx="12" cy="12" r="3" />
    <path className={base} d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.2 3h-4L9.7 5.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.7h4l.4-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2Z" />
  </svg>
);
