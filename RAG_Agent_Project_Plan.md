# Resolve - RAG-as-a-Service (Standalone Build Plan)

STATUS: LOCKED (2026-07-09). This is the final direction.

A standalone RAG + AI Agent service with its own REST API and demo UI, designed to be
consumed by any application. SupportHub integrates it as a third-party service (like Stripe
or Twilio), but the service does not depend on SupportHub at all.

Locked decisions:
- TypeScript stack, Turborepo monorepo.
- Standalone service (own API + Playground demo); does NOT depend on SupportHub.
- SupportHub integration is Phase 3, optional stretch only.
- ~2 weeks for the core; buildable entirely for free (local/free-tier providers).
- Everything stays free, including the final demo. No paid provider swap.
- API framework: NestJS (not Next.js route handlers).
- Generation LLM: Google Gemini free tier (via Vercel AI SDK).
- Embeddings: Transformers.js all-MiniLM-L6-v2, local, 384 dims. pgvector column = vector(384).
- BullMQ ingestion worker runs in-process inside the NestJS API app (not a separate process).
- On completion: archive Lingo, replace it with Resolve, update skills line.

---

## 1. What it is

A hosted-style service where a client app can:
1. Push documents (help docs, PDFs, notes, past tickets) into a tenant knowledge base.
2. Ask questions and get grounded answers with citations (RAG).
3. Send a task and get an agentic, tool-using response (Agent).

Two surfaces:
- REST API (the product) with API-key auth and per-key tenant isolation.
- Playground UI (the demo) to upload docs and chat, proving it works standalone.

Then SupportHub becomes one consumer: on a new ticket it calls the service and shows a
suggested grounded reply.

One-line pitch: "A multi-tenant RAG-as-a-service with a REST API and TypeScript SDK,
integrated into a separate CRM to auto-draft grounded support replies."

---

## 2. Tech stack (all TypeScript, free to develop)

| Layer             | Locked choice (free)                       | Notes |
|-------------------|--------------------------------------------|----------------------------------|
| Service API       | NestJS                                      | REST endpoints, auth guard, in-process worker |
| Agent + streaming | Vercel AI SDK (`ai` package)               | provider abstraction |
| LLM (generation)  | Google Gemini free tier                    | `@ai-sdk/google`; needs API key + internet, rate-limited |
| Embeddings        | Transformers.js (all-MiniLM-L6-v2, local)  | 384 dims, no key, runs in Node |
| Vector store      | Postgres + pgvector (local, Docker)        | column = `vector(384)` |
| Background jobs   | BullMQ + Redis (local, Docker)             | worker in-process in API app |
| ORM               | Drizzle                                     | schema + migrations |
| Client SDK        | Plain TS package (@resolve/client)         | imported by consumers |
| Playground UI     | Next.js + Tailwind + Shadcn                | upload + streaming chat |
| Hosting           | localhost (optional free-tier deploy)      | Render/Vercel + Supabase + Upstash |

Provider is abstracted via the Vercel AI SDK, but the project stays free end to end — no
paid swap, even for the final demo. Gemini free tier is rate-limited (requests/min + /day),
so the eval harness adds a small delay/retry between calls.

Embedding dimensions are LOCKED at 384 (all-MiniLM-L6-v2). The pgvector column is
`vector(384)`; changing the embedding model later means re-embedding everything.

Citation contract (shared across core engine, API responses, and the SDK):
```ts
Citation = { documentId, documentName, chunkIndex, snippet, score }
```

---

## 3. Architecture

```
resolve-rag (standalone service)                         SupportHub (existing consumer)
  API key auth + tenant isolation                          on new ticket:
    POST /v1/documents  -> enqueue ingest job                resolve.agent({ query, tenant })
    GET  /v1/documents                                        -> suggested reply + citations
    POST /v1/query      -> RAG answer + citations           render suggestion in ticket UI
    POST /v1/agent      -> agent loop (tools + maxSteps)
  BullMQ worker: load -> chunk -> embed -> pgvector
  Playground UI: upload + chat (the demo)
  @resolve/client: tiny typed SDK  <---------------------- imported by SupportHub
```

REST endpoints (v1):
- `POST /v1/documents`  body: { name, content | fileUrl } -> enqueues ingestion, returns docId
- `GET  /v1/documents`  -> list tenant docs + ingestion status
- `POST /v1/query`      body: { question, topK? } -> { answer, citations[] }  (pure RAG)
- `POST /v1/agent`      body: { input } -> { answer, toolCalls[], citations[] } (agentic)
- Auth: `Authorization: Bearer <apiKey>`; each key maps to a tenant; all queries scoped by
  tenantId so tenants never see each other's chunks.

Suggested repo layout (monorepo, Turborepo - you already use it):

```
resolve/
  apps/
    api/            # NestJS service (endpoints, auth guard, worker)
    playground/     # Next.js demo UI (upload + chat)
  packages/
    client/         # @resolve/client typed SDK
    core/           # chunk, embed, retrieve, tools, agent loop (shared engine)
  docker-compose.yml
  README.md
```

Data model:
```
tenants:   id, name, apiKeyHash
documents: id, tenantId, name, status, createdAt
chunks:    id, tenantId, documentId, content, embedding (vector), chunkIndex
```

---

## 4. Build plan

### Week 1 - Core engine + RAG API
- Day 1: Monorepo setup (Turborepo). docker-compose: postgres+pgvector, redis. Drizzle
  schema + migration, enable pgvector. packages/core skeleton.
- Day 2: Embeddings (Transformers.js) + chunker in packages/core. Test: embed(text) returns
  a vector of expected length.
- Day 3: Ingestion. NestJS `POST /v1/documents` -> BullMQ job -> load -> chunk -> embed ->
  store (scoped by tenantId). Support .txt/.md first, add PDF (pdf-parse) next.
- Day 4: Retrieval + RAG endpoint. core `retrieve(tenantId, query, k)` using pgvector `<=>`.
  `POST /v1/query` returns a grounded answer with citations. Milestone: RAG works via API.
- Day 5: API-key auth + tenant isolation (NestJS guard: hash key -> tenantId, scope every
  query). Milestone: two tenants cannot see each other's data.

### Week 2 - Agent + SDK + Playground
- Day 6: packages/core tools: searchKnowledgeBase (RAG), summarizeDocument, compareDocuments,
  flagUnknown. Zod schemas via AI SDK `tool()`.
- Day 7: `POST /v1/agent` = agent loop `streamText({ tools, maxSteps: 5 })`. Returns answer +
  toolCalls + citations. Guardrail: refuse / flagUnknown when retrieval confidence is low.
- Day 8: @resolve/client SDK. Typed methods: addDocument, query, agent. Handles base URL +
  API key. This is what consumers import.
- Day 9: Playground UI (Next.js). Upload page + streaming chat page, using the SDK. This is
  the standalone demo. Milestone: full product usable without SupportHub.
- Day 10: Evaluation harness. 20-30 Q/A pairs; measure retrieval hit rate + answer grounding.
  The differentiator vs tutorial projects.
- Day 11: README with architecture diagram, API reference, screenshots, "how RAG + agents
  work here". Record 60-second demo. Optional free-tier deploy (Render/Vercel + Supabase +
  Upstash). LLM stays on Gemini free tier for the demo.
- Day 12: Buffer / polish.

### Phase 3 (optional stretch, 1-2 days) - SupportHub integration
- Add @resolve/client to SupportHub.
- Seed a tenant KB from SupportHub help docs + resolved tickets (call POST /v1/documents).
- On a new ticket, call resolve.agent({ input: ticketBody }); render the suggested grounded
  reply + citations in the ticket UI, with an "insert reply" and "escalate" action.
- This proves the service is genuinely reusable as a third party.

---

## 5. Learning resources (high-signal, do not sprawl)
- Vercel AI SDK docs: RAG guide + Agents / tool-calling guide (primary text).
- pgvector README: HNSW indexing + distance operators (`<=>` cosine).
- Anthropic "Building effective agents": agent vs plain chain.
- Transformers.js docs: local embeddings in Node.
- One conceptual explainer on embeddings + chunking.

---

## 6. Resume output

New standalone project entry (replaces Lingo):

**Resolve - RAG-as-a-Service**
NestJS, Vercel AI SDK, pgvector, Embeddings, BullMQ, Turborepo, TypeScript

- Built a multi-tenant RAG service exposing a versioned REST API (ingest, query, agent) with
  API-key auth and per-tenant data isolation; ingestion runs chunking, embeddings, and
  pgvector storage via BullMQ background jobs.
- Engineered an AI agent (Vercel AI SDK, tool-calling / ReAct loop) that searches the
  knowledge base, summarizes and compares documents, and refuses low-confidence answers to
  prevent hallucination; shipped a typed client SDK and integrated it into a separate CRM to
  auto-draft grounded support replies.
- Added an evaluation harness measuring retrieval hit rate and answer grounding across a
  labeled test set.

New skills additions: RAG, AI Agents, Vector Databases (pgvector), Embeddings,
Vercel AI SDK, Tool Calling / Function Calling, LLM Orchestration, API Design.

---

## 7. Definition of done
- Standalone service: upload docs and chat via the Playground, no SupportHub needed.
- REST API with API-key auth and tenant isolation.
- Agent calls multiple tools and refuses when it does not know.
- Typed client SDK published in the monorepo.
- Eval harness runs and reports numbers.
- README + demo recorded.
- Optional: SupportHub calls the service and shows suggested replies.
- Resume updated: Lingo archived, Resolve added, skills line updated.
