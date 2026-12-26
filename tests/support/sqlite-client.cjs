// Test adapter for Drizzle's synchronous Expo SQLite driver using Node's SQLite.
const { DatabaseSync } = require("node:sqlite");
const { drizzle } = require("drizzle-orm/expo-sqlite/driver");
const sqlite = new DatabaseSync(":memory:");
sqlite.exec("PRAGMA foreign_keys = ON");
const client = {
  prepareSync(query) {
    const statement = sqlite.prepare(query);
    return {
      executeSync(params) {
        if (statement.columns().length) {
          statement.setReturnArrays(false);
          const rows = statement.all(...params);
          return { getAllSync: () => rows, getFirstSync: () => rows[0], changes: 0 };
        }
        const result = statement.run(...params);
        return { changes: Number(result.changes), lastInsertRowId: Number(result.lastInsertRowid) };
      },
      executeForRawResultSync(params) {
        statement.setReturnArrays(true);
        const rows = statement.all(...params);
        return { getAllSync: () => rows };
      },
    };
  },
};
module.exports = { db: drizzle(client), sqlite };
