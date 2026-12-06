export async function onRequestGet({ params, env, data }: any) {
  const row: any = await env.DB.prepare("SELECT * FROM uploaded_files WHERE id=? AND user_id=?")
    .bind(params.id, data.user.id).first();
  if (!row) return new Response("Tidak dijumpai", { status: 404 });
  const object = await env.FILES.get(row.object_key);
  if (!object) return new Response("Fail tiada", { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(row.filename)}`);
  headers.set("Cache-Control", "private, no-store");
  return new Response(object.body, { headers });
}