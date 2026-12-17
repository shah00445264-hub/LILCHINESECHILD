import Link from "next/link";

const navigation = [
  { label: "Главная", icon: "home", href: "/?state=success" },
  { label: "Записи", icon: "calendar", href: "/" },
  { label: "Питомец", icon: "paw", href: "/?state=success" },
  { label: "Профиль", icon: "user", href: "/" },
];

function Icon({ name, className = "" }: { name: string; className?: string }) {
  const paths: Record<string, React.ReactNode> = {
    cat: <><path d="M5 9 4 4l5 2a9 9 0 0 1 6 0l5-2-1 5a8 8 0 1 1-14 0Z"/><path d="M9 12h.01M15 12h.01M9 16c1.7 1.4 4.3 1.4 6 0"/></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4 4"/></>,
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></>,
    paw: <><ellipse cx="12" cy="16" rx="5" ry="4"/><circle cx="5.5" cy="10" r="2"/><circle cx="10" cy="6.5" r="2"/><circle cx="15" cy="6.5" r="2"/><circle cx="18.5" cy="10" r="2"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    file: <><path d="M5 3h9l5 5v13H5z"/><path d="M14 3v6h5M9 14h6m-6 3h6"/></>,
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6"/></>,
    heart: <path d="M20.8 8.8c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10A4.8 4.8 0 0 1 12 6.5a4.8 4.8 0 0 1 8.8 2.3Z"/>,
    drop: <><path d="M12 3s7 8 7 12a7 7 0 0 1-14 0c0-4 7-12 7-12Z"/><path d="M9 16a3 3 0 0 0 3 3"/></>,
    eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></>,
    bone: <path d="M8 9 6 7a2.5 2.5 0 1 0-3 3l2 2-2 2a2.5 2.5 0 1 0 3 3l2-2 8-8 2 2a2.5 2.5 0 1 0 3-3l-2-2 2-2a2.5 2.5 0 1 0-3-3l-2 2-8 8Z"/>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  };

  return <svg aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24">{paths[name]}</svg>;
}

export { Icon };

export function StatusBar() {
  return (
    <div className="flex items-center justify-between text-micro font-semibold leading-4 text-ink" aria-label="Строка состояния">
      <span>9:41</span><span aria-hidden="true">▮ ▮ ▮　◉</span>
    </div>
  );
}

export function VetShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-screen w-full max-w-[402px] bg-canvas pb-24">
      <header className="px-4 pt-3">
        <StatusBar />
        <div className="mt-4 flex items-center justify-between">
          <Link aria-label="Профиль питомца Барсик" className="flex items-center gap-3" href="/?state=success">
            <span className="flex size-10 items-center justify-center rounded-pill bg-primary-soft text-primary"><Icon className="size-6" name="cat" /></span>
            <span><span className="block text-section font-bold leading-section">Барсик</span><span className="block text-caption leading-caption text-secondary">Кот, 6 лет</span></span>
          </Link>
          <button aria-label="Уведомления" className="flex size-10 items-center justify-center rounded-pill border border-line bg-surface text-ink shadow-card" type="button"><Icon className="size-5" name="bell" /></button>
        </div>
        <div className="mt-4 flex h-11 items-center gap-3 rounded-control border border-line bg-surface px-3 text-label text-secondary shadow-card" aria-label="Поиск">
          <Icon className="size-4 shrink-0" name="search" />
          <span>Врач, специализация или симптом</span>
        </div>
      </header>

      <main className="px-4 pt-4">{children}</main>

      <nav aria-label="Основная навигация" className="fixed inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-[402px] justify-around border-t border-line bg-surface px-3 pb-3 pt-1.5 shadow-card">
        {navigation.map((item, index) => (
          <Link aria-current={index === 0 ? "page" : undefined} className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-control py-1.5 text-micro ${index === 0 ? "bg-primary-soft font-semibold text-primary" : "text-nav"}`} href={item.href} key={item.label}>
            <Icon className="size-5" name={item.icon} />{item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
