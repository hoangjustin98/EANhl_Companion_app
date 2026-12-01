import type { SQLiteDatabase } from "expo-sqlite";

import { migrateDb } from "./migrations";
import { seedSampleTeam } from "./seed";

export async function initDb(db: SQLiteDatabase): Promise<void> {
  await migrateDb(db);

  if (__DEV__) {
    const row = await db.getFirstAsync<{ count: number }>("SELECT COUNT(*) AS count FROM teams");
    if (row?.count === 0) {
      await seedSampleTeam(db);
    }
  }
}
