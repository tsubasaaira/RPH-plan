const CATEGORIES = new Set(["rpt", "dskp", "template"]);
export async function onRequestGet({ env, data }: any) {
  const { results } = await env.DB.prepare(
    "SELECT id,category,subject,year,filename,content_type,size,created_at FROM uploaded_files WHERE user_id=? ORDER BY created_at DESC"
  ).bind(data.user.id).all();
  return Response.json({ files: results });
}
export async function onRequestPost({ request, env, data }: any) {
  const form = await request.formData();
  const file = form.get("file") as File | null;
  const category = String(form.get("category") || "");
  const subject = String(form.get("subject") || "");
  const year = String(form.get("year") || "");
  if (!file || !CATEGORIES.has(category)) return Response.json({ error: "Fail atau kategori tidak sah." }, { status: 400 });
  if (file.size > 15 * 1024 * 1024) return Response.json({ error: "Saiz maksimum fail ialah 15 MB." }, { status: 413 });
  const allowed = /\.(pdf|doc|docx|xls|xlsx|ppt|pptx)$/i;
  if (!allowed.test(file.name)) return Response.json({ error: "Format fail tidak disokong." }, { status: 415 });
  const id = crypto.randomUUID();
  const key = `${data.user.id}/${category}/${id}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  await env.FILES.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type || "application/octet-stream" } });
  await env.DB.prepare(
    "INSERT INTO uploaded_files (id,user_id,category,subject,year,filename,object_key,content_type,size) VALUES (?,?,?,?,?,?,?,?,?)"
  ).bind(id, data.user.id, category, subject, year, file.name, key, file.type || "application/octet-stream", file.size).run();
  return Response.json({ ok: true, id });
}
export async function onRequestDelete({ request, env, data }: any) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "ID diperlukan." }, { status: 400 });
  const row: any = await env.DB.prepare("SELECT object_key FROM uploaded_files WHERE id=? AND user_id=?").bind(id, data.user.id).first();
  if (row) {
    await env.FILES.delete(row.object_key);
    await env.DB.prepare("DELETE FROM uploaded_files WHERE id=? AND user_id=?").bind(id, data.user.id).run();
  }
  return Response.json({ ok: true });
}