// Открытки с видами Парижа — простые SVG в фирменной палитре.
// Никаких внешних картинок: всё рисуется цветами брендбука.

export function ParisArt({ variant }: { variant: 'eiffel' | 'montmartre' | 'seine' }) {
  if (variant === 'eiffel') return <Eiffel />;
  if (variant === 'montmartre') return <Montmartre />;
  return <Seine />;
}

const sky = '#F5E9DD';
const sun = '#E6D1B5';
const accent = '#A67C58';
const dark = '#4A3B32';
const soft = '#C7A98A';

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 320 200" className="h-full w-full" role="img" aria-hidden="true">
      <rect width="320" height="200" fill={sky} />
      {children}
    </svg>
  );
}

function Eiffel() {
  return (
    <Frame>
      <circle cx="252" cy="52" r="26" fill={sun} />
      {/* облака */}
      <ellipse cx="70" cy="46" rx="26" ry="10" fill="#FFFFFF" opacity="0.8" />
      <ellipse cx="96" cy="52" rx="18" ry="8" fill="#FFFFFF" opacity="0.6" />
      {/* Эйфелева башня */}
      <path
        d="M160 24 L170 96 L186 168 L134 168 L150 96 Z"
        fill={accent}
      />
      <path d="M160 24 L170 96 L186 168 L160 168 Z" fill={dark} opacity="0.85" />
      <rect x="146" y="92" width="28" height="5" fill={dark} />
      <rect x="138" y="132" width="44" height="5" fill={dark} />
      <path d="M154 168 L160 140 L166 168 Z" fill={sky} />
      {/* земля */}
      <rect y="168" width="320" height="32" fill={soft} />
      <path d="M0 168 Q80 156 160 168 T320 168 V200 H0 Z" fill={sun} />
    </Frame>
  );
}

function Montmartre() {
  return (
    <Frame>
      <circle cx="64" cy="50" r="24" fill={sun} />
      {/* холмы Монмартра */}
      <path d="M0 150 Q80 108 160 146 T320 138 V200 H0 Z" fill={soft} />
      <path d="M0 172 Q120 140 220 168 T320 164 V200 H0 Z" fill={sun} />
      {/* базилика Сакре-Кёр */}
      <rect x="140" y="96" width="46" height="46" fill="#FFFFFF" />
      <path d="M163 60 a20 20 0 0 1 20 20 v62 h-40 V80 a20 20 0 0 1 20 -20 Z" fill="#FFFFFF" />
      <circle cx="163" cy="76" r="9" fill={soft} />
      <rect x="159" y="42" width="8" height="22" fill="#FFFFFF" />
      <rect x="154" y="48" width="18" height="6" fill="#FFFFFF" />
      {/* боковые башни */}
      <rect x="128" y="112" width="16" height="30" fill="#FFFFFF" />
      <rect x="182" y="112" width="16" height="30" fill="#FFFFFF" />
      <rect x="157" y="118" width="12" height="24" fill={accent} />
      {/* деревья */}
      <circle cx="72" cy="160" r="16" fill={accent} />
      <rect x="69" y="160" width="6" height="18" fill={dark} />
      <circle cx="256" cy="164" r="13" fill={accent} />
      <rect x="253" y="164" width="6" height="16" fill={dark} />
      <rect y="178" width="320" height="22" fill={dark} opacity="0.9" />
      <rect y="184" width="320" height="4" fill={sun} opacity="0.7" />
    </Frame>
  );
}

function Seine() {
  return (
    <Frame>
      <circle cx="248" cy="48" r="24" fill={sun} />
      {/* мост */}
      <path
        d="M20 132 H300 v10 H20 Z"
        fill={accent}
      />
      <path d="M60 142 a24 20 0 0 1 48 0" fill="none" stroke={dark} strokeWidth="6" />
      <path d="M136 142 a24 20 0 0 1 48 0" fill="none" stroke={dark} strokeWidth="6" />
      <path d="M212 142 a24 20 0 0 1 48 0" fill="none" stroke={dark} strokeWidth="6" />
      {/* перила */}
      <g stroke={dark} strokeWidth="3">
        <line x1="20" y1="120" x2="300" y2="120" />
        <line x1="48" y1="120" x2="48" y2="132" />
        <line x1="104" y1="120" x2="104" y2="132" />
        <line x1="160" y1="120" x2="160" y2="132" />
        <line x1="216" y1="120" x2="216" y2="132" />
        <line x1="272" y1="120" x2="272" y2="132" />
      </g>
      {/* вода */}
      <rect y="152" width="320" height="48" fill={soft} />
      <path d="M0 152 Q40 160 80 152 T160 152 T240 152 T320 152 V200 H0 Z" fill={sun} opacity="0.9" />
      <g stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7">
        <line x1="36" y1="176" x2="86" y2="176" />
        <line x1="150" y1="186" x2="210" y2="186" />
        <line x1="240" y1="170" x2="286" y2="170" />
      </g>
      {/* лодка */}
      <path d="M120 166 h56 l-10 12 h-36 Z" fill={dark} />
      <rect x="146" y="150" width="4" height="16" fill={dark} />
      <path d="M150 150 l18 6 l-18 6 Z" fill="#FFFFFF" />
    </Frame>
  );
}
