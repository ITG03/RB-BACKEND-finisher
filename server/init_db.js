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

    // Financial services tables
    db.run(`CREATE TABLE IF NOT EXISTS investment_services (
      id TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL,
      name TEXT NOT NULL,
      service_type TEXT NOT NULL,
      description TEXT,
      minimum_amount REAL DEFAULT 0,
      expected_return TEXT,
      duration TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS mutual_funds (
      id TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL,
      name TEXT NOT NULL,
      risk_level TEXT NOT NULL,
      current_value REAL DEFAULT 0,
      annual_return REAL DEFAULT 0,
      description TEXT,
      allocation TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS loans (
      id TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL,
      loan_type TEXT NOT NULL,
      minimum_amount REAL DEFAULT 0,
      maximum_amount REAL DEFAULT 0,
      interest_rate REAL DEFAULT 0,
      repayment_period TEXT,
      description TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS savings_plans (
      id TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL,
      name TEXT NOT NULL,
      plan_type TEXT NOT NULL,
      interest_rate REAL DEFAULT 0,
      minimum_deposit REAL DEFAULT 0,
      tenor TEXT,
      benefits TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      transaction_type TEXT NOT NULL,
      service_id TEXT,
      amount REAL NOT NULL,
      currency TEXT DEFAULT 'USD',
      status TEXT DEFAULT 'pending',
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // User-specific investment products tables
    db.run(`CREATE TABLE IF NOT EXISTS user_investments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      investment_service_id TEXT NOT NULL,
      name TEXT NOT NULL,
      service_type TEXT NOT NULL,
      amount_invested REAL NOT NULL,
      expected_return REAL DEFAULT 0,
      duration_months INTEGER,
      start_date TEXT DEFAULT (datetime('now')),
      maturity_date TEXT,
      approval_status TEXT DEFAULT 'pending',
      approved_by TEXT,
      approval_date TEXT,
      rejection_reason TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (investment_service_id) REFERENCES investment_services(id),
      FOREIGN KEY (approved_by) REFERENCES users(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS user_mutual_funds (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      mutual_fund_id TEXT NOT NULL,
      fund_name TEXT NOT NULL,
      shares_held REAL NOT NULL,
      purchase_price REAL NOT NULL,
      current_value REAL NOT NULL,
      annual_return REAL DEFAULT 0,
      investment_date TEXT DEFAULT (datetime('now')),
      approval_status TEXT DEFAULT 'pending',
      approved_by TEXT,
      approval_date TEXT,
      rejection_reason TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (mutual_fund_id) REFERENCES mutual_funds(id),
      FOREIGN KEY (approved_by) REFERENCES users(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS user_loans (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      loan_id TEXT NOT NULL,
      loan_type TEXT NOT NULL,
      principal_amount REAL NOT NULL,
      interest_rate REAL DEFAULT 0,
      repayment_period_months INTEGER,
      monthly_payment REAL NOT NULL,
      disbursement_date TEXT DEFAULT (datetime('now')),
      maturity_date TEXT,
      remaining_balance REAL NOT NULL,
      payments_made INTEGER DEFAULT 0,
      approval_status TEXT DEFAULT 'pending',
      approved_by TEXT,
      approval_date TEXT,
      rejection_reason TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (loan_id) REFERENCES loans(id),
      FOREIGN KEY (approved_by) REFERENCES users(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS user_savings_plans (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      savings_plan_id TEXT NOT NULL,
      plan_name TEXT NOT NULL,
      plan_type TEXT NOT NULL,
      principal_amount REAL NOT NULL,
      interest_rate REAL DEFAULT 0,
      tenor_months INTEGER,
      start_date TEXT DEFAULT (datetime('now')),
      maturity_date TEXT,
      expected_value REAL NOT NULL,
      current_balance REAL NOT NULL,
      approval_status TEXT DEFAULT 'pending',
      approved_by TEXT,
      approval_date TEXT,
      rejection_reason TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (savings_plan_id) REFERENCES savings_plans(id),
      FOREIGN KEY (approved_by) REFERENCES users(id)
    )`);

    db.run(`CREATE INDEX IF NOT EXISTS idx_user_investments_user ON user_investments(user_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_investments_approval ON user_investments(approval_status)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_mutual_funds_user ON user_mutual_funds(user_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_mutual_funds_approval ON user_mutual_funds(approval_status)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_loans_user ON user_loans(user_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_loans_approval ON user_loans(approval_status)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_savings_plans_user ON user_savings_plans(user_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_savings_plans_approval ON user_savings_plans(approval_status)`);

    console.log('Database initialized at', DB_PATH);
  });
};

init();

db.close();
