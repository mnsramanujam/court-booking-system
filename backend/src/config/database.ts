import sqlite3 from 'sqlite3';
import path from 'path';
import { promisify } from 'util';

export class Database {
  private db: sqlite3.Database | null = null;
  private dbPath: string;

  constructor(dbPath?: string) {
    this.dbPath = dbPath || process.env.DB_PATH || path.join(__dirname, '../../database/court_booking.db');
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log(`Connected to SQLite database at ${this.dbPath}`);
          resolve();
        }
      });
    });
  }

  async close(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) {
            reject(err);
          } else {
            this.db = null;
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  }

  async run(sql: string, params: any[] = []): Promise<{ lastID: number; changes: number }> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }

      this.db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ lastID: this.lastID, changes: this.changes });
        }
      });
    });
  }

  async get<T>(sql: string, params: any[] = []): Promise<T | undefined> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }

      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row as T | undefined);
        }
      });
    });
  }

  async all<T>(sql: string, params: any[] = []): Promise<T[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }

      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows as T[]);
        }
      });
    });
  }

  async initialize(): Promise<void> {
    await this.createTables();
    await this.seedInitialData();
  }

  private async createTables(): Promise<void> {
    const tables = [
      // Users table
      `CREATE TABLE IF NOT EXISTS users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT,
        mobile TEXT NOT NULL UNIQUE,
        mobile_otp TEXT,
        otp_expiry DATETIME,
        user_type TEXT NOT NULL CHECK(user_type IN ('Admin', 'Member', 'Guest')),
        email TEXT,
        is_active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      // Memberships table
      `CREATE TABLE IF NOT EXISTS memberships (
        membership_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        monthly_fee REAL NOT NULL,
        blocked_amount REAL DEFAULT 0,
        status TEXT NOT NULL CHECK(status IN ('Active', 'Expired', 'Suspended')) DEFAULT 'Active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      )`,

      // Courts table
      `CREATE TABLE IF NOT EXISTS courts (
        court_id INTEGER PRIMARY KEY AUTOINCREMENT,
        court_name TEXT NOT NULL UNIQUE,
        is_available INTEGER DEFAULT 1,
        restriction_reason TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      // Bookings table
      `CREATE TABLE IF NOT EXISTS bookings (
        booking_id INTEGER PRIMARY KEY AUTOINCREMENT,
        court_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        booking_date DATE NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        status TEXT NOT NULL CHECK(status IN ('Confirmed', 'Cancelled', 'Completed')) DEFAULT 'Confirmed',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (court_id) REFERENCES courts(court_id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      )`,

      // Payments table
      `CREATE TABLE IF NOT EXISTS payments (
        payment_id INTEGER PRIMARY KEY AUTOINCREMENT,
        booking_id INTEGER,
        membership_id INTEGER,
        user_id INTEGER NOT NULL,
        amount REAL NOT NULL,
        payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        payment_method TEXT NOT NULL CHECK(payment_method IN ('Cash', 'Card', 'UPI', 'Online', 'Membership Deduction')),
        payment_status TEXT NOT NULL CHECK(payment_status IN ('Pending', 'Completed', 'Failed', 'Refunded')) DEFAULT 'Pending',
        transaction_reference TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE SET NULL,
        FOREIGN KEY (membership_id) REFERENCES memberships(membership_id) ON DELETE SET NULL,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      )`
    ];

    // Create indexes
    const indexes = [
      'CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(booking_date)',
      'CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id)',
      'CREATE INDEX IF NOT EXISTS idx_bookings_court ON bookings(court_id)',
      'CREATE INDEX IF NOT EXISTS idx_memberships_user ON memberships(user_id)',
      'CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments(booking_id)',
      'CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id)'
    ];

    try {
      for (const tableSQL of tables) {
        await this.run(tableSQL);
      }

      for (const indexSQL of indexes) {
        await this.run(indexSQL);
      }

      console.log('Database tables and indexes created successfully');
    } catch (error) {
      console.error('Error creating tables:', error);
      throw error;
    }
  }

  private async seedInitialData(): Promise<void> {
    try {
      // Check if admin user exists
      const adminExists = await this.get('SELECT user_id FROM users WHERE user_type = ? LIMIT 1', ['Admin']);

      if (!adminExists) {
        // Create default admin user (password: admin123)
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash('admin123', 10);

        await this.run(
          `INSERT INTO users (username, password_hash, mobile, user_type, email, is_active)
           VALUES (?, ?, ?, ?, ?, ?)`,
          ['admin', hashedPassword, '9999999999', 'Admin', 'admin@courtbooking.com', 1]
        );

        console.log('Default admin user created (username: admin, password: admin123)');
      }

      // Check if courts exist
      const courtsExist = await this.get('SELECT court_id FROM courts LIMIT 1');

      if (!courtsExist) {
        // Create initial 8 courts
        for (let i = 1; i <= 8; i++) {
          await this.run(
            `INSERT INTO courts (court_name, is_available) VALUES (?, ?)`,
            [`Court ${i}`, 1]
          );
        }

        console.log('Initial 8 courts created');
      }
    } catch (error) {
      console.error('Error seeding initial data:', error);
      throw error;
    }
  }
}

// Singleton instance
let dbInstance: Database | null = null;

export const getDatabase = (): Database => {
  if (!dbInstance) {
    dbInstance = new Database();
  }
  return dbInstance;
};
