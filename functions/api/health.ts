export async function onRequestGet() {
  return Response.json({ ok: true, app: "RPH Smart", version: "1.0.0" });
}