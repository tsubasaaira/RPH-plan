# RPH Smart Cloudflare V1

V1 ini memfokuskan Kalendar Praktikum dengan aliran input ringkas: pilih tarikh > kategori > catatan. Rekod lewat (contohnya masukkan 17hb selepas merekod 26hb) akan disusun mengikut tarikh aktiviti menaik, bukan masa dimasukkan.

## Fungsi siap
- React + TypeScript frontend.
- Kalendar bulanan, pilih tarikh, tambah/edit/padam rekod.
- Kategori: Aktiviti sekolah, Pengajaran, Kokurikulum, Mesyuarat, Pencerapan, Cuti, Lain-lain.
- Masa pilihan, carian, penapis kategori dan eksport CSV.
- Auto-save ke localStorage browser.
- Cloudflare Pages Functions: `/api/health` dan `/api/ai` (Gemini proxy asas).

Menu lain disediakan sebagai ruang untuk fasa seterusnya; ia belum mempunyai fungsi penuh dalam V1 ini.

## Local run
1. Install Node.js LTS.
2. `npm install`
3. `npm run dev`

## Cloudflare Pages deploy
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`
- Connect GitHub repository to Cloudflare Pages.

Set Cloudflare Pages > Settings > Variables and Secrets:
- `GEMINI_API_KEY` as Secret
- `GEMINI_MODEL` as variable (contoh model yang tersedia pada API key anda)

## Storage
Tiada D1 atau R2 digunakan. Data kalendar disimpan dalam browser melalui localStorage; ia tidak sync ke peranti lain. Export CSV untuk backup. Multi-device/multi-user sync memerlukan storan awan tambahan pada fasa seterusnya.
