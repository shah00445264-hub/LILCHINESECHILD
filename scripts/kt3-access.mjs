// Только для двух специально созданных учебных владельцев в проекте Vet.
import { readFile, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const sessions = [];
const marker = "<!-- kt3-results -->";
const file = new URL("../docs/security.md", import.meta.url);

class SetupError extends Error {}

function ensure(ok, message) {
  if (!ok) throw new SetupError(message);
}

async function request(path, token, body, method = body ? "POST" : "GET") {
  const response = await fetch(url + path, {
    redirect: "error", method, signal: AbortSignal.timeout(15000),
    headers: {
      apikey: key, "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(method === "PATCH" ? { Prefer: "return=representation" } : {}),
    },
    body: body && JSON.stringify(body),
  });
  return { status: response.status, data: await response.json().catch(() => null) };
}

async function login(label) {
  const silent = new Writable({ write(_part, _encoding, done) { done(); } });
  const reader = createInterface({ input: process.stdin, output: silent, terminal: true });
  let result;
  try {
    process.stdout.write("Почта владельца " + label + " (ввод скрыт) ");
    const email = (await reader.question("")).trim();
    process.stdout.write("\nПароль (ввод скрыт) ");
    const password = await reader.question("");
    result = await request("/auth/v1/token?grant_type=password", null, { email, password });
  } finally {
    reader.close();
    process.stdout.write("\n");
  }
  const token = result.data?.access_token;
  ensure(result.status === 200 && token, "Не удалось войти. Проверьте почту и пароль.");
  sessions.push(token);
  const { data } = await request("/rest/v1/profiles?select=id,role", token);
  ensure(data?.length === 1 && data[0].role === "owner", "Нужны два учебных владельца.");
  return { id: data[0].id, token };
}

async function main() {
  ensure(process.stdin.isTTY, "Запустите команду в терминале.");
  ensure(/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) && key?.startsWith("sb_publishable_"),
    "Проверьте адрес учебного проекта и публичный ключ.");
  const document = await readFile(file, "utf8");
  ensure(document.includes(marker), "В docs/security.md отсутствует место для результатов.");
  console.log("Проверка прав двух учебных владельцев на " + url);
  const a = await login("А");
  const b = await login("Б");
  ensure(a.id !== b.id, "Выберите разные учебные аккаунты.");
  const source = "/rest/v1/appointments?select=id,starts_at&order=starts_at.desc&limit=1";
  async function own(account) {
    const { data } = await request(source + "&owner_id=eq." + account.id, account.token);
    ensure(data?.length === 1 && Date.parse(data[0].starts_at) > Date.now(),
      "Каждому владельцу нужна хотя бы одна будущая запись.");
    return data[0];
  }
  const ownA = await own(a);
  const ownB = await own(b);
  const target = "/rest/v1/appointments?select=id&id=eq.";
  const results = [];
  async function probe(name, path, token, body, expected) {
    const { status, data } = await request(path, token, body, body ? "PATCH" : "GET");
    const result = Array.isArray(data) ? (data.length ? "есть строки" : "[]") :
      (/^[A-Z0-9]{5,10}$/.test(data?.code ?? "") ? data.code : "нет кода");
    const summary = status + " " + result;
    results.push("| " + name + " | `" + summary + "` |");
    console.log(name, summary);
    return expected.includes(summary);
  }
  const checks = [];
  checks.push(await probe("Без входа", "/rest/v1/appointments?select=id&limit=1",
    null, null, ["401 42501"]));
  checks.push(await probe("Чтение записи Б", target + ownB.id, a.token, null, ["200 []"]));
  checks.push(await probe("Изменение записи Б", target + ownB.id, a.token,
    { starts_at: ownB.starts_at }, ["200 []"]));
  checks.push(await probe("Дата в прошлом", target + ownA.id, a.token,
    { starts_at: "2000-01-01T10:00:00Z" }, ["400 23514"]));
  checks.push(await probe("Назначение себе роли врача", "/rest/v1/profiles?select=id&id=eq." + a.id,
    a.token, { role: "vet" }, ["403 42501"]));
  const ok = checks.every(Boolean);
  const report = [
    document.split(marker)[0] + marker, "",
    "Проверка от " + new Date().toISOString() + ". Перед проверкой оба владельца прочитали свои будущие записи.",
    "", "| Запрос | HTTP и ответ или код ошибки |", "| --- | --- |", ...results, "",
    ok ? "Все ответы совпали с ожидаемыми." : "Есть расхождения. Требуется проверка политик и данных.", "",
  ];
  await writeFile(file, report.join("\n"));
  if (!ok) process.exitCode = 1;
}

try {
  await main();
} catch (error) {
  console.error(error instanceof SetupError ? error.message : "Проверьте соединение и настройки проекта.");
  process.exitCode = 1;
} finally {
  for (const token of sessions) {
    await request("/auth/v1/logout?scope=local", token, undefined, "POST").catch(() => {});
  }
}
