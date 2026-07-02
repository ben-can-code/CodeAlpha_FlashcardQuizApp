import * as SQLite from "expo-sqlite";

let db;

export const getDB = async () => {
  if (!db) {
    db = await SQLite.openDatabaseAsync("flashmind.db");
    await initDB(db);
  }
  return db;
};

const initDB = async (db) => {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      color TEXT DEFAULT '#6C63FF'
    );

    CREATE TABLE IF NOT EXISTS flashcards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      category_id INTEGER DEFAULT 1,
      correct INTEGER DEFAULT 0,
      incorrect INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    INSERT OR IGNORE INTO categories (id, name, color) VALUES (1, 'General', '#6C63FF');
    INSERT OR IGNORE INTO categories (id, name, color) VALUES (2, 'Science', '#FF6584');
    INSERT OR IGNORE INTO categories (id, name, color) VALUES (3, 'History', '#43C59E');
    INSERT OR IGNORE INTO categories (id, name, color) VALUES (4, 'Math', '#FFB347');
  `);
};

// ─── Categories ────────────────────────────────────────────────────────────────
export const getCategories = async () => {
  const db = await getDB();
  return await db.getAllAsync("SELECT * FROM categories ORDER BY id ASC");
};

export const addCategory = async (name, color) => {
  const db = await getDB();
  return await db.runAsync(
    "INSERT INTO categories (name, color) VALUES (?, ?)",
    [name, color]
  );
};

// ─── Flashcards ─────────────────────────────────────────────────────────────────
export const getFlashcards = async (categoryId = null) => {
  const db = await getDB();
  if (categoryId) {
    return await db.getAllAsync(
      "SELECT f.*, c.name as category_name, c.color as category_color FROM flashcards f LEFT JOIN categories c ON f.category_id = c.id WHERE f.category_id = ? ORDER BY f.id DESC",
      [categoryId]
    );
  }
  return await db.getAllAsync(
    "SELECT f.*, c.name as category_name, c.color as category_color FROM flashcards f LEFT JOIN categories c ON f.category_id = c.id ORDER BY f.id DESC"
  );
};

export const addFlashcard = async (question, answer, categoryId = 1) => {
  const db = await getDB();
  return await db.runAsync(
    "INSERT INTO flashcards (question, answer, category_id) VALUES (?, ?, ?)",
    [question, answer, categoryId]
  );
};

export const deleteFlashcard = async (id) => {
  const db = await getDB();
  return await db.runAsync("DELETE FROM flashcards WHERE id = ?", [id]);
};

export const updateScore = async (id, correct) => {
  const db = await getDB();
  if (correct) {
    await db.runAsync(
      "UPDATE flashcards SET correct = correct + 1 WHERE id = ?",
      [id]
    );
  } else {
    await db.runAsync(
      "UPDATE flashcards SET incorrect = incorrect + 1 WHERE id = ?",
      [id]
    );
  }
};

export const getStats = async () => {
  const db = await getDB();
  const total = await db.getFirstAsync(
    "SELECT COUNT(*) as count FROM flashcards"
  );
  const correct = await db.getFirstAsync(
    "SELECT SUM(correct) as sum FROM flashcards"
  );
  const incorrect = await db.getFirstAsync(
    "SELECT SUM(incorrect) as sum FROM flashcards"
  );
  return {
    total: total?.count || 0,
    correct: correct?.sum || 0,
    incorrect: incorrect?.sum || 0,
  };
};
