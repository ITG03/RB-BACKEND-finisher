const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'db.sqlite');
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new sqlite3.Database(DB_PATH);

const init = () => {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      full_name TEXT,
      address TEXT,
      photo_url TEXT,
      is_admin INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      filename TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      file_type TEXT NOT NULL,
      uploaded_at TEXT DEFAULT (datetime('now')),
      created_at TEXT DEFAULT (datetime('now'))
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL,
      action TEXT NOT NULL,
      target_type TEXT,
      target_id TEXT,
      details TEXT,
      created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS learning_courses (
      id TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT,
      thumbnail_url TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS learning_materials (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT,
      file_url TEXT,
      order_index INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (course_id) REFERENCES learning_courses(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS user_progress (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      completed_materials TEXT,
      progress_percent INTEGER DEFAULT 0,
      completed_at TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (course_id) REFERENCES learning_courses(id)
    )`);

    db.run(`CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_id ON audit_logs(admin_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_learning_courses_admin ON learning_courses(admin_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_learning_materials_course ON learning_materials(course_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_progress_user ON user_progress(user_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_progress_course ON user_progress(course_id)`);

    // Financial transactions table - unified system for all financial activities
    db.run(`CREATE TABLE IF NOT EXISTS financial_transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      transaction_type TEXT NOT NULL,
      service_name TEXT NOT NULL,
      amount REAL NOT NULL,
      currency TEXT DEFAULT 'USD',
      status TEXT DEFAULT 'pending',
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // Transaction payout records - for admin marking as paid out
    db.run(`CREATE TABLE IF NOT EXISTS transaction_payouts (
      id TEXT PRIMARY KEY,
      transaction_id TEXT NOT NULL,
      payout_type TEXT NOT NULL,
      amount REAL NOT NULL,
      receipt_photo_url TEXT,
      transaction_code TEXT NOT NULL,
      marked_by TEXT NOT NULL,
      marked_at TEXT DEFAULT (datetime('now')),
      notes TEXT,
      FOREIGN KEY (transaction_id) REFERENCES financial_transactions(id),
      FOREIGN KEY (marked_by) REFERENCES users(id)
    )`);

    // Loan repayment records - for clients and admin to track repayments
    db.run(`CREATE TABLE IF NOT EXISTS loan_repayments (
      id TEXT PRIMARY KEY,
      transaction_id TEXT NOT NULL,
      amount REAL NOT NULL,
      submitted_by TEXT NOT NULL,
      receipt_photo_url TEXT,
      transaction_code TEXT NOT NULL,
      status TEXT DEFAULT 'submitted',
      confirmed_by TEXT,
      confirmed_at TEXT,
      submitted_at TEXT DEFAULT (datetime('now')),
      notes TEXT,
      FOREIGN KEY (transaction_id) REFERENCES financial_transactions(id),
      FOREIGN KEY (submitted_by) REFERENCES users(id),
      FOREIGN KEY (confirmed_by) REFERENCES users(id)
    )`);

    db.run(`CREATE INDEX IF NOT EXISTS idx_financial_transactions_user ON financial_transactions(user_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_financial_transactions_status ON financial_transactions(status)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_financial_transactions_type ON financial_transactions(transaction_type)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_transaction_payouts_transaction ON transaction_payouts(transaction_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_loan_repayments_transaction ON loan_repayments(transaction_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_loan_repayments_status ON loan_repayments(status)`);

    console.log('Database initialized at', DB_PATH);
  });
};

init();

db.close();
