# Developer & AI Agent Guidelines - Arshak Poosh (ارشک پوش)

Follow these mandatory rules whenever adding or editing pages, components, SEO metadata, structured data, or AI/MCP endpoints in this repository:

## 1. Single Source of Truth for Hardcoded Brand Copy (`lib/brand.ts`)
- **NEVER hardcode** the brand name, tagline, store description, contact info (phone, Basalam link, city/region), page descriptions, FAQs, or wholesale/retail copy directly inside pages, components, or API routes.
- **ALWAYS import from `lib/brand.ts`** (`import { brand } from "@/lib/brand";`).
- If a new hardcoded brand/store text is needed, **add it to `lib/brand.ts` first** and reference it from there so updates automatically propagate across the UI, `app/layout.tsx`, `lib/seo.ts`, `app/llms.txt/route.ts`, `app/api/markdown/route.ts`, `app/mcp/route.ts`, and `app/.well-known/mcp/server-card.json/route.ts`.

## 2. Brand Spelling & Typography Style
- **Brand name in Persian:** Always write **`ارشک پوش`** with a normal space (never `ارشک‌پوش` with a zero-width non-joiner / نیم‌فاصله). The ZWNJ variant is only allowed inside `brand.alternateNames` in `lib/brand.ts` for search engine matching.
- **Dashes in prose:** Always use a regular hyphen **`-`** instead of an em-dash **`—`** in human-facing text, titles, and descriptions.

## 3. Public Data & Privacy Rules
- **NEVER expose internal warehouse inventory or view analytics** (`stock`, `sizeStock`, `basalamStock`, `basalamSizeStock`, `views`, `sizeViews`) on any public page, JSON-LD schema, `/llms.txt`, `/api/markdown`, or `/mcp` response.
- All public product pages and sizes must always remain visible regardless of warehouse counts (orders are placed via phone/SMS or Basalam).
- Warehouse stock and view statistics are strictly restricted to authenticated `/admin` routes.

## 4. Verification & Workflow
- Run `pnpm typecheck` before committing.
- Local dev runs on port `4710` (`pnpm dev` / `pnpm reset`). Do not stop a running local dev server for routine pushes.
- Production deploys on **Cloudflare Workers + OpenNext** (`@neondatabase/serverless` driver in `lib/db/index.ts`).
