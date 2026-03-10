import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";

import { db } from "@/db/client";

import migrations from "./../../drizzle/migrations";

function useDrizzleMigrations() {
  const { success, error } = useMigrations(db, migrations);

  return { success, error };
}

export default useDrizzleMigrations;
