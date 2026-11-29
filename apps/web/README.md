# Play app

Nuxt chat for testers. Email sign-in, one Supabase save list per account, a $5 cap, Uplands and the pirate book. The phone console is a separate app.

## Server environment

Copy `.env.example` to `.env` in this directory, or export the same names in the shell that runs Nuxt.

`SUPABASE_SECRET_KEY`, `XAI_API_KEY`, and `ANTHROPIC_API_KEY` stay on the server. The publishable key is the one the browser uses to sign in. The play menu offers Claude when `ANTHROPIC_API_KEY` is set and Grok when `XAI_API_KEY` is set.

```bash
pnpm --filter @book/web dev
```

## Supabase project

The project is named book: `https://ddosgjvegwvhxfkwzlfb.supabase.co`, with the email provider. The play tables are already there. They have row level security and no policies, so the browser cannot read them. The server uses the secret key.

Hosted projects ask a new account to confirm its email. Set the site URL to the Nuxt origin, and add `<origin>/auth/callback` to the redirect allow list, so the confirmation link returns to this app. For local play that origin is `http://localhost:3000`.

## Vercel

Use a new Vercel project. The phone console project, and the repo-root `vercel.json`, stay as they are.

- Root Directory: `apps/web`
- Include source files outside the Root Directory: on. The build installs the pnpm workspace and compiles the engine packages.
- Production branch: `main`. The app has been on `main` since 12 Oct 2026; `cursor/phase3-nuxt-4962` was the production branch before that and has had no commits since.

`apps/web/vercel.json` sets the Nuxt framework, installs pnpm 10.33.3 from the repo root, and builds `@book/web`. It skips a build when a commit changes nothing under this directory or `packages/` and neither pnpm file at the root. Story turns use the same 60 second function limit as the phone console.

Set these before the first build. Nuxt copies them into the server config at build time:

- `SUPABASE_URL` — `https://ddosgjvegwvhxfkwzlfb.supabase.co`
- `SUPABASE_PUBLISHABLE_KEY` — the publishable key
- `SUPABASE_SECRET_KEY` — the secret key
- `XAI_API_KEY` — enables Grok in the play menu
- `ANTHROPIC_API_KEY` — enables Claude in the play menu

When the deployment has a host, set the Supabase site URL to `https://<host>` and add `https://<host>/auth/callback` to the redirect allow list.

## What a tester sees

Saves, on the left, starts a book, opens a save, or removes one, and shows the signed-in account. Menu, on the right, picks the model and holds text size, theme, sign out, and Debug. Debug is the last turn's context size, repairs, outcome, and cost. Private notes are not on that panel. Edit last line replays the new wording from the state before that turn. The replaced line's cost stays on the account.
