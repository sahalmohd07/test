import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';

const dbPath = path.join(__dirname, '../../vessel_issues.db');

export class Database {
  private db: sqlite3.Database;

  constructor() {
    this.db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err);
      } else {
        console.log('Connected to SQLite database');
      }
    });
  }

  async initializeTables(): Promise<void> {
    // Users table
    await this.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        passwordHash TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('FLEET_ADMIN', 'CREW_MEMBER'))
      )
    `);

    // Vessels table
    await this.run(`
      CREATE TABLE IF NOT EXISTS vessels (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        imo TEXT UNIQUE NOT NULL,
        flag TEXT NOT NULL,
        type TEXT NOT NULL,
        status TEXT NOT NULL CHECK(status IN ('Active', 'Inactive', 'Maintenance')),
        lastInspectionDate TEXT NOT NULL
      )
    `);

    // Issues table
    await this.run(`
      CREATE TABLE IF NOT EXISTS issues (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vesselId INTEGER NOT NULL,
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        priority TEXT NOT NULL CHECK(priority IN ('Low', 'Med', 'High')),
        status TEXT NOT NULL CHECK(status IN ('Open', 'Resolved')),
        createdAt TEXT NOT NULL,
        createdBy INTEGER,
        FOREIGN KEY (vesselId) REFERENCES vessels(id),
        FOREIGN KEY (createdBy) REFERENCES users(id)
      )
    `);

    // User-Vessel assignments (many-to-many)
    await this.run(`
      CREATE TABLE IF NOT EXISTS user_vessel_assignments (
        userId INTEGER NOT NULL,
        vesselId INTEGER NOT NULL,
        PRIMARY KEY (userId, vesselId),
        FOREIGN KEY (userId) REFERENCES users(id),
        FOREIGN KEY (vesselId) REFERENCES vessels(id)
      )
    `);
  }

  // Promisified database methods
  run(sql: string, params: any[] = []): Promise<{ lastID: number; changes: number }> {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ lastID: this.lastID, changes: this.changes });
        }
      });
    });
  }

  get<T = any>(sql: string, params: any[] = []): Promise<T | undefined> {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row as T);
        }
      });
    });
  }

  all<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows as T[]);
        }
      });
    });
  }

  close(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }
}

export const db = new Database();
