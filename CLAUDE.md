# CLAUDE.md

## project

**shujia** — full-stack tracker for manga / manhwa / manhua (MAL/IMDB-style, but for comics). Solo-built by techmeng. Plans to expand to anime, TV, dramas later.

**⚠️ live users in production** — be cautious with backend changes. Migrations, auth flows, session handling, and rate-limit logic can break real accounts. Verify destructive/schema changes twice and prefer additive migrations.

## stack

- **frontend**: Next.js 15 (app router, turbopack), React 19 RSC, Tailwind v4, custom shadcn-inspired UI
- **backend**: Next.js route handlers + server actions, Prisma 6
- **db**: PostgreSQL on Neon (cutover from Prisma Postgres on 2026-05-03). `DATABASE_URL` is the pooled URL (Neon `-pooler`) used at runtime; `DIRECT_DATABASE_URL` is the direct URL used by Prisma migrations + introspection. Both must be set in every env.
- **auth**: cookie sessions (bcrypt), Google OAuth, email verification, TOTP 2FA, recovery codes
- **storage**: Vercel Blob (avatars) + local `public/uploads/avatars` fallback
- **email**: Resend (default) or SMTP fallback
- **data source**: MangaUpdates REST (primary, see `MangaUpdateOpenAPI.json` at repo root); Comick/Jikan/AniList/Consumet staged
- **reviews**: `Review` + `ReviewReaction` models; reactions (thumbs up/down, heart, funny, confusing, angry); review upsert syncs rating to `ReadingListEntry`

## layout

Root is the repo; the app lives under `web/`.

- `web/src/app/**` — app router pages + API routes (`(auth)`, `api`, `explore`, `manga`, `profile`, `reading-list`, `roadmap`, `settings`, `users`, `[username]`)
- `web/src/components/**` — UI
- `web/src/lib/{auth,email,mangaupdates,manga,security,theme,prisma.ts}` — helpers/clients
- `web/prisma/{schema.prisma,migrations/}` — schema + timestamped SQL migrations
- `web/src/middleware.ts` — edge middleware

## dev commands (run from `web/`)

Package manager: **pnpm** (pinned to `pnpm@10.24.0` via `packageManager` field — run `corepack enable` once, Corepack enforces the version).

```bash
pnpm dev                                # turbopack dev server
pnpm build                              # production build
pnpm lint                               # eslint
pnpm typecheck                          # tsc --noEmit
pnpm exec prisma studio                  # browse/edit db
pnpm exec prisma migrate dev --name <n>  # new migration
```

## conventions

- TypeScript + Zod everywhere; server actions and route handlers must stay type-safe
- Rate limiting is enforced on auth endpoints via Prisma-backed attempt logs — don't bypass it
- Avatar uploads: prefer Vercel Blob, fall back to local when `BLOB_READ_WRITE_TOKEN` missing
- Emails sent through Resend when `RESEND_API_KEY` is set, else SMTP
- Build command on Vercel: `pnpm exec prisma generate && pnpm exec prisma migrate deploy && pnpm exec next build`
- Install command on Vercel: `pnpm install --frozen-lockfile` — commit `pnpm-lock.yaml`, never `package-lock.json`

## workflow (issues, commits, PRs)

**Read `CONTRIBUTING.md` before the first commit of a session and follow it exactly.** It is the single source for issue, branch, commit and PR format. The formats are defaults, not a gate; proof is the hard requirement. On top of it, for agents:

1. **Issue, then branch.** Every piece of work has a GitHub issue (create one from the template shape if none exists) and lives on a branch `<issue-number>-<slug>` cut from fresh `origin/main`. Never commit to `main`.
2. **Checks before every commit**, from `web/`: `pnpm exec eslint src`, `pnpm typecheck`, and `pnpm exec next build` when anything beyond docs changed. If one fails, stop and fix. Scan `vercel.json` and `scripts/build.sh` if config changed.
3. **Commit as work lands**, atomically, staging only the relevant files (not `-A`). **No `Co-Authored-By`, no Claude attribution** in commits, PRs or issues. No emoji.
4. **Push and open the PR only when the user explicitly says so** ("push it", "ship it", etc.). Never force-push `main`.
5. **No em dashes** in anything written for the repo: commits, PRs, issues, docs, UI copy, comments. Use a comma, a period or parentheses.
6. **Prove every change.** Before calling anything done, show evidence that it works (run against a real database, a preview check, a screenshot) and that it is an improvement worth having (before and after numbers, a measured gain). If a change cannot be shown to be worth it, say so and drop it.
7. **Security fixes stay quiet until live.** Neutral issue and PR titles, no description of the hole in public before the fix is deployed.

## design

When making any UI change (components, pages, layouts, styling), **read `design.md` at the repo root first**. It captures the established visual language (editorial minimalism, sentence-case headings, hairline boxes, text-link tabs, accent-only-for-interactive) and the do/don't list. Deviations need a reason.

## external API specs

When touching MangaUpdates integration, **consult `MangaUpdateOpenAPI.json` at the repo root — do not guess endpoint shapes from memory**.

- The file is ~20k lines; don't `Read` it whole. Use `Grep` to find the exact `paths` entry or schema you need, then `Read` with `offset`/`limit`.
- Before calling any endpoint, verify: HTTP method, path, whether auth is required (look for a `security` key on the operation — `/releases/search` needs a JWT, `/series/*` is public), and the request/response schema under `components/schemas`.
- Respect the Acceptable Use Policy embedded in `info.description`: credit MangaUpdates once in the site footer only — no per-page or per-component credits. Space out requests and cache aggressively. Mirror the caching patterns in `src/lib/mangaupdates/service-cached.ts`.
- Field names and types must come from the spec, not guessed — e.g., `series_id` is `integer`, not UUID; `search` is POST-with-JSON, not GET-with-query.

## safety rules

- Never run destructive git ops (`reset --hard`, `push --force`, branch delete) without explicit ask
- Never edit or drop production data; test migrations locally first (`setup-local-db.sh` / `.ps1`)
- Don't commit `.env` or secrets
- Prisma migrations are append-only once merged — don't rewrite shipped migrations
- Treat auth/session/rate-limit code as high-risk; flag side effects before changing

## prod-touching ops (Neon, Vercel, deploys)

**Read `docs/internal/AUTOMATION_POLICY.md` first.** Three-tier classification (auto-OK / one-line confirm / explicit written approval) for any operation that touches Neon, Vercel env vars, or production deploys. Hard rule: connection strings never go into chat — always clipboard → fresh shell → env var. Every Tier 2/3 operation gets a one-line entry in the relevant runbook's execution log.

For multi-step migrations (canonical catalog, future provider integrations), use Neon's branching to rehearse on a copy of prod rather than the older `pg_dump → restore → scratch DB` flow. Branching is one click; PITR is the rollback.
