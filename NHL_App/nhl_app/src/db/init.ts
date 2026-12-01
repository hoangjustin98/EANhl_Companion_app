import type { SQLiteDatabase } from "expo-sqlite";

import { migrateDb } from "./migrations";
import { seedSampleFranchise } from "./seed";

export async function initDb(db: SQLiteDatabase): Promise<void> {
  await migrateDb(db);

  if (__DEV__) {
    const row = await db.getFirstAsync<{ count: number }>("SELECT COUNT(*) AS count FROM franchises");
    if (row?.count === 0) {
      await seedSampleFranchise(db);
    }
  }
}
