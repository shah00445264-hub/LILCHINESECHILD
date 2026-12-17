import Link from "next/link";
import { Icon, VetShell } from "@/components/vet-shell";

const petTypes = ["Кошки", "Собаки", "Грызуны", "Птицы", "Рептилии"];
const specialties = [
  ["heart", "Кардиолог"],
  ["drop", "Дерматолог"],
  ["eye", "Офтальмолог"],
  ["paw", "Онколог"],
  ["bone", "Ортопед"],
  ["grid", "Все"],
];

function StateMessage({ state }: { state: "empty" | "error" }) {
  if (state === "empty") {
    return (
      <section className="rounded-card border border-line bg-surface p-5 text-center shadow-card" aria-labelledby="empty-title">
        <span className="mx-auto flex size-12 items-center justify-center rounded-pill bg-primary-soft text-primary"><Icon className="size-6" name="paw" /></span>
        <h1 className="mt-3 text-section font-bold leading-section" id="empty-title">Добавьте питомца</h1>
        <p className="mx-auto mt-2 max-w-prose text-body leading-body text-secondary">Здесь появятся его карточка, симптомы и записи к врачу.</p>
        <Link className="mt-4 inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-5 text-button font-semibold text-on-primary hover:bg-primary-hover" href="/symptoms?state=ready">Продолжить без профиля</Link>
      </section>
    );
  }

  return (
    <section className="rounded-card border border-danger/20 bg-surface p-5 text-center shadow-card" role="alert">
      <span className="mx-auto flex size-12 items-center justify-center rounded-pill bg-danger-soft text-title font-bold text-danger">!</span>
      <h1 className="mt-3 text-section font-bold leading-section">Не удалось загрузить данные</h1>
      <p className="mx-auto mt-2 max-w-prose text-body leading-body text-secondary">Проверьте соединение и попробуйте ещё раз.</p>
      <Link className="mt-4 inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-surface px-5 text-button font-semibold text-ink hover:bg-muted" href="/?state=success">Повторить</Link>
    </section>
  );
}

function LoadingState() {
  return (
    <div aria-label="Загрузка главной страницы" aria-busy="true" className="space-y-3">
      <div className="h-36 animate-pulse rounded-card bg-surface" />
      <div className="h-20 animate-pulse rounded-card bg-primary" />
      <div className="h-7 w-2/3 animate-pulse rounded-control bg-muted" />
      <div className="grid grid-cols-3 gap-2">{[1, 2, 3, 4, 5, 6].map((item) => <div className="h-16 animate-pulse rounded-control bg-surface" key={item} />)}</div>
    </div>
  );
}

function Dashboard() {
  return (
    <div className="space-y-3 pb-2">
      <section className="rounded-card border border-line bg-surface p-3.5 shadow-card">
        <h1 className="text-section font-bold leading-section">Что беспокоит Барсика?</h1>
        <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Частые симптомы">
          {["Рвота", "Вялость", "Не ест", "Хромает"].map((symptom, index) => <span className={`rounded-pill border px-2.5 py-1.5 text-caption leading-caption ${index === 0 ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface text-secondary"}`} key={symptom}>{symptom}</span>)}
        </div>
        <Link className="mt-2.5 flex min-h-10 items-center justify-center rounded-control bg-primary px-4 text-button font-semibold text-on-primary hover:bg-primary-hover" href="/symptoms?state=ready">Выбрать симптомы</Link>
      </section>

      <Link className="flex min-h-20 items-center justify-between rounded-card bg-primary px-3.5 py-3 text-on-primary shadow-card" href="/?state=empty">
        <span className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-control border border-on-primary/25"><Icon className="size-5" name="file" /></span>
          <span><span className="block text-label font-semibold leading-label">Медкарта Барсика</span><span className="mt-0.5 block text-micro leading-4 text-on-primary/80">Приёмы, анализы, назначения</span></span>
        </span>
        <Icon className="size-5 shrink-0" name="arrow" />
      </Link>

      <div className="flex gap-1.5 overflow-x-auto py-0.5" aria-label="Вид питомца">
        {petTypes.map((type, index) => <span className={`shrink-0 rounded-pill border px-2.5 py-1.5 text-caption leading-caption ${index === 0 ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface text-secondary"}`} key={type}>{type}</span>)}
      </div>

      <section aria-labelledby="specialties-title">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-section font-bold leading-section" id="specialties-title">Специалисты для кошек</h2>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {specialties.map(([icon, name]) => (
            <Link className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-card border border-line bg-surface p-2 text-center shadow-card" href="/symptoms?state=ready" key={name}>
              <span className="flex size-8 items-center justify-center rounded-control bg-primary-soft text-primary"><Icon className="size-5" name={icon} /></span>
              <span className="text-micro font-medium leading-4 text-ink">{name}</span>
            </Link>
          ))}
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
