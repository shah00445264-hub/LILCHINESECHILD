import Link from "next/link";

const navigation = [
  { label: "Главная", icon: "⌂", href: "/" },
  { label: "Записи", icon: "▣", href: "/?state=empty" },
  { label: "Питомцы", icon: "♧", href: "/" },
  { label: "Профиль", icon: "♙", href: "/" },
];

export function VetShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 pb-6 pt-5 sm:px-6 sm:pt-8 lg:px-8">
      <header className="flex items-center justify-between gap-4">
        <Link aria-label="Vet, главная" className="flex min-w-0 items-center gap-3" href="/">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-pill bg-primary-soft text-section text-primary" aria-hidden="true">🐾</span>
          <span className="min-w-0">
            <span className="block truncate text-section font-bold">Барсик</span>
            <span className="block text-caption text-secondary">Кот, 6 лет</span>
          </span>
        </Link>
        <button aria-label="Уведомления" className="flex size-11 shrink-0 items-center justify-center rounded-pill border border-line bg-surface text-section shadow-card" type="button">♧</button>
      </header>

      <div className="mt-5 hidden items-center gap-3 rounded-control border border-line bg-surface px-4 py-3 text-body text-secondary shadow-card md:flex" aria-label="Поиск">
        <span aria-hidden="true">⌕</span>
        <span>Врач, специализация или симптом</span>
      </div>

      <main className="mt-6">{children}</main>

      <nav aria-label="Основная навигация" className="mx-auto mt-6 flex max-w-6xl justify-around border-t border-line bg-surface/95 px-2 py-2 shadow-card backdrop-blur md:sticky md:bottom-5 md:ml-auto md:mt-4 md:w-fit md:justify-start md:gap-2 md:rounded-card md:border md:px-3">
        {navigation.map((item, index) => (
          <Link className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-control px-2 py-2 text-caption md:min-w-20 ${index === 0 ? "bg-primary-soft font-semibold text-primary" : "text-secondary hover:bg-muted"}`} href={item.href} key={item.label}>
            <span className="text-section leading-none" aria-hidden="true">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
