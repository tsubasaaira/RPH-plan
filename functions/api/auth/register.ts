import { json, hashPassword, randomToken, sha256, setSessionCookie } from "../../../src/lib/server";

export async function onRequestPost({ request, env }: any) {
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10) {
    return json({ error: "Masukkan nama, e-mel sah dan kata laluan sekurang-kurangnya 10 aksara." }, 400);
  }
  const exists = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
  if (exists) return json({ error: "E-mel ini telah didaftarkan." }, 409);

  const id = crypto.randomUUID();
  const passwordHash = await hashPassword(password);
  await env.DB.prepare("INSERT INTO users (id,name,email,password_hash) VALUES (?,?,?,?)")
    .bind(id, name, email, passwordHash).run();

  const token = randomToken();
  const expires = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 14;
  await env.DB.prepare("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)")
    .bind(await sha256(token), id, expires).run();

  return new Response(JSON.stringify({ user: { id, name, email } }), {
    headers: { "Content-Type": "application/json", "Set-Cookie": setSessionCookie(token) }
  });
}