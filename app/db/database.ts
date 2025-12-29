import * as SQLite from "expo-sqlite";
let db: SQLite.SQLiteDatabase | null = null;
let initialized = false;

export async function deleteHarvestEntry(id: number) {
  const db = await getDB();

  const result = await db.runAsync(
    "DELETE FROM harvest WHERE id = ?",
    [id]
  );

  console.log("Rows deleted:", result.changes);
}
export async function getAllHarvestEntries() {
  const db = await getDB();

  const rows = await db.getAllAsync(
    `SELECT * FROM harvest ORDER BY createdAt DESC`
  );

  return rows;
}

export async function getDB() {
  if (!db) {
    db = await SQLite.openDatabaseAsync("farming.db");
  }
  if (!initialized) {
    await initDB( );
    initialized = true;
  }
  return db;
}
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
    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmId INTEGER,
      cropId INTEGER,
      type TEXT,
      quantity REAL,
      rate REAL,
      value REAL,
      note TEXT,
      date TEXT,
      entryDate TEXT
    );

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
    CREATE TABLE IF NOT EXISTS harvest (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    farmName TEXT,
    cropName TEXT,
    date TEXT,
    bags INTEGER,
    loose REAL,
    finalWeight REAL,
    rate REAL,
    amount REAL,
    note TEXT,
    createdAt TEXT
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
export async function insertHarvestEntry(entry:{
  farmName: string;
  cropName: string;
  date: string;
  bags: number;
  loose: number;
  finalWeight: number;
  rate: number;
  amount: number;
  note?: string;
}) {
  const db = await getDB();

  await db.runAsync(
    `INSERT INTO harvest
    (farmName, cropName, date, bags, loose, finalWeight, rate, amount, note, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      entry.farmName,
      entry.cropName,
      entry.date,
      entry.bags,
      entry.loose,
      entry.finalWeight,
      entry.rate,
      entry.amount,
      entry.note ?? "",
      new Date().toISOString(),
    ]
  );
}