// Мягкие уведомления в стиле бренда: «Bravo! +10 круассанов!»

export interface ToastData {
  id: number;
  title: string;
  subtitle?: string;
  emoji?: string;
  kind?: 'success' | 'info';
}

export function Toast({ toast }: { toast: ToastData }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4">
      <div
        key={toast.id}
        className="animate-toast-in rounded-modal border border-sand bg-white px-5 py-3 shadow-lift"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{toast.emoji ?? '🥐'}</span>
          <div>
            <p className="font-display text-[15px] font-semibold text-coffee">{toast.title}</p>
            {toast.subtitle && <p className="font-body text-sm text-ink/80">{toast.subtitle}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
