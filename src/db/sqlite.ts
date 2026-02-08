import * as SQLite from 'expo-sqlite';

// Open the database securely
const db = SQLite.openDatabaseSync('expenses.db');

export const initDB = async () => {
  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL,
      type TEXT,
      date TEXT,
      bankName TEXT,
      description TEXT,
      category TEXT
    );`
  );
};

export const addTransaction = async (amount: number, type: string, date: string, bankName: string, description: string, category: string) => {
  try {
    const result = await db.runAsync(
      'INSERT INTO transactions (amount, type, date, bankName, description, category) VALUES (?, ?, ?, ?, ?, ?)',
      [amount, type, date, bankName, description, category]
    );
    return result;
  } catch (error) {
    throw error;
  }
};

export const fetchTransactions = async (): Promise<any[]> => {
  try {
    const result = await db.getAllAsync('SELECT * FROM transactions ORDER BY date DESC');
    return result;
  } catch (error) {
    throw error;
  }
};