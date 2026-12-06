const OPEN_PATHS = new Set([
  "/api/auth/register",
  "/api/auth/login",
  "/api/auth/logout",
  "/api/health"
]);

export async function onRequest(context: any) {
  const { request, env } = context;
  const url = new URL(request.url);

  if (!url.pathname.startsWith("/api/") || OPEN_PATHS.has(url.pathname)) {
    return context.next();
  }

  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/(?:^|;\s*)rph_session=([^;]+)/);
  if (!match) return Response.json({ error: "Sila log masuk dahulu." }, { status: 401 });

  const tokenHash = await sha256(decodeURIComponent(match[1]));
  const session = await env.DB.prepare(
    `SELECT users.id, users.name, users.email
     FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE sessions.token_hash = ? AND sessions.expires_at > ?`
  ).bind(tokenHash, Math.floor(Date.now() / 1000)).first();

  if (!session) {
    return new Response(JSON.stringify({ error: "Sesi tamat. Sila log masuk semula." }), {
      status: 401, headers: { "Content-Type": "application/json", "Set-Cookie": clearCookie() }
    });
  }

  context.data.user = session;
  return context.next();
}

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
}
function clearCookie() {
  return "rph_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0";
}
