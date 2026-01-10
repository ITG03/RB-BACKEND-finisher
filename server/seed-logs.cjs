const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const DB_PATH = path.join(__dirname, 'db.sqlite');
const db = new sqlite3.Database(DB_PATH);

db.get('SELECT id FROM users WHERE is_admin = 1 LIMIT 1', (err, admin) => {
  if (err || !admin) {
    console.error('No admin found to attribute logs to.');
    process.exit(1);
  }

  const actions = [
    'user_login', 
    'upload_document', 
    'download_document', 
    'update_profile', 
    'user_signup',
    'delete_document',
    'promote_admin'
  ];
  
  const targets = ['user', 'document', 'system'];

  console.log(`Found admin: ${admin.id}. Seeding logs...`);

  let count = 0;
  for (let i = 0; i < 30; i++) {
    const action = actions[Math.floor(Math.random() * actions.length)];
    const targetType = targets[Math.floor(Math.random() * targets.length)];
    const id = uuidv4();
    const targetId = uuidv4();
    
    // Random time in the last 7 days
    const hoursAgo = Math.floor(Math.random() * 24 * 7);
    
    db.run(
      "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now', ?))",
      [
        id, 
        admin.id, 
        action, 
        targetType, 
        targetId, 
        `Test activity: ${action} on ${targetType}`, 
        `-${hoursAgo} hours`
      ],
      (err) => {
        if (err) console.error('Insert error:', err);
        count++;
        if (count === 30) {
          console.log('Successfully seeded 30 audit logs.');
          db.close();
        }
      }
    );
  }
});
