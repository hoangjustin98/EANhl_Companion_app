---
paths:
  - "nhl_app/src/**"
---

# Frontend

- Style with NativeWind (Tailwind classes via `className`) following existing patterns
- Screens live in 'src/app' (Expo Router). Non-route code goes outside 'src/app'
- Components should be kept presentational and data access should be done at a screen level
- Data flows from 'src/db' through 'src/hooks' to screens. User data is saved only on the device in expo-sqlite: 'src/db' holds all SQL and is the only code that touches the database, through one shared database handle. Hooks wrap 'src/db' in TanStack Query
- Database columns are snake_case; types in 'src/db/types.ts' are camelCase. Queries alias columns in SQL (`team_id AS teamId`) so rows come back already matching the types
- Query keys should include every parameter, and mutations invalidate the queries they affect
- Every screen that loads data needs a loading and error state. Screens should also have empty states
