import { drizzle } from "drizzle-orm/expo-sqlite";
import { openDatabaseSync } from "expo-sqlite";

const expoDb = openDatabaseSync("repstack.db");
expoDb.execSync("PRAGMA foreign_keys = ON");
export const db = drizzle(expoDb);
