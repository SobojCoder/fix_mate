<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

# fix-mate

Single-package Next.js 16 App Router app (npm, no workspaces). Landing pages + Better Auth + profile for a technician-services marketplace. The `README.md` is untouched create-next-app boilerplate and is stale (real routes live under `src/app/`).

## Commands

- `npm run dev` — Turbopack dev server; also re-writes the `nextjs-agent-*` blocks above. Commit `AGENTS.md` with your work.
- `npm run lint` — ESLint flat config (`eslint.config.mjs`). Currently passes with 0 errors / a few unused-import warnings; don't introduce new warnings.
- `npx tsc --noEmit` — typecheck. There is **no** `typecheck` script. Verify with `npm run lint` + `npx tsc --noEmit` before finishing; `npx eslint <file>` for a focused file.
- `npm run build` / `npm start` — production build/serve.
- No test suite, no CI workflows, no Prettier/formatter. Use npm only (`package-lock.json` v3) — don't switch package managers.

## Structure

- All code in `src/`; alias `@/*` → `./src/*` (tsconfig).
- `src/app/` — routes: `/`, `about`, `profile` (client component), `(auth)/sign-in`, `(auth)/sign-up` (route group, no navbar there), `api/auth/[...all]` (Better Auth handler).
- `src/lib/auth/auth.ts` — Better Auth server config: MongoDB adapter (db `FixMate`), `admin()` plugin, email+password only, custom user fields `accountType` (`"Customer" | "Technician"`), `phone`, `area`, `bio`. `auth-client.ts` mirrors them via `inferAdditionalFields<typeof auth>()`.
- `src/components/` — `ui/` = shadcn components, `homePage/` = landing sections. Navbar/Footer are imported per page, **not** rendered in the root layout (root layout only mounts the `react-hot-toast` `<Toaster>`).
- `src/app/layout.tsx` uses the generated global `LayoutProps<"/">` type — Next 16 route types, no import needed; they regenerate on `next dev`.

## Quirks

- Tailwind v4 is CSS-first: no `tailwind.config` file. Theme tokens live in `src/app/globals.css` (`@theme inline`, oklch colors); the `@tailwindcss/turbopack` loader is wired in `next.config.ts`.
- shadcn style is `base-nova` (`components.json`); `cn` is a real npm package — `src/lib/utils.ts` only re-exports it (`export { cn } from "cn"`).
- Images are imported as `@/../public/images/...` (alias escaping to repo root) across existing components; follow that pattern instead of inventing `/images/...` string paths.
- Sign-in/sign-up Google & GitHub buttons are decorative — no OAuth providers are configured in Better Auth.
- Client session state via `authClient.useSession()`; pages guard with `isPending` and redirect to `/sign-in`.
- `next.config.ts` enables `cacheComponents`, `partialPrefetching`, `reactCompiler` (babel-plugin-react-compiler), and `experimental.agentFeedback` — leave these on.

## Environment

- `.env` is gitignored (`.env*`); a fresh clone has no env file. Auth requires `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_DB_URL` (MongoDB Atlas URI, read in `src/lib/auth/auth.ts`). Also present locally but not yet referenced in code: `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_IMAGEBB_API_KEY`. Never commit or echo `.env` values.
