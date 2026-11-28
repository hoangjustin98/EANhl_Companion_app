---
paths:
  - "nhl_frontend/src/**"
---

# Frontend

- Style the app following existing patterns using Daisy-UI and Tailwind css
- Components should be kept presentational and API calls should be done at a page level
- Data flows from 'src/api' through 'src/hooks' to pages. User data is saved only in the browser: 'src/api/storage.ts' (readStored/writeStored) is the only code that touches localStorage. Pages read it through 'useStoredValue'. Network calls only happen in 'src/api' and use 'apiClient' (none exist yet)
- Every page that loads data needs a loading and error state. Pages should also have empty states
- For server data (none yet), use TanStack Query. Query keys should include every parameter
