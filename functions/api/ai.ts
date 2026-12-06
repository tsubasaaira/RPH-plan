export async function onRequestPost({ request, env }: any) {
  if (!env.OPENAI_API_KEY) return Response.json({ error: "AI belum dikonfigurasi. Admin perlu menetapkan OPENAI_API_KEY di Cloudflare." }, { status: 503 });
  const body = await request.json().catch(() => ({}));
  const task = String(body.task || "rph");
  const data = body.data || {};
  const taskNames: Record<string, string> = {
    rph: "Bantu lengkapkan rancangan pengajaran harian sekolah rendah",
    cocurricular: "Bina rancangan aktiviti kokurikulum sekolah rendah",
    daily: "Bantu susun refleksi harian guru berdasarkan nota sebenar",
    journal: "Bantu susun jurnal mingguan praktikum berdasarkan nota sebenar",
    followup: "Cadangkan tindakan susulan pedagogi berdasarkan maklumat murid yang diberi"
  };
  if (!taskNames[task]) return Response.json({ error: "Jenis bantuan AI tidak disokong." }, { status: 400 });

  const system = `Anda ialah pembantu perancangan guru sekolah rendah Malaysia. Jawab dalam Bahasa Melayu yang profesional, jelas dan praktikal. Jangan mereka-reka kod Standard Kandungan atau Standard Pembelajaran DSKP. Jika SK/SP tidak diberikan, nyatakan bahawa guru perlu merujuk DSKP rasmi. Jangan cipta fakta tentang murid, pencapaian atau aktiviti yang tidak dibekalkan. Untuk PBD, jangan tentukan TP secara automatik; bantu guru menyusun evidens dan pertimbangan, keputusan TP kekal pada guru. Berikan hasil berstruktur dengan tajuk dan senarai yang mudah disalin.`;
  const userPrompt = `${taskNames[task]}. Konteks yang diberi oleh guru:\n${JSON.stringify(data, null, 2)}\nSediakan cadangan yang boleh disemak dan diedit oleh guru.`;
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { "Authorization": `Bearer ${env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || "gpt-4.1-mini",
      input: [
        { role: "system", content: [{ type: "input_text", text: system }] },
        { role: "user", content: [{ type: "input_text", text: userPrompt }] }
      ],
      max_output_tokens: 2200
    })
  });
  const result: any = await response.json().catch(() => ({}));
  if (!response.ok) return Response.json({ error: result.error?.message || "Permintaan AI gagal." }, { status: response.status });
  const text = (result.output || []).flatMap((item: any) => item.content || [])
    .filter((part: any) => part.type === "output_text").map((part: any) => part.text).join("\n");
  return Response.json({ text });
}