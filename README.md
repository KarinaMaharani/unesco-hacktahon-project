# To Publish or Not to Publish

A roguelike media & information literacy game, built for the UNESCO Youth Hackathon (MIL theme). You run a
workplace's info channel: five rounds, three flags each, and two relationships — your Manager and the Team
Chat — that only forgive one kind of mistake each.

Built with **Next.js (App Router)** and **Supabase** (anonymous auth + optional accounts + a leaderboard).
The visual design ports the "Industry" design system and screens from the Claude Design handoff 1:1.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

Go to [supabase.com](https://supabase.com), create a new project, then:

1. **Run the schema.** Open the SQL Editor in your project dashboard → New query → paste the contents of
   [`supabase/schema.sql`](supabase/schema.sql) → Run. This creates the `profiles`, `game_progress`, `runs`, and
   `cards` tables, their row-level-security policies, the `leaderboard` view, and a public `card-images` Storage
   bucket.
2. **Seed the content bank.** New query again → paste [`supabase/seed_cards.sql`](supabase/seed_cards.sql) → Run.
   This loads the 12 starting rounds into `cards`. (The app still works without this step — it falls back to a
   built-in copy of the same content — but seeding is what lets you edit/add rounds without a deploy.)
3. **Enable anonymous sign-ins.** Authentication → Providers → Anonymous → enable it. This is what lets
   "Start your run" work with no login screen in the way.
4. **Set the Site URL and a redirect URL.** Authentication → URL Configuration:
   - Site URL: `http://localhost:3000` for local dev (or your deployed URL).
   - Redirect URLs: add `http://localhost:3000/auth/callback` (and the equivalent for your deployed URL).
5. **(Recommended for a fast demo) Turn off email confirmation.** Authentication → Providers → Email → disable
   "Confirm email". This makes "Create an account" / "Save your progress" work instantly. Leave it on if you
   want real email verification.
6. **Copy your API keys.** Project Settings → API Keys → copy the Project URL and the `publishable` key
   (`sb_publishable_...`). Older projects may show this as the legacy `anon` key instead — either works, it's
   the client-safe public key either way.

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from step 2.6.

### 4. Run it

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How persistence works

- **"Start your run"** on the homepage signs the browser in anonymously (no form) and drops the player straight
  into the game. Their Field Guide and best-runs count are synced to Supabase under that anonymous user id from
  the first round on — so progress isn't lost even mid-run, just not yet tied to a name.
- **After a run ends**, an anonymous player can hit "Save your progress — create an account." That attaches an
  email + password to the *same* Supabase user id (via `auth.updateUser`), so everything they've already earned
  carries over — it doesn't start them over on a new account.
- **"or continue your old runs"** on the homepage (or `/login`) is for players who already made an account —
  they log in with email + password and pick up their saved Field Guide.
- **The leaderboard** (`/leaderboard`) only lists players who created an account (a `profiles` row), ranked by
  full runs survived, then Field Guide completion. Anonymous play doesn't appear there until saved.

## Adding more content

Rounds ("cards") live in the database, not in code, so the content bank can grow over time without a deploy.
Each run randomly draws 5 cards from every row in `cards` where `is_active = true`.

### Option A — the admin pages (includes image upload)

1. Sign up for a real account in the app (so a row exists in `public.profiles`).
2. In the Supabase SQL Editor, make that account an admin:
   ```sql
   update public.profiles set is_admin = true
   where id = (select id from auth.users where email = 'you@example.com');
   ```
3. Log in as that account and go to `/admin/cards` (also linked as "Manage content" on the homepage once
   you're signed in as an admin). From there you can list, create, and edit cards, and upload a photo straight
   from your device — it's pushed to the `card-images` Storage bucket and linked to that card automatically.

Only admins can write to `cards` or upload to `card-images` — this is enforced by RLS policies keyed off
`profiles.is_admin`, not just hidden in the UI, so the anon key can't be used to write content even if someone
finds the routes.

### Option B — straight into Supabase

Open the Supabase SQL Editor (or the Table Editor UI) and insert a row into `public.cards`.
[`supabase/seed_cards.sql`](supabase/seed_cards.sql) has 12 fully-worked examples to copy the shape from — each
row defines:

- the headline (`headline_pre` / `headline_flagged` / `headline_post`) and whether the flagged phrase is a real
  tell (`headline_flagged_real`) or a red herring, plus its `headline_tell_type`
- an optional secondary zone (`zone2_kind`: `link`, `timestamp`, `badge`, or `none`)
- an image (`image_label` always shows as a caption; `image_url` is optional — leave it `null` to keep the
  original placeholder-icon look, or set it to a public URL, e.g. one uploaded to the `card-images` Storage
  bucket the schema creates, to show a real photo)
- a decoy zone that looks suspicious but is deliberately harmless in that card
- `should_reject`, the `boss_hint` line, and the Field Guide copy (`runs_on` / `track` / `tell`)

Either way, set `is_active = false` on a row to retire it without deleting run history that references it.

## Project structure

- `lib/game/data.ts` — scoring constants, chat pools, tutorial copy, and `FALLBACK_ARCHETYPES` (a built-in copy
  of the starter content, used only if the `cards` table is empty/unreachable).
- `lib/game/loadCards.ts` — loads the active content bank from Supabase and maps it into the shape the engine
  expects; this is what makes the round list swappable without a code change.
- `lib/game/engine.ts` — `useGameEngine`, a hook that reproduces the original prototype's state machine
  (flags, decisions, meters, endings) exactly, parameterized over whatever card list it's given.
- `components/game/` — the six screens (Tutorial, Inspect, Aftermath, Home, Guide, End) plus the root `Game`
  component that wires the engine to Supabase persistence.
- `components/admin/CardForm.tsx` — the create/edit form for a card, including the image-upload flow.
- `lib/supabase/requireAdmin.ts` — server-side guard that redirects non-admins away from `/admin/*`.
- `app/` — routes: `/` (landing), `/play` (the game), `/login`, `/account/save`, `/leaderboard`,
  `/admin/cards` (+ `/new`, `/[id]`) for content management, `/auth/callback` (email confirmation redirect
  target).
- `supabase/schema.sql` — the database schema to run in your Supabase project.
- `supabase/seed_cards.sql` — the starting content bank, as insertable rows.

## Notes on scope

Scoring, meter deltas, and round content follow the design handoff (`.dc.html`) rather than the PRD where the
two differ, per project direction. The PRD's five authored rounds/archetypes and its "no clean villains" content
guidelines are otherwise reflected as designed. Internally, the manager-relationship meter is named `boss`
(`boss_approval`, etc.) rather than `dean`, since the setting is a workplace, not an academic one — the design
keeps this generic enough that a future non-workplace setting wouldn't need another rename.
