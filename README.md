# RPH Smart — Cloudflare Pages + D1 + R2

A multi-user practicum workspace for primary-school teachers. This repository is a deployable React + Vite application with Cloudflare Pages Functions, D1 database, R2 file storage and an AI endpoint powered by the OpenAI Responses API.

## Features included

- Multi-user registration and login (each user can only access their own records and uploaded files).
- RPH generator for Bahasa Melayu and Pendidikan Seni Visual, Tahun 1–6.
- AI-assisted RPH planning, co-curricular plans, follow-up actions, daily reflections and weekly journals.
- Co-curricular RPH, PBD records (TP1–TP6 entered by the teacher), follow-up notes, daily reflections and weekly journals.
- Practicum calendar and RPH records.
- RPT, DSKP and RPH-template document uploads to Cloudflare R2.
- Word-compatible `.doc` export for RPH and browser print-to-PDF.
- PBD CSV export.
- Cloudflare D1 storage for records and users; R2 for documents.

## Architecture

- **Frontend:** React + TypeScript + Vite
- **Hosting/API:** Cloudflare Pages + Pages Functions
- **Database:** Cloudflare D1
- **Document storage:** Cloudflare R2
- **AI:** OpenAI Responses API called server-side from Pages Functions

The OpenAI key is never placed in browser code. Set it as a Cloudflare Pages secret.

## 1. Requirements

Install:
- Node.js 20 or newer
- npm
- A Cloudflare account
- Wrangler CLI (installed locally through this project's dev dependencies)

## 2. Install dependencies

```bash
npm install
npx wrangler login
```

## 3. Create the Cloudflare resources

Create a Pages project:

```bash
npx wrangler pages project create rph-smart-praktikum
```

Create a D1 database:

```bash
npx wrangler d1 create rph-smart-db
```

The D1 command prints a `database_id`. Copy it into `wrangler.toml`, replacing:

```toml
database_id = "REPLACE_WITH_D1_DATABASE_ID"
```

Create the R2 bucket:

```bash
npx wrangler r2 bucket create rph-smart-files
```

## 4. Apply the database migration

From the project root:

```bash
npx wrangler d1 migrations apply rph-smart-db --remote
```

The migration creates user, session, record and uploaded-file tables.

## 5. Configure the AI key

Set the OpenAI API key as a Cloudflare Pages secret:

```bash
npx wrangler pages secret put OPENAI_API_KEY --project-name rph-smart-praktikum
```

Paste the API key when prompted. Do not put the key in `src/`, `index.html`, Git, or a public `.env` file.

Optional model variable can be set in Cloudflare Dashboard:
- Workers & Pages → `rph-smart-praktikum` → Settings → Variables and Secrets
- Add variable `OPENAI_MODEL` with a model available to your OpenAI API account, for example `gpt-4.1-mini`.

The AI endpoint uses `OPENAI_MODEL` if set; otherwise it defaults to `gpt-4.1-mini`.

## 6. Deploy to Cloudflare Pages

```bash
npm run build
npx wrangler pages deploy dist --project-name rph-smart-praktikum
```

Your app will be available at the `*.pages.dev` URL shown by Wrangler. Add a custom domain from the Cloudflare Pages dashboard if desired.

The `wrangler.toml` file binds:
- D1 binding name `DB`
- R2 binding name `FILES`

Do not rename these bindings unless you also update the Functions code.

## 7. Local development with Cloudflare bindings

For local Pages Functions development, build first and run Pages dev:

```bash
npm run build
npx wrangler pages dev dist
```

For local AI testing, create `.dev.vars` in the project root (do not commit it):

```dotenv
OPENAI_API_KEY="your-openai-api-key"
OPENAI_MODEL="gpt-4.1-mini"
```

Use remote D1/R2 bindings only if you intentionally want local development to access the production resources. Prefer creating separate development D1/R2 resources for testing.

## Account and privacy model

- Users self-register with name, email and a password of at least 10 characters.
- Passwords are hashed with PBKDF2-SHA-256 before storage.
- Session tokens are random, stored hashed in D1 and sent in an HttpOnly, Secure, SameSite=Lax cookie.
- Every record and uploaded document is scoped to the logged-in user ID.
- Uploaded documents are limited to 15 MB each and stored privately in R2.
- There is no administrator dashboard, email verification, password reset or invitation-only registration in this initial version. Anyone who can reach the site can register an account.
- Add Cloudflare Turnstile/rate limiting and an email verification/password recovery flow before using this for a large public audience.

## Important notes about AI and teaching documents

- AI suggestions are drafts. Teachers must review all output before classroom use.
- AI must not invent DSKP Standard Kandungan (SK) or Standard Pembelajaran (SP). Enter and verify these against the official DSKP.
- The current upload module stores RPT, DSKP and template files in R2. It does **not** parse uploaded files or automatically inject their content into AI prompts yet.
- PBD TP is entered by the teacher. AI does not decide a pupil's TP.
- The RPH Word export is a Word-compatible document. For PDF, use the browser print dialog and select “Save as PDF”.

## API routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET|POST|DELETE /api/records`
- `GET|POST|DELETE /api/files`
- `GET /api/files/:id` (authenticated download)
- `POST /api/ai`
- `GET /api/health`

## Project structure

```text
rph-smart-cloudflare/
├── functions/
│   ├── _middleware.ts
│   └── api/
│       ├── ai.ts
│       ├── auth/
│       ├── files.ts
│       ├── files/[id].ts
│       └── records.ts
├── migrations/0001_init.sql
├── src/
│   ├── lib/server.ts
│   ├── main.tsx
│   └── style.css
├── index.html
├── package.json
├── vite.config.ts
└── wrangler.toml
```
