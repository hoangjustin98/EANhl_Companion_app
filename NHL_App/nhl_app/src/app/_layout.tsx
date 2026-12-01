import "../global.css";
import { Stack } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";

import { initDb } from "@/db/init";

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="nhl.db" onInit={initDb}>
      <Stack />
    </SQLiteProvider>
  );
}
