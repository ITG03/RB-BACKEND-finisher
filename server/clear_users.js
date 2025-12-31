const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'db.sqlite');
console.log('Opening DB at', DB_PATH);
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) { console.error('Failed to open DB:', err); process.exit(1); }
});

db.serialize(() => {
  console.log('Deleting all documents rows...');
  db.run('DELETE FROM documents', function(err) {
    if (err) console.error('Error deleting documents:', err);
    else console.log('Deleted documents rows:', this.changes);

    console.log('Deleting all users rows...');
    db.run('DELETE FROM users', function(err) {
      if (err) console.error('Error deleting users:', err);
      else console.log('Deleted users rows:', this.changes);

      console.log('Deleting all audit_logs rows...');
      db.run('DELETE FROM audit_logs', function(err) {
        if (err) console.error('Error deleting audit_logs:', err);
        else console.log('Deleted audit_logs rows:', this.changes);

        console.log('VACUUMing database...');
        db.run('VACUUM', function(err) {
          if (err) console.error('VACUUM error:', err);
          else console.log('VACUUM completed');

          db.close(() => {
            console.log('DB closed');
          });
        });
      });
    });
  });
});
