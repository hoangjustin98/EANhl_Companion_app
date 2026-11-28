# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A companion app for EA NHL franchise mode (see README.md). It has two features:
- **Lineups:** the user enters their roster by hand for an NHL team and an AHL team. The default is 13 F / 7 D / 2 G, and any section can hold more players. Players can be viewed by line (4 forward lines of LW-C-RW plus a 13th F; 3 D pairs of LD-RD plus a 7th D; goalies as Starter and Backup) or by role (3 PP units of 5, 3 PK units of 4, each with positions).
- **Draft pick math:** convert an overall pick number into its round and its pick within that round, and back. Every round has 32 picks, or 33 if the user created a custom team, so the math depends on that setting. E.g. #87 overall is round 3, pick 23 in a 32-team league, or round 3, pick 21 in a 33-team league.

Status: scaffolded. User data lives only in the browser's localStorage, with no accounts. `nhl_backend/` is set up but nothing calls it yet.

## Stack and layout

- `nhl_backend/`: Django + Django REST Framework (ViewSets, serializers, routers).
- `nhl_frontend/`: Vite + React + TypeScript, styled with Tailwind + DaisyUI, routed with React Router. TanStack Query and MSW come in with the first backend call.
- Frontend data flow: `src/api/storage.ts` → `src/hooks` (`useStoredValue`) → pages. Components stay presentational.

Detailed conventions are in `.claude/rules/` (backend.md, frontend.md, testing.md, workflow.md). These are path-scoped and load automatically, so they aren't repeated here.

## Commands

Backend (run from `nhl_backend/`):
- Setup: `python -m venv .venv`, then `.venv\Scripts\pip install -r requirements.txt`
- `DJANGO_SECRET_KEY` must be set (never committed); `DJANGO_DEBUG=true` for local dev; `DJANGO_ALLOWED_HOSTS` comma-separated
- Dev server: `python manage.py runserver`
- Tests with coverage: `coverage run manage.py test` then `coverage report` (`coverage html` writes `htmlcov/index.html`)
- Single test: `python manage.py test <app>.tests.<TestClass>.<test_method>`

Frontend (run from `nhl_frontend/`):
- `npm install`, `npm run dev`, `npm run build`, `npm run lint`
- Tests, single run: `npm run test:run`
- Single test: `npx vitest run <file> -t "<test name>"`

Skills: `/run-tests` runs both suites and summarizes the results. `/review-feature` reviews the branch against the plan and rules. Both are user-invoked only.
