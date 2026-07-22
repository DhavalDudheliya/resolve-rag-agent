# CLAUDE.md

Engineering rules for **Resolve** — a standalone, multi-tenant RAG-as-a-Service
(REST API + Playground demo). Read this before writing code. See
`RAG_Agent_Project_Plan.md` for the product plan and locked decisions.

These rules are mandatory unless a task explicitly overrides them. When a rule
here conflicts with a habit or a copied snippet, this file wins.

---

## 1. Stack (locked — do not swap without being asked)

- **Language:** TypeScript, ESM everywhere (`"type": "module"`).
- **Monorepo:** pnpm workspaces + Turborepo. Package manager is **pnpm** only.
- **API:** NestJS. **UI:** Next.js + Tailwind v4 + shadcn (**Base UI**, not Radix).
- **LLM:** Google Gemini (free tier) via the **Vercel AI SDK** (`ai` + `@ai-sdk/google`).
- **Embeddings:** Transformers.js `all-MiniLM-L6-v2`, local, **384 dims** (locked).
- **DB:** Postgres + pgvector (Drizzle ORM, `postgres.js` driver).
- **Jobs:** BullMQ + Redis; the ingestion worker runs **in-process** in the API app.
- Everything stays **free** end to end — no paid provider, even for the demo.

Provider access goes **through the Vercel AI SDK**, never a vendor SDK directly,
so the model stays swappable.

---

## 2. Repo structure & boundaries

```
apps/
  api/         NestJS service: REST endpoints, auth guard, in-process worker
  playground/  Next.js demo UI (upload + chat), consumes @resolve/client
packages/
  core/        engine: chunk, embed, retrieve, tools, agent loop (framework-agnostic)
  db/          @workspace/db — Drizzle schema + client (tenants, documents, chunks)
  client/      @resolve/client — typed SDK that external consumers import
  ui/          @workspace/ui — shadcn Base UI components
  eslint-config, typescript-config
```

**Dependency direction (never violate):**

- `core` depends on `db`. `core` is **framework-agnostic** — no NestJS, no
  Next.js, no HTTP, no `process.env` reads buried inside it. Pass config in.
- `api` depends on `core` and `db`. HTTP/DI/queue wiring lives here only.
- `client` depends on **nothing internal** — it talks to the API over HTTP and
  is what consumers install. Keep it tiny and dependency-light.
- `playground` depends on `client` and `ui`.
- `ui` is presentational only — no business logic, no data fetching.
- No circular deps. If two packages need the same thing, it belongs lower (in
  `core` or `db`), not copied.

Business/domain logic lives in `core`. Controllers and route handlers stay thin:
validate → call core → shape response.

---

## 3. TypeScript & code style

- **Strict mode is on** (`strict`, `noUncheckedIndexedAccess`). Do not weaken
  `tsconfig`. Fix the types, don't loosen the compiler.
- **No `any`.** Use `unknown` + narrowing, generics, or a real type. No
  `@ts-ignore`/`@ts-expect-error` without a `// reason:` comment.
- **NodeNext module resolution:** relative imports need explicit `.js`
  extensions (`import { x } from "./schema.js"`). This is required, not optional.
- **Validate every external boundary with Zod** — HTTP bodies, env vars, LLM
  tool arguments, queue payloads. Parse at the edge; trust typed data inward.
- Prefer named exports. One cohesive module per file; keep files focused.
- Naming: `camelCase` values/functions, `PascalCase` types/classes, `SCREAMING_SNAKE`
  const config. Files `kebab-case.ts`.
- **Errors:** throw `Error` (or a typed subclass) with a useful message; never
  swallow (`catch {}`) silently. No `console.log` in committed code — use the
  app logger (Nest `Logger`) or return the error upward.
- Async: always `await` or explicitly handle promises; no floating promises.
- Comments explain **why**, not what. Match the density of surrounding code.

---

## 4. Security & multi-tenant isolation (highest priority)

Tenant isolation is the core guarantee of this product. A leak here is a critical
bug, not a nit.

- **Every** query that touches `documents` or `chunks` MUST be scoped by
  `tenantId`. No exceptions, including admin/debug paths and background jobs.
- `tenantId` comes from the **authenticated API key**, never from the request
  body/query params. Resolve it in the auth guard and pass it down; do not let a
  caller assert their own tenant.
- API keys are stored **hashed** (`tenants.apiKeyHash`). Never log, return, or
  persist a raw key; the plaintext key is shown once at creation only.
- Validate and size-limit all inputs (document size, `topK`, query length).
- Secrets come from env (`.env`, gitignored). Never hardcode keys or commit
  `.env`. Keep `.env.example` current when adding a new variable.
- Don't leak internals in API error responses (stack traces, SQL, provider errors).

When adding any data-access function in `core`/`db`, `tenantId` should be a
required parameter — make isolation impossible to forget in the type signature.

---

## 5. Testing & verification (pragmatic)

- **Runner:** Vitest. Tests colocated as `*.test.ts` next to the source.
- **Write tests for** engine logic in `core` (chunking, embedding shape,
  retrieval/ranking, tool behavior, low-confidence refusal) and for tenant
  isolation. These are the parts that break silently.
- **Skip tests for** trivial glue, DTOs, and generated code. Don't test the
  framework.
- Tests must be deterministic: no live network/LLM calls in unit tests — mock
  the provider or use fixtures. Retrieval/answer quality is measured separately
  by the eval harness (Day 10), not unit tests.
- **Before committing any non-trivial change**, run and pass:
  ```
  pnpm typecheck && pnpm lint && pnpm build
  ```
  Run relevant tests too. Do not commit red. If you must commit WIP, say so.
- Verify behavior end to end when you change a runtime path — don't rely on
  typecheck alone.

---

## 6. Dependencies

- Add deps with `pnpm add` (or `pnpm --filter <pkg> add`), pinned to the
  resolved version the scaffold style uses. Prefer latest **compatible**.
- **Do NOT bump TypeScript past 5.x or ESLint past 9.x.** TS 7 / ESLint 10 break
  `typescript-eslint` and the eslint plugins today. Currently pinned:
  TypeScript `5.9.3`, ESLint `9.39.5`, `@eslint/js` `9.39.5`.
- Internal packages are referenced via `workspace:*`.
- Don't add a dependency for something small and easily written. Prefer reuse of
  what's already in the tree.

---

## 7. Database & migrations

- Schema lives in `packages/db/src/schema.ts`. Change the schema there, then
  `pnpm --filter @workspace/db db:generate` and commit the generated SQL under
  `packages/db/drizzle/`. Never hand-edit applied migrations.
- The `chunks.embedding` column is `vector(384)` — locked to the embedding model.
  Changing dims means re-embedding everything; treat it as a migration event.
- Keep the `CREATE EXTENSION IF NOT EXISTS vector` step at the top of the initial
  migration (drizzle-kit doesn't emit it).
- Similarity search uses the HNSW index with cosine distance (`<=>`).

---

## 8. Git & workflow

- Conventional, imperative commit subjects (e.g. "Add retrieval endpoint").
  Explain the *why* in the body when non-obvious.
- Commit logically scoped units; don't mix unrelated changes.
- Work on feature branches; don't commit straight to `main` unless asked.
- Never commit secrets, `.env`, `node_modules`, or build output.
- Only push/PR when asked.
