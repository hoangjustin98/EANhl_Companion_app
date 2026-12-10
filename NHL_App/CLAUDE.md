# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A phone app companion for EA NHL franchise mode (see README.md). A save is a **franchise**; each franchise has an **NHL team** and an **AHL team** (the `roster` column), and its own draft. "Team" in code means the NHL or AHL side, never the franchise. It has two features:
- **Lineups:** the user enters their roster by hand for an NHL team and an AHL team. The default is 13 F / 7 D / 2 G, and any section can hold more players. Players can be viewed by line (4 forward lines of LW-C-RW plus a 13th F; 3 D pairs of LD-RD plus a 7th D; goalies as Starter and Backup) or by role (3 PP units of 5, 3 PK units of 4, each with positions).
- **Draft pick math:** convert an overall pick number into its round and its pick within that round, and back. Every round has 32 picks, or 33 if the user created a custom team, so the math depends on that setting. E.g. #87 overall is round 3, pick 23 in a 32-team league, or round 3, pick 21 in a 33-team league.

Status: the start screen lists franchises; opening one shows Lineups and Drafts tabs. Lineups has NHL/AHL and Lines/Special teams switches over line, pair, extras, goalie and PP/PK unit cards. The Lines view has an Edit mode: tap a slot to swap/fill from the same position group, add, edit or release players, or send a player down/call them up (`transferPlayer`: they leave their PP/PK units and land in the other team's extras, or an open starter/backup spot for goalies). Placement rules live in `src/lib/lineupMoves.ts`; `applyPlacements` in `src/db/players.ts` writes swaps in two steps inside one transaction so the slot and starter uniqueness rules never trip mid-swap. Special teams also have an Edit mode: each unit has fixed spots (PP 5, 4M PP 4, PK 4, 3M PK 3; `UNIT_SIZE` in `src/lib/specialTeams.ts`), `unit_players.sort_order` is the spot number (unique per unit), and a team with no units can create the standard 10. 4M PP strength is stored as `4on4`. Drafts uses the franchise's `league_size` (32 or 33, chosen when the franchise is created and fixed after that), has a pick calculator (`src/lib/draft.ts`, 7 rounds), draft classes with picks (an overall number and optional note) and prospects. A prospect may be linked to one pick in its class; position-specific potential labels live in `POTENTIALS`. `signProspect` turns a prospect into a player placed like a new player and deletes the prospect, keeping the pick. Prospects imported from old pick names have null details until edited. Scouting has up to 20 named scouts (`MAX_SCOUTS`), each assigned to one of the fixed areas in `SCOUTING_REGIONS` (`src/lib/scouting.ts`) or unassigned, with an A+ to D- grade per area in `scout_grades`, plus a checklist of reminders. Reminder dates are in-game `MM-DD` dates sorted July to June; the app never reads the phone's date, and "Next" is just the first unchecked reminder. Route files, screens and tab titles share one name per concept (`lineups.tsx` → Lineups, `drafts.tsx` → Drafts). The start screen creates, edits and deletes franchises (name, optional city, league size, team colours from presets or a custom picker); a new franchise starts empty, and deleting one relies on the foreign-key cascades to remove everything in it. In dev, an empty database is still seeded with a sample franchise. There is no server or accounts; all user data stays on the device.

## Stack and layout

- `nhl_app/`: Expo (SDK 58) + React Native + TypeScript, routed with Expo Router, styled with NativeWind 4 (Tailwind 3).
- Screens live in `nhl_app/src/app/`; other code goes elsewhere under `nhl_app/src/` (`@/` maps to `src/`).
- Data flow: `src/db` (expo-sqlite, raw SQL, the only code that touches the database) → `src/hooks` (TanStack Query) → screens. `src/db/franchises.ts` → `src/hooks/useFranchises.ts` → `src/app/index.tsx` is the reference example. Hooks that write to one franchise use `useFranchiseMutation`, which refetches that franchise's data afterwards. Query keys live in `src/hooks/queryKeys.ts`; `src/components/StatusView.tsx` renders loading/error/empty states.
- Plain logic that isn't SQL, a hook or UI goes in `src/lib` (e.g. `src/lib/lineup.ts` groups a team's players into lines and pairs). Special-teams units belong to one team via their own `roster` column.
- Schema changes go in a new entry appended to `MIGRATIONS` in `src/db/migrations.ts`; never edit a shipped entry. `migrateDb` runs with foreign keys off (so a table rebuild doesn't cascade-delete referencing rows), checks `PRAGMA foreign_key_check` per migration, then turns them back on. To change a CHECK, rebuild the table as migration 4 does.
- Player roles: `forward`/`defense` (in a line slot), `extra_forward`/`extra_defense`, and goalies `starter`, `backup` (one each per team) and `extra_goalie`. Each group's extras show under that group. In dev, an empty database is seeded from `src/db/seed/reginaAliens.json`.
- Styling: the app is light-only (locked in `app.json`). `src/lib/theme.ts` holds the palette (`COLORS`), the team colour presets and the contrast helpers; `tailwind.config.js` repeats the palette as fixed colour classes (`bg-surface`, `text-muted`, …), so keep the two in step. NativeWind colour variables don't work on the phone. Each franchise has a primary and optional secondary team colour; inside a franchise, `TeamThemeProvider` swaps the accent for the team's, so anything meant to follow the team colour must read `useTheme().colors.accent` in a plain style, not the `accent` class. Reuse `Button`, `Card`/`SectionHeader`, `Chip` and `SegmentedControl` from `src/components` before writing new styled pieces, and the alerts in `src/components/alerts.ts` for save errors and for confirming a delete or release.
- Forms: build them from `FormModal` and `FormScreen` (both in `FormModal.tsx`), `FormField`, `FormInput` and `ChipGroup` in `src/components`. Keep a form's state in a component inside `FormModal`, which remounts it each time the form opens; `ClassForm` is the simplest example.
- `nhl_app/AGENTS.md` has Expo's own agent guidance: check the versioned SDK docs rather than memory, and install packages with `npx expo install`. Follow it.

Detailed conventions are in `.claude/rules/` (frontend.md, testing.md, workflow.md). These are path-scoped and load automatically, so they aren't repeated here.

## Commands

Run from `nhl_app/`:
- Dev server: `npx expo start` (or `npm run android` / `npm run ios` / `npm run web`)
- Typecheck: `npx tsc --noEmit` (needs `expo-env.d.ts`, which `npx expo start` generates on first run)
- Lint: `npm run lint`
- Add a package: `npx expo install <package>`
- Tests: TBD, no test runner yet

Skills: `/run-tests` (placeholder until tests exist) and `/review-feature` reviews the branch against the plan and rules. Both are user-invoked only.
