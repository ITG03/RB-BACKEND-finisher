const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const DB_PATH = path.join(__dirname, 'db.sqlite');
const email = process.argv[2];
if (!email) { console.error('Usage: node make_admin.js <email>'); process.exit(1); }
const db = new sqlite3.Database(DB_PATH);
db.run('UPDATE users SET is_admin = 1 WHERE email = ?', [email], function(err) {
  if (err) { console.error('Update error', err); process.exit(1); }
  console.log('Rows updated:', this.changes);
  db.get('SELECT id,email,full_name,is_admin FROM users WHERE email = ?', [email], (err,row)=>{
    if (err) { console.error(err); process.exit(1); }
    console.log(row);
    db.close();
  });
});
