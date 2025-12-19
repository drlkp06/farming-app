import * as SQLite from "expo-sqlite";

export const dbPromise = SQLite.openDatabaseAsync("farming.db");

export async function seedDefaultFarms() {
  const db = await dbPromise;

  const result = await db.getFirstAsync(
    "SELECT COUNT(*) as count FROM farms"
  );

  if ((result as any).count === 0) {
    await db.runAsync(
      "INSERT INTO farms (name, soilType) VALUES (?, ?)",
      ["Satpuda", "Sandy"]
    );

    await db.runAsync(
      "INSERT INTO farms (name, soilType) VALUES (?, ?)",
      ["Rajpura", "Black"]
    );
  }
}
export async function initDB() {
  const db = await dbPromise;

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS farms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      soilType TEXT,
      location TEXT,
      active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS crops (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code TEXT NOT NULL,
      emoji TEXT,
      unit TEXT,
      active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS farm_crops (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmId INTEGER,
      cropId INTEGER
    );
        CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmId INTEGER NOT NULL,
      cropId INTEGER NOT NULL,
      type TEXT NOT NULL,
      value REAL,
      note TEXT,
      date TEXT NOT NULL
    );

  `);
  
}

export async function seedDefaultCrops() {
  const db = await dbPromise;

  const result = await db.getFirstAsync(
    "SELECT COUNT(*) as count FROM crops"
  );

  if ((result as any).count === 0) {
    await db.runAsync(
      "INSERT INTO crops (name, code, unit, active) VALUES (?, ?, ?, ?)",
      ["Cucumber", "CU", "Kg", 1]
    );

    await db.runAsync(
      "INSERT INTO crops (name, code, unit, active) VALUES (?, ?, ?, ?)",
      ["Tomato", "TM", "Kg", 1]
    );

    await db.runAsync(
      "INSERT INTO crops (name, code, unit, active) VALUES (?, ?, ?, ?)",
      ["Brinjal", "BR", "Kg", 1]
    );
  }
}
