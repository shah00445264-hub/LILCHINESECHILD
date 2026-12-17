export async function GET() {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!projectUrl || !publishableKey) {
    console.error(JSON.stringify({
      event: "vet.health_check_failed",
      dependency: "supabase_auth",
      reason: "missing_configuration",
    }));
    return Response.json({ ok: false, layer: "supabase_auth" }, { status: 503 });
  }

  let response: Response;
  try {
    response = await fetch(`${projectUrl.replace(/\/$/, "")}/auth/v1/health`, {
      headers: { apikey: publishableKey },
      cache: "no-store",
    });
  } catch (error) {
    console.error(JSON.stringify({
      event: "vet.health_check_failed",
      dependency: "supabase_auth",
      reason: "network_error",
      errorName: error instanceof Error ? error.name : "unknown",
    }));
    return Response.json({ ok: false, layer: "supabase_auth" }, { status: 503 });
  }

  if (!response.ok) {
    console.error(JSON.stringify({
      event: "vet.health_check_failed",
      dependency: "supabase_auth",
      reason: "service_unavailable",
      status: response.status,
    }));
    return Response.json({ ok: false, layer: "supabase_auth" }, { status: 503 });
  }

  return Response.json({
    ok: true,
    layer: "server+supabase_auth",
    message: "Сервер и Supabase Auth доступны",
  });
}
