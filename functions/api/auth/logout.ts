import { sha256 } from "../../../src/lib/server";

export async function onRequestPost({ request, env }: any) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/(?:^|;\s*)rph_session=([^;]+)/);
  if (match) {
    const token = decodeURIComponent(match[1]);
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
  }
  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json", "Set-Cookie": "rph_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0" }
  });
}