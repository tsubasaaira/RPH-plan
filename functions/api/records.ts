const ALLOWED = new Set(["rph", "followup", "cocurricular", "pbd", "daily-reflection", "weekly-journal", "calendar"]);
export async function onRequestGet({ request, env, data }: any) {
  const type = new URL(request.url).searchParams.get("type");
  if (!type || !ALLOWED.has(type)) return Response.json({ error: "Jenis rekod tidak sah." }, { status: 400 });
  const { results } = await env.DB.prepare(
    "SELECT id,type,title,payload,created_at,updated_at FROM records WHERE user_id = ? AND type = ? ORDER BY updated_at DESC"
  ).bind(data.user.id, type).all();
  return Response.json({ records: results.map((r: any) => ({ ...r, payload: JSON.parse(r.payload) })) });
}
export async function onRequestPost({ request, env, data }: any) {
  const body = await request.json().catch(() => ({}));
  const type = String(body.type || "");
  const payload = body.payload;
  if (!ALLOWED.has(type) || !payload || typeof payload !== "object") return Response.json({ error: "Data tidak lengkap." }, { status: 400 });
  const id = String(body.id || crypto.randomUUID());
  const title = String(body.title || payload.topic || payload.title || type).slice(0, 180);
  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO records (id,user_id,type,title,payload,created_at,updated_at)
     VALUES (?,?,?,?,?,?,?)
     ON CONFLICT(id) DO UPDATE SET title=excluded.title,payload=excluded.payload,updated_at=excluded.updated_at
     WHERE records.user_id=excluded.user_id`
  ).bind(id, data.user.id, type, title, JSON.stringify(payload), now, now).run();
  return Response.json({ ok: true, id });
}
export async function onRequestDelete({ request, env, data }: any) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "ID diperlukan." }, { status: 400 });
  await env.DB.prepare("DELETE FROM records WHERE id = ? AND user_id = ?").bind(id, data.user.id).run();
  return Response.json({ ok: true });
}