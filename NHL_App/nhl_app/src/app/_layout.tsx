import "../global.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";

import { ThemeProvider } from "@/components/ThemeProvider";
import { initDb } from "@/db/init";
import { queryClient } from "@/hooks/queryClient";

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="nhl.db" onInit={initDb}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <Stack />
        </ThemeProvider>
      </QueryClientProvider>
    </SQLiteProvider>
  );
}
