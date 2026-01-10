const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'db.sqlite');
const keepEnv = process.env.KEEP_ADMINS_EMAILS || ''; // comma-separated emails to keep as admins
const keepEmails = keepEnv.split(',').map(s => s.trim()).filter(Boolean);

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Failed to open DB:', err.message);
    process.exit(1);
  }

  if (keepEmails.length > 0) {
    const placeholders = keepEmails.map(() => '?').join(',');
    const sql = `UPDATE users SET is_admin = CASE WHEN email IN (${placeholders}) THEN 1 ELSE 0 END`;
    db.run(sql, keepEmails, function (err) {
      if (err) {
        console.error('Error updating users:', err.message);
        process.exit(1);
      }
      db.get('SELECT COUNT(*) as count FROM users WHERE is_admin = 1', [], (err, row) => {
        if (err) console.error('Count error:', err.message);
        else console.log(`Admins remaining: ${row.count}`);
        db.close();
      });
    });
  } else {
    // No explicit keep list: keep earliest created admin (if any), demote others
    db.get('SELECT id FROM users WHERE is_admin = 1 ORDER BY created_at ASC LIMIT 1', [], (err, row) => {
      if (err) {
        console.error('Query error:', err.message);
        db.close();
        process.exit(1);
      }

      if (!row) {
        console.log('No admin users found; nothing to change.');
        db.close();
        return;
      }

      const keepId = row.id;
      const sql = `UPDATE users SET is_admin = CASE WHEN id = ? THEN 1 ELSE 0 END`;
      db.run(sql, [keepId], function (err) {
        if (err) {
          console.error('Error updating users:', err.message);
          process.exit(1);
        }
        db.get('SELECT COUNT(*) as count FROM users WHERE is_admin = 1', [], (err, row2) => {
          if (err) console.error('Count error:', err.message);
          else console.log(`Admins remaining (kept earliest): ${row2.count}`);
          db.close();
        });
      });
    });
  }
});
