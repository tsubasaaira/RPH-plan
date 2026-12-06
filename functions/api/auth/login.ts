import { json, verifyPassword, randomToken, sha256, setSessionCookie } from "../../../src/lib/server";

export async function onRequestPost({ request, env }: any) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const user: any = await env.DB.prepare("SELECT id,name,email,password_hash FROM users WHERE email = ?")
    .bind(email).first();

  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return json({ error: "E-mel atau kata laluan tidak tepat." }, 401);
  }

  const token = randomToken();
  const expires = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 14;
  await env.DB.prepare("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)")
    .bind(await sha256(token), user.id, expires).run();

  return new Response(JSON.stringify({ user: { id: user.id, name: user.name, email: user.email } }), {
    headers: { "Content-Type": "application/json", "Set-Cookie": setSessionCookie(token) }
  });
}