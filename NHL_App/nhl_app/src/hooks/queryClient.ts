import { QueryClient } from "@tanstack/react-query";

// All data is local and only changes through our own writes, which invalidate
// the affected queries, so cached results never go stale on their own.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: Infinity, retry: false },
  },
});
