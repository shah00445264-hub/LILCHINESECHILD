import Link from "next/link";
import { VetShell } from "@/components/vet-shell";

const symptoms = ["Рвота", "Вялость", "Не ест", "Хромает", "Чешется", "Кашель"];
const urgentSymptoms = ["Судороги", "Трудно дышит", "Без сознания", "Сильное кровотечение", "Съел опасное"];

function FormState({ state }: { state: "error" | "success" }) {
  if (state === "error") {
    return (
      <section className="rounded-card border border-danger/20 bg-surface p-6 shadow-card" role="alert">
        <p className="text-caption font-semibold uppercase tracking-wide text-danger">Не отправлено</p>
        <h1 className="mt-2 text-title font-bold">Не удалось сохранить симптомы</h1>
        <p className="mt-2 text-body leading-6 text-secondary">Проверьте соединение и попробуйте ещё раз. Выбранные симптомы можно отметить повторно.</p>
        <Link className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-5 font-semibold text-on-primary hover:bg-primary-hover" href="/symptoms">Вернуться к анкете</Link>
      </section>
    );
  }

  return (
    <section className="rounded-card border border-line bg-surface p-6 shadow-card" role="status">
      <span className="flex size-12 items-center justify-center rounded-pill bg-success-soft text-title font-bold text-success" aria-hidden="true">✓</span>
      <h1 className="mt-4 text-title font-bold">Симптомы сохранены</h1>
      <p className="mt-2 text-body leading-6 text-secondary">Эта анкета поможет подготовиться к разговору с ветеринаром. Она не ставит диагноз и не заменяет консультацию.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link className="inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-5 font-semibold text-on-primary hover:bg-primary-hover" href="/">На главную</Link>
        <Link className="inline-flex min-h-11 items-center justify-center rounded-control border border-line px-5 font-semibold text-ink hover:bg-muted" href="/symptoms">Изменить симптомы</Link>
      </div>
    </section>
  );
}

function SymptomForm() {
  return (
    <form action="/symptoms" className="space-y-5" method="get">
      <input name="state" type="hidden" value="success" />
      <fieldset className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
        <legend className="px-2 text-section font-bold">Что беспокоит питомца?</legend>
        <p className="mb-4 text-body leading-6 text-secondary">Выберите всё, что заметили. Это поможет подготовиться к визиту.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {symptoms.map((symptom, index) => (
            <label className="flex min-h-12 cursor-pointer items-center gap-2 rounded-control border border-line px-3 py-2 text-label leading-5 has-[:checked]:border-primary has-[:checked]:bg-primary-soft" key={symptom}>
              <input className="size-4 accent-primary" name="symptom" required={index === 0} type="checkbox" value={symptom} />
              <span>{symptom}</span>
            </label>
          ))}
        </div>
        <label className="mt-4 block text-label font-semibold" htmlFor="details">Другие наблюдения</label>
        <textarea className="mt-2 min-h-24 w-full resize-y" id="details" name="details" placeholder="Например, когда началось и что изменилось" />
      </fieldset>

      <section className="rounded-card border border-warning/30 bg-warning-soft p-5 sm:p-6" aria-labelledby="urgent-title">
        <h2 className="text-section font-bold text-warning" id="urgent-title">Опасные признаки</h2>
        <p className="mt-1 text-body leading-6 text-ink">Если питомцу трудно дышать, он без сознания или у него судороги, срочно свяжитесь с ближайшей ветеринарной клиникой.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {urgentSymptoms.map((symptom) => <span className="rounded-pill border border-warning/30 bg-surface px-3 py-2 text-caption text-warning" key={symptom}>{symptom}</span>)}
        </div>
      </section>

      <button className="flex min-h-12 w-full items-center justify-center rounded-control bg-primary px-5 font-semibold text-on-primary hover:bg-primary-hover" type="submit">Сохранить симптомы</button>
      <p className="text-center text-caption leading-4 text-secondary">Информация носит справочный характер и не заменяет консультацию ветеринара.</p>
    </form>
  );
}

export function SymptomsScreen({ state }: { state: string }) {
  const validState = state === "error" || state === "success" ? state : "ready";

  return (
    <VetShell>
      <div className="space-y-5">
        {validState === "ready" ? (
          <>
            <header>
              <Link className="text-label font-semibold text-primary" href="/">← Главная</Link>
              <p className="mt-5 text-caption font-semibold uppercase tracking-wide text-primary">Анкета питомца</p>
              <h1 className="mt-2 text-page font-bold leading-page">Выбор симптомов</h1>
              <p className="mt-2 text-body leading-6 text-secondary">Отметьте изменения в самочувствии Барсика.</p>
            </header>
            <SymptomForm />
            <Link className="block text-center text-caption text-secondary underline underline-offset-4" href="/symptoms?state=error">Показать пример ошибки отправки</Link>
          </>
        ) : <FormState state={validState} />}
      </div>
    </VetShell>
  );
}
