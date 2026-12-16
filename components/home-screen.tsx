import Link from "next/link";
import { VetShell } from "@/components/vet-shell";

const specialties = [
  ["♡", "Кардиолог"],
  ["✣", "Дерматолог"],
  ["◉", "Офтальмолог"],
  ["♧", "Онколог"],
  ["⌁", "Ортопед"],
  ["✚", "Все специалисты"],
];

function StateMessage({ state }: { state: "empty" | "error" }) {
  if (state === "empty") {
    return (
      <section className="rounded-card border border-line bg-surface p-6 text-center shadow-card sm:p-8">
        <span className="mx-auto flex size-14 items-center justify-center rounded-pill bg-primary-soft text-page text-primary" aria-hidden="true">🐾</span>
        <h1 className="mt-4 text-section font-bold">Добавьте питомца</h1>
        <p className="mx-auto mt-2 max-w-prose text-body leading-6 text-secondary">Здесь появятся его карточка, симптомы и записи к врачу.</p>
        <Link className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-5 font-semibold text-on-primary hover:bg-primary-hover" href="/symptoms">Продолжить без профиля</Link>
      </section>
    );
  }

  return (
    <section className="rounded-card border border-danger/20 bg-surface p-6 text-center shadow-card sm:p-8" role="alert">
      <span className="mx-auto flex size-14 items-center justify-center rounded-pill bg-danger-soft text-page text-danger" aria-hidden="true">!</span>
      <h1 className="mt-4 text-section font-bold">Не удалось загрузить данные</h1>
      <p className="mx-auto mt-2 max-w-prose text-body leading-6 text-secondary">Проверьте соединение и попробуйте ещё раз.</p>
      <Link className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-surface px-5 font-semibold text-ink hover:bg-muted" href="/?state=success">Повторить</Link>
    </section>
  );
}

function LoadingState() {
  return (
    <div aria-label="Загрузка главной страницы" aria-busy="true" className="space-y-5">
      <div className="h-7 w-2/3 animate-pulse rounded-control bg-muted" />
      <div className="grid gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map((item) => <div className="h-36 animate-pulse rounded-card border border-line bg-surface" key={item} />)}
      </div>
      <div className="h-5 w-1/3 animate-pulse rounded-control bg-muted" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((item) => <div className="h-20 animate-pulse rounded-card bg-surface" key={item} />)}</div>
    </div>
  );
}

function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-caption font-semibold uppercase tracking-wide text-primary">Главная</p>
        <h1 className="mt-2 text-page font-bold">Доброе утро, Антон</h1>
        <p className="mt-2 text-body text-secondary">Как чувствует себя Барсик?</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-section font-bold">Что беспокоит Барсика?</h2>
              <p className="mt-1 text-caption text-secondary">Выберите симптомы, чтобы подготовиться к визиту</p>
            </div>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-warning-soft text-warning" aria-hidden="true">♡</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2" aria-label="Частые симптомы">
            {["Рвота", "Вялость", "Не ест", "Хромает"].map((symptom) => <span className="rounded-control border border-line px-3 py-2 text-caption text-secondary" key={symptom}>{symptom}</span>)}
          </div>
          <Link className="mt-4 flex min-h-11 items-center justify-center rounded-control bg-primary px-4 font-semibold text-on-primary hover:bg-primary-hover" href="/symptoms">Проверить симптомы питомца</Link>
        </section>

        <Link className="flex min-h-36 flex-col justify-between rounded-card bg-primary p-5 text-on-primary shadow-card sm:p-6" href="/?state=empty">
          <div className="flex items-center justify-between gap-3">
            <span className="flex size-10 items-center justify-center rounded-control bg-on-primary/15 text-section" aria-hidden="true">▤</span>
            <span aria-hidden="true">→</span>
          </div>
          <span>
            <span className="block text-section font-bold">Медкарта Барсика</span>
            <span className="mt-1 block text-caption text-on-primary/80">Приёмы, назначения и анализы</span>
          </span>
        </Link>
      </div>

      <section aria-labelledby="specialties-title">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-section font-bold" id="specialties-title">Специалисты для кошек</h2>
          <Link className="text-caption font-semibold text-primary" href="/symptoms">Все</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {specialties.map(([icon, name]) => (
            <Link className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-card border border-line bg-surface p-3 text-center shadow-card transition hover:border-primary" href="/symptoms" key={name}>
              <span className="flex size-10 items-center justify-center rounded-pill bg-primary-soft text-section text-primary" aria-hidden="true">{icon}</span>
              <span className="text-caption font-semibold">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-section font-bold">Ближайший приём</h2>
            <p className="mt-1 text-caption text-secondary">Пока записей нет</p>
          </div>
          <Link className="shrink-0 rounded-control border border-primary px-4 py-2 text-caption font-semibold text-primary hover:bg-primary-soft" href="/symptoms">Найти врача</Link>
        </div>
      </section>
    </div>
  );
}

export function HomeScreen({ state }: { state: string }) {
  const validState = ["loading", "empty", "error"].includes(state) ? state : "success";
  return (
    <VetShell>
      {validState === "loading" ? <LoadingState /> : validState === "empty" || validState === "error" ? <StateMessage state={validState} /> : <Dashboard />}
    </VetShell>
  );
}
