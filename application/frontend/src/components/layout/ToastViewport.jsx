import { useEffect, useRef, useState } from 'react';

const toastStyles = {
  success: {
    icon: '✓',
    container: 'border-emerald-200 border-l-4 border-l-emerald-500 bg-[var(--surface)] text-[var(--heading)]',
    iconStyle: 'bg-emerald-100 text-emerald-700',
    role: 'status',
  },
  error: {
    icon: '!',
    container: 'border-rose-200 border-l-4 border-l-rose-500 bg-[var(--surface)] text-[var(--heading)]',
    iconStyle: 'bg-rose-100 text-rose-700',
    role: 'alert',
  },
  info: {
    icon: 'i',
    container: 'border-sky-200 border-l-4 border-l-sky-500 bg-[var(--surface)] text-[var(--heading)]',
    iconStyle: 'bg-sky-100 text-sky-700',
    role: 'status',
  },
};

function ToastViewport() {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
  const timers = useRef(new Map());

  useEffect(() => {
    const activeTimers = timers.current;

    const dismiss = (id) => {
      window.clearTimeout(activeTimers.get(id));
      activeTimers.delete(id);
      setToasts((current) => current.filter((item) => item.id !== id));
    };

    const handleToast = (event) => {
      const { type, message } = event.detail || {};
      if (!message || !toastStyles[type]) return;

      const id = ++nextId.current;
      setToasts((current) => [...current.slice(-3), { id, type, message }]);
      activeTimers.set(
        id,
        window.setTimeout(() => dismiss(id), type === 'error' ? 6000 : 4000)
      );
    };

    window.addEventListener('app-toast', handleToast);
    return () => {
      window.removeEventListener('app-toast', handleToast);
      activeTimers.forEach((timer) => window.clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 sm:right-6 sm:top-6"
      aria-live="polite"
      aria-relevant="additions"
    >
      {toasts.map((item) => {
        const style = toastStyles[item.type];

        return (
          <div
            key={item.id}
            role={style.role}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-xl shadow-slate-950/10 backdrop-blur transition-all ${style.container}`}
          >
            <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-black ${style.iconStyle}`}>
              {style.icon}
            </span>
            <p className="min-w-0 flex-1 pt-0.5 text-sm font-semibold leading-5">
              {item.message}
            </p>
            <button
              type="button"
              onClick={() => {
                window.clearTimeout(timers.current.get(item.id));
                timers.current.delete(item.id);
                setToasts((current) => current.filter((toastItem) => toastItem.id !== item.id));
              }}
              className="rounded-md px-1 text-lg leading-5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default ToastViewport;
