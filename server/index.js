const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
// Use database abstraction (SQLite or Supabase)
const { initializeDatabase } = require('./db');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const RSSParser = require('rss-parser');
const parser = new RSSParser();
const cheerio = require('cheerio');

// Load .env.local into process.env if present (simple parser)
try {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    content.split(/\r?\n/).forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;
      const eq = trimmed.indexOf('=');
      if (eq === -1) return;
      const key = trimmed.substring(0, eq).trim();
      let val = trimmed.substring(eq + 1).trim();
      // Remove surrounding quotes if present
      if ((val.startsWith("\"") && val.endsWith("\"")) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.substring(1, val.length - 1);
      }
      if (!process.env[key]) process.env[key] = val;
    });
    console.log('✅ Loaded .env.local into process.env');
  }
} catch (err) {
  console.warn('⚠️ Could not load .env.local:', err.message);
}

// Database configuration (default to Supabase-only)
const DATABASE_TYPE = process.env.DATABASE_TYPE || 'supabase';
const DB_PATH = path.join(__dirname, process.env.DATABASE_PATH || 'db.sqlite');
const STORAGE_DIR = path.join(__dirname, 'storage');
const UPLOAD_DIR = path.join(STORAGE_DIR, 'documents');
const PHOTO_DIR = path.join(STORAGE_DIR, 'photos');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
if (!fs.existsSync(PHOTO_DIR)) fs.mkdirSync(PHOTO_DIR, { recursive: true });

// Server configuration
const JWT_SECRET = process.env.SERVER_JWT_SECRET || 'dev-secret';
const PORT = process.env.SERVER_PORT || 3001;

let db = null;

// Initialize database (Supabase by default). Server will start after DB is ready.
initializeDatabase()
  .then((database) => {
    db = database;
    if (db && db.type === 'sqlite') {
      db.run('ALTER TABLE users ADD COLUMN address TEXT', (err) => {
        if (err && !err.message.includes('duplicate column name')) {
          // ignore
        }
      });
      db.run('ALTER TABLE users ADD COLUMN photo_url TEXT', (err) => {
        if (err && !err.message.includes('duplicate column name')) {
          // ignore
        }
      });
    }
    // Start server after DB initialized (moved from bottom)
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`📦 Database Type: ${DATABASE_TYPE.toUpperCase()}`);
      console.log(`📁 Database Path: ${DB_PATH}`);
      console.log(`🔐 JWT secret: ${JWT_SECRET === 'dev-secret' ? 'dev-secret (change in production)' : 'configured'}`);
    });
  })
  .catch((err) => {
    console.error('❌ Failed to initialize database:', err);
    process.exit(1);
  });
const app = express();
app.use(cors());
app.use(express.json());
app.use('/storage/photos', express.static(PHOTO_DIR));
app.use('/storage/documents', express.static(UPLOAD_DIR));

// Multer setup for file uploads (store temporarily then move)
const upload = multer({ dest: path.join(__dirname, 'tmp') });

function generateToken(user) {
  return jwt.sign({ id: user.id, email: user.email, is_admin: !!user.is_admin }, JWT_SECRET, { expiresIn: '7d' });
}

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing Authorization header' });
  const parts = auth.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ error: 'Invalid Authorization format' });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Profile management
app.get('/api/profile', authMiddleware, (req, res) => {
  db.get('SELECT id, email, full_name, address, photo_url, is_admin, created_at FROM users WHERE id = ?', [req.user.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'User not found' });
    res.json(row);
  });
});

app.put('/api/profile', authMiddleware, (req, res) => {
  const { full_name, address } = req.body;
  db.run(
    'UPDATE users SET full_name = ?, address = ? WHERE id = ?',
    [full_name, address, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      
      // Log profile update
      const auditId = uuidv4();
      db.run(
        "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
        [auditId, req.user.id, 'update_profile', 'user', req.user.id, `Updated profile: ${full_name}, ${address || 'no address'}`],
        (err) => {
          if (err) console.error('Error logging profile update:', err);
        }
      );
      
      db.get('SELECT id, email, full_name, address, photo_url, is_admin, created_at FROM users WHERE id = ?', [req.user.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row);
      });
    }
  );
});

app.post('/api/profile/photo', authMiddleware, upload.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No photo uploaded' });
  const ext = path.extname(req.file.originalname);
  const fileName = `${req.user.id}_${Date.now()}${ext}`;
  const destPath = path.join(PHOTO_DIR, fileName);

  fs.rename(req.file.path, destPath, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    const photoUrl = `/storage/photos/${fileName}`;
    db.run('UPDATE users SET photo_url = ? WHERE id = ?', [photoUrl, req.user.id], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      
      // Log photo upload
      const auditId = uuidv4();
      db.run(
        "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
        [auditId, req.user.id, 'update_photo', 'user', req.user.id, `Uploaded new profile photo`],
        (err) => {
          if (err) console.error('Error logging photo upload:', err);
        }
      );
      
      res.json({ photo_url: photoUrl });
    });
  });
});

// Signup
app.post('/api/signup', async (req, res) => {
  const { email, password, full_name, address } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  const hashed = await bcrypt.hash(password, 10);
  const id = uuidv4();
  
  // Check if this is the first user (make them admin)
  db.get('SELECT COUNT(*) as count FROM users', [], async (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    const isFirstUser = row.count === 0;
    
    db.run(
      'INSERT INTO users (id, email, password, full_name, address, is_admin) VALUES (?, ?, ?, ?, ?, ?)',
      [id, email, hashed, full_name || null, address || null, isFirstUser ? 1 : 0],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });
        
        // Log user signup (log for audit - use user id as admin_id for client signups)
        const auditId = uuidv4();
        db.run(
          "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
          [auditId, id, 'user_signup', 'user', id, `New user signed up: ${email} (${full_name || 'No name'})`],
          (err) => {
            if (err) console.error('Error logging signup:', err);
          }
        );
        
        const user = { id, email, full_name, address, is_admin: isFirstUser ? 1 : 0 };
        const token = generateToken(user);
        res.json({ user, token, message: isFirstUser ? 'Welcome! You are the first admin user.' : 'Signup successful' });
      }
    );
  });
});

// Login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(400).json({ error: 'Invalid credentials' });
    const match = await bcrypt.compare(password, row.password);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });
    const user = { 
      id: row.id, 
      email: row.email, 
      full_name: row.full_name, 
      address: row.address,
      photo_url: row.photo_url,
      is_admin: row.is_admin 
    };
    const token = generateToken(user);

    // Log login
    const auditId = uuidv4();
    db.run(
      "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
      [auditId, row.id, 'user_login', 'user', row.id, `User logged in: ${row.email}`],
      (err) => {
        if (err) console.error('Error logging login:', err);
      }
    );

    res.json({ user, token });
  });
});

// Upload document (authenticated)
app.post('/api/upload', authMiddleware, upload.single('file'), (req, res) => {
  const file = req.file;
  const userId = req.user.id;
  if (!file) return res.status(400).json({ error: 'No file uploaded' });

  const userFolder = path.join(UPLOAD_DIR, userId);
  if (!fs.existsSync(userFolder)) fs.mkdirSync(userFolder, { recursive: true });

  const ext = path.extname(file.originalname);
  const destName = `${Date.now()}_${file.originalname}`;
  const destPath = path.join(userFolder, destName);

  fs.rename(file.path, destPath, (err) => {
    if (err) return res.status(500).json({ error: err.message });

    const docId = uuidv4();
    const stmt = db.prepare(
      'INSERT INTO documents (id, user_id, filename, file_path, file_size, file_type) VALUES (?, ?, ?, ?, ?, ?)'
    );
    stmt.run(docId, userId, file.originalname, destPath, file.size, file.mimetype, function (err) {
      if (err) return res.status(500).json({ error: err.message });
      
      // Log upload
      const auditId = uuidv4();
      db.run(
        "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
        [auditId, userId, 'upload_document', 'document', docId, `Uploaded document: ${file.originalname}`],
        (err) => {
          if (err) console.error('Error logging upload:', err);
        }
      );

      db.get('SELECT * FROM documents WHERE id = ?', [docId], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row);
      });
    });
  });
});

// List documents - admin sees all with user names, user sees own
app.get('/api/documents', authMiddleware, (req, res) => {
  const userId = req.user.id;
  const isAdmin = req.user.is_admin;
  if (isAdmin) {
    db.all(`
      SELECT d.*, u.full_name as user_name 
      FROM documents d 
      LEFT JOIN users u ON d.user_id = u.id 
      ORDER BY d.created_at DESC
    `, [], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  } else {
    db.all('SELECT * FROM documents WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  }
});

// Get a single document record
app.get('/api/documents/:id', authMiddleware, (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM documents WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Not found' });
    const isAdmin = req.user.is_admin;
    if (!isAdmin && row.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    res.json(row);
  });
});

// Download file
app.get('/api/documents/:id/download', authMiddleware, (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM documents WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Not found' });
    const isAdmin = req.user.is_admin;
    if (!isAdmin && row.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    
    // Log download
    const auditId = uuidv4();
    db.run(
      "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
      [auditId, req.user.id, 'download_document', 'document', id, `Downloaded document: ${row.filename}`],
      (err) => {
        if (err) console.error('Error logging download:', err);
      }
    );

    res.download(row.file_path, row.filename);
  });
});

// Update filename
app.put('/api/documents/:id', authMiddleware, (req, res) => {
  const id = req.params.id;
  const { filename } = req.body;
  if (!filename) return res.status(400).json({ error: 'filename required' });
  db.get('SELECT * FROM documents WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Not found' });
    const isAdmin = req.user.is_admin;
    if (!isAdmin && row.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    db.run('UPDATE documents SET filename = ? WHERE id = ?', [filename, id], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      
      // Log document update
      const auditId = uuidv4();
      db.run(
        "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
        [auditId, req.user.id, 'update_document', 'document', id, `Updated document: ${filename} (by ${req.user.email})`],
        (err) => {
          if (err) console.error('Error logging document update:', err);
        }
      );
      
      db.get('SELECT * FROM documents WHERE id = ?', [id], (err, updated) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(updated);
      });
    });
  });
});

// Delete document
app.delete('/api/documents/:id', authMiddleware, (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM documents WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Not found' });
    const isAdmin = req.user.is_admin;
    if (!isAdmin && row.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    // Delete file
    fs.unlink(row.file_path, (err) => {
      // ignore unlink errors, continue to delete db record
      db.run('DELETE FROM documents WHERE id = ?', [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        
        // Log audit for all deletes
        const auditId = uuidv4();
        db.run(
          "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
          [auditId, req.user.id, 'delete_document', 'document', id, `Deleted document: ${row.filename} (by ${req.user.email})`],
          () => res.json({ success: true })
        );
      });
    });
  });
});

// Public: Get all documents (visible to all users)
app.get('/api/public/documents', (req, res) => {
  db.all(`
    SELECT d.id, d.filename, d.file_size, d.file_type, d.uploaded_at, d.created_at, u.full_name as user_name, u.email as user_email
    FROM documents d 
    LEFT JOIN users u ON d.user_id = u.id 
    ORDER BY d.created_at DESC
  `, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

// Public: Download document (visible to all users)
app.get('/api/public/documents/:id/download', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM documents WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Not found' });
    
    // Log download in audit if user is authenticated
    const userId = req.user?.id;
    if (userId) {
      const auditId = uuidv4();
      db.run(
        "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
        [auditId, userId, 'download_document', 'document', id, `Downloaded document: ${row.filename}`],
        (err) => {
          if (err) console.error('Error logging download:', err);
        }
      );
    }

    res.download(row.file_path, row.filename);
  });
});

// Create a route to make a user admin (protected by existing admin)
app.post('/api/users/:id/make-admin', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const targetId = req.params.id;
  db.run('UPDATE users SET is_admin = 1 WHERE id = ?', [targetId], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    // Log audit
    const auditId = uuidv4();
    db.run(
      "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
      [auditId, req.user.id, 'promote_admin', 'user', targetId, `Promoted user ${targetId} to admin`],
      () => res.json({ success: true })
    );
  });
});

// Demote admin to regular user
app.post('/api/users/:id/remove-admin', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const targetId = req.params.id;
  db.run('UPDATE users SET is_admin = 0 WHERE id = ?', [targetId], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    const auditId = uuidv4();
    db.run(
      "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
      [auditId, req.user.id, 'demote_admin', 'user', targetId, `Demoted user ${targetId} from admin`],
      () => res.json({ success: true })
    );
  });
});

// List all users (admin only)
app.get('/api/users', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  db.all('SELECT id, email, full_name, is_admin, created_at FROM users ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Get single user details with documents, transactions, and courses (admin only)
app.get('/api/users/:id/details', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  
  const userId = req.params.id;
  
  // Get user info
  db.get('SELECT id, email, full_name, is_admin, created_at FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Get user documents
    db.all('SELECT id, filename, file_size, file_type, uploaded_at FROM documents WHERE user_id = ? ORDER BY uploaded_at DESC', [userId], (err, documents) => {
      if (err) console.error('Error fetching documents:', err);
      
      // Get user transactions
      db.all('SELECT id, transaction_type, amount, description, transaction_date FROM transactions WHERE user_id = ? ORDER BY transaction_date DESC', [userId], (err, transactions) => {
        if (err) console.error('Error fetching transactions:', err);
        
        // Get user course progress (completed courses)
        db.all(`
          SELECT c.id, c.title, c.description, up.progress, up.completed_at
          FROM user_progress up
          JOIN learning_courses c ON up.course_id = c.id
          WHERE up.user_id = ? AND up.completed_at IS NOT NULL
          ORDER BY up.completed_at DESC
        `, [userId], (err, completedCourses) => {
          if (err) console.error('Error fetching courses:', err);
          
          res.json({
            user,
            documents: documents || [],
            transactions: transactions || [],
            completedCourses: completedCourses || []
          });
        });
      });
    });
  });
});

// Delete user (admin only) - also delete their documents
app.delete('/api/users/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const targetId = req.params.id;
  
  // Get user's documents first
  db.all('SELECT * FROM documents WHERE user_id = ?', [targetId], (err, docs) => {
    if (err) return res.status(500).json({ error: err.message });
    
    // Delete files from filesystem
    docs.forEach(doc => {
      fs.unlink(doc.file_path, () => {});
    });
    
    // Delete user's documents from DB
    db.run('DELETE FROM documents WHERE user_id = ?', [targetId], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      
      // Delete user
      db.run('DELETE FROM users WHERE id = ?', [targetId], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        const auditId = uuidv4();
        db.run(
          "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
          [auditId, req.user.id, 'delete_user', 'user', targetId, `Deleted user ${targetId}`],
          () => res.json({ success: true })
        );
      });
    });
  });
});

// Get audit logs (admin only)
app.get('/api/audit-logs', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });

  // pagination params
  let limit = 100;
  if (req.query.limit) {
    const parsed = parseInt(req.query.limit, 10);
    if (isNaN(parsed) || parsed <= 0) return res.status(400).json({ error: 'limit must be a positive integer' });
    limit = Math.min(parsed, 200);
  }

  const cursor = req.query.cursor ? String(req.query.cursor) : null;
  const actionFilter = req.query.action ? String(req.query.action) : null;
  const adminEmail = req.query.admin_email ? String(req.query.admin_email) : null;
  const q = req.query.q ? String(req.query.q) : null;
  const since = req.query.since ? String(req.query.since) : null;
  const until = req.query.until ? String(req.query.until) : null;

  const whereClauses = [];
  const params = [];

  if (actionFilter) {
    whereClauses.push('a.action = ?');
    params.push(actionFilter);
  }
  if (adminEmail) {
    whereClauses.push('u.email = ?');
    params.push(adminEmail);
  }
  if (q) {
    whereClauses.push('(a.action LIKE ? OR a.details LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }
  if (since) {
    whereClauses.push('a.created_at >= ?');
    params.push(since);
  }
  if (until) {
    whereClauses.push('a.created_at <= ?');
    params.push(until);
  }

  // Cursor pagination: cursor encodes `${created_at}|${id}` in base64
  if (cursor) {
    try {
      const decoded = Buffer.from(cursor, 'base64').toString('utf8');
      const idx = decoded.indexOf('|');
      if (idx > 0) {
        const cursorCreatedAt = decoded.slice(0, idx);
        const cursorId = decoded.slice(idx + 1);
        whereClauses.push('(a.created_at < ? OR (a.created_at = ? AND a.id < ?))');
        params.push(cursorCreatedAt, cursorCreatedAt, cursorId);
      }
    } catch (e) {
      return res.status(400).json({ error: 'invalid cursor' });
    }
  }

  const whereSQL = whereClauses.length ? 'WHERE ' + whereClauses.join(' AND ') : '';

  const sql = `SELECT a.id, a.admin_id, u.email AS admin_email, u.full_name AS admin_full_name, a.action, a.target_type, a.target_id, a.details, a.created_at FROM audit_logs a LEFT JOIN users u ON a.admin_id = u.id ${whereSQL} ORDER BY a.created_at DESC, a.id DESC LIMIT ?`;

  db.all(sql, [...params, limit], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    let next_cursor = null;
    if (rows.length === limit) {
      const last = rows[rows.length - 1];
      next_cursor = Buffer.from(`${last.created_at}|${last.id}`).toString('base64');
    }
    res.json({ rows, next_cursor });
  });
});

// Health
app.get('/health', (req, res) => res.json({ ok: true }));

// Bootstrap endpoint - create first admin if no users exist
app.post('/api/bootstrap-admin', async (req, res) => {
  const { email, password, full_name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  
  // Check if any admin exists
  db.get('SELECT COUNT(*) as count FROM users WHERE is_admin = 1', [], async (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (row.count > 0) return res.status(400).json({ error: 'Admin already exists. Use /api/signup for new users.' });
    
    // Create first admin
    const hashed = await bcrypt.hash(password, 10);
    const id = uuidv4();
    db.run(
      'INSERT INTO users (id, email, password, full_name, is_admin) VALUES (?, ?, ?, ?, ?)',
      [id, email, hashed, full_name || null, 1],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });
        
        // Log bootstrap
        const auditId = uuidv4();
        db.run(
          "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
          [auditId, id, 'bootstrap_admin', 'user', id, `System bootstrapped with first admin: ${email}`],
          (err) => {
            if (err) console.error('Error logging bootstrap:', err);
          }
        );

        const user = { id, email, full_name, is_admin: 1 };
        const token = generateToken(user);
        res.json({ user, token, message: 'Admin account created successfully!' });
      }
    );
  });
});

// Google Search / News Proxy
app.get('/api/intelligence/search', async (req, res) => {
  const { q, when } = req.query;
  
  // Google News time ranges: h (hour), d (day), w (week), m (month)
  const whenParam = when ? `+when:${when}` : '';
  const searchUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}${whenParam}&hl=en-ZM&gl=ZM&ceid=ZM:en`;
  
  try {
    const feed = await parser.parseURL(searchUrl);
    const results = feed.items.map(item => ({
      title: item.title,
      link: item.link,
      source: item.source || 'Google Search',
      pubDate: item.pubDate,
      snippet: item.contentSnippet || item.content
    }));
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Proxy for Alpha Vantage Commodities
app.get('/api/commodities/alpha-vantage/:function', async (req, res) => {
  const { function: apiFunction } = req.params;
  const apiKey = req.query.api_key;
  try {
    const response = await axios.get(`https://www.alphavantage.co/query`, {
      params: { 
        function: apiFunction,
        apikey: apiKey 
      }
    });
    res.json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.message });
  }
});

// Proxy for commodities to avoid CORS issues
app.get('/api/commodities/:db/:ds', async (req, res) => {
  const { db, ds } = req.params;
  const apiKey = req.query.api_key;
  try {
    const response = await axios.get(`https://data.nasdaq.com/api/v3/datasets/${db}/${ds}/data.json`, {
      params: { api_key: apiKey, limit: 1 }
    });
    res.json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.message });
  }
});

// Proxy / Scraper for DailyMetalPrice widgets (prices.php)
app.get('/api/commodities/dailymetal', async (req, res) => {
  const { c = 'au,ag,cu', x = 'USD', u = 'lb' } = req.query;
  const url = `https://www.dailymetalprice.com/prices.php?c=${encodeURIComponent(c)}&x=${encodeURIComponent(x)}&u=${encodeURIComponent(u)}`;
  try {
    const response = await axios.get(url, { timeout: 10000 });
    const html = response.data;
    const $ = cheerio.load(html);

    // The prices.php output contains rows like: "Copper | $ 5.8554 lb | 01/09"
    const results = [];
    $('body').find('table, div').each((i, el) => {
      const text = $(el).text().trim();
      // crude regex to capture lines like: Name | $ 5.8554 unit | date
      const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
      lines.forEach(line => {
        const m = line.match(/^(?<name>[A-Za-z\s&]+)\s*\|\s*\$\s*(?<price>[0-9.,]+)\s*(?<unit>[^|\s]+)\s*\|\s*(?<date>[0-9\/.-]+)/);
        if (m && m.groups) {
          const name = m.groups.name.trim();
          const price = parseFloat(m.groups.price.replace(/,/g, ''));
          const unit = m.groups.unit.trim();
          const date = m.groups.date.trim();
          // derive symbol from name (basic mapping)
          const symbol = name.toLowerCase().includes('gold') ? 'au' : name.toLowerCase().includes('silver') ? 'ag' : name.toLowerCase().includes('copper') ? 'cu' : name.slice(0,2).toLowerCase();
          results.push({ symbol, name, price, unit, date });
        }
      });
    });

    // If simple parsing didn't work, fallback to searching for known lines
    if (results.length === 0) {
      const fallback = [];
      const matches = html.match(/>(Copper|Gold|Silver|Palladium|Platinum)\s*<|>(Copper|Gold|Silver|Palladium|Platinum)\s*\|\s*\$\s*[0-9.,]+/gi);
      // very rough fallback: try simpler regex across entire html
      const rowRegex = /(?:Copper|Gold|Silver|Palladium|Platinum)[^\$]*\$\s*([0-9.,]+)\s*([^<\|\s]+)/gi;
      let it;
      while ((it = rowRegex.exec(html)) !== null) {
        const nameMatch = html.slice(Math.max(0, it.index - 60), it.index + 20).match(/(Copper|Gold|Silver|Palladium|Platinum)/i);
        const name = nameMatch ? nameMatch[0] : 'Metal';
        const price = parseFloat(it[1].replace(/,/g, '')) || 0;
        fallback.push({ symbol: name.slice(0,2).toLowerCase(), name, price, unit: u, date: new Date().toISOString().split('T')[0] });
      }
      return res.json(fallback);
    }

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin signup endpoint - create admin with secret key (env-based)
const ADMIN_SIGNUP_SECRET = process.env.ADMIN_SIGNUP_SECRET || 'admin-secret-key';
app.post('/api/admin-signup', async (req, res) => {
  const { email, password, full_name, secret } = req.body;
  if (!email || !password || !secret) return res.status(400).json({ error: 'email, password, and secret required' });
  
  // Verify secret
  if (secret !== ADMIN_SIGNUP_SECRET) {
    return res.status(403).json({ error: 'Invalid admin secret key' });
  }
  
  // Hash password and create user with admin flag
  const hashed = await bcrypt.hash(password, 10);
  const id = uuidv4();
  db.run(
    'INSERT INTO users (id, email, password, full_name, is_admin) VALUES (?, ?, ?, ?, ?)',
    [id, email, hashed, full_name || null, 1],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      
      // Log admin signup
      const auditId = uuidv4();
      db.run(
        "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
        [auditId, id, 'admin_signup', 'user', id, `New admin signed up: ${email}`],
        (err) => {
          if (err) console.error('Error logging admin signup:', err);
        }
      );

      const user = { id, email, full_name, is_admin: 1 };
      const token = generateToken(user);
      res.json({ user, token, message: 'Admin account created successfully!' });
    }
  );
});

// ============ LEARNING MODULE ENDPOINTS ============

// Upload course thumbnail (admin only)
const LEARNING_DIR = path.join(STORAGE_DIR, 'learning');
if (!fs.existsSync(LEARNING_DIR)) fs.mkdirSync(LEARNING_DIR, { recursive: true });

const learningUpload = multer({
  dest: LEARNING_DIR,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images allowed.'));
    }
  }
});

app.post('/api/learning/upload-thumbnail', authMiddleware, learningUpload.single('file'), (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  if (!req.file) return res.status(400).json({ error: 'File required' });
  
  const ext = path.extname(req.file.originalname);
  const newFilename = `${uuidv4()}${ext}`;
  const newPath = path.join(LEARNING_DIR, newFilename);
  fs.renameSync(req.file.path, newPath);
  
  const fileUrl = `/api/learning/thumbnails/${newFilename}`;
  res.json({ url: fileUrl, filename: newFilename });
});

// Serve thumbnail images
app.get('/api/learning/thumbnails/:filename', (req, res) => {
  const filepath = path.join(LEARNING_DIR, req.params.filename);
  if (!fs.existsSync(filepath)) return res.status(404).json({ error: 'Not found' });
  res.sendFile(filepath);
});

// Create course (admin only)
app.post('/api/learning/courses', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { title, description, category, thumbnail_url } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const courseId = uuidv4();
  db.run(
    'INSERT INTO learning_courses (id, admin_id, title, description, category, thumbnail_url) VALUES (?, ?, ?, ?, ?, ?)',
    [courseId, req.user.id, title, description || null, category || null, thumbnail_url || null],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const auditId = uuidv4();
      db.run(
        "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
        [auditId, req.user.id, 'create_course', 'course', courseId, `Created course: ${title}`],
        () => res.json({ id: courseId, title, description, category, thumbnail_url })
      );
    }
  );
});

// Get all courses (public, anyone can view)
app.get('/api/learning/courses', (req, res) => {
  db.all(
    'SELECT id, admin_id, title, description, category, thumbnail_url, created_at FROM learning_courses ORDER BY created_at DESC',
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// Get single course with materials
app.get('/api/learning/courses/:id', (req, res) => {
  const courseId = req.params.id;
  db.get('SELECT * FROM learning_courses WHERE id = ?', [courseId], (err, course) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!course) return res.status(404).json({ error: 'Course not found' });
    
    db.all('SELECT id, type, title, content, file_url, order_index FROM learning_materials WHERE course_id = ? ORDER BY order_index ASC', [courseId], (err, materials) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ...course, materials: materials || [] });
    });
  });
});

// Update course (admin only)
app.put('/api/learning/courses/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const courseId = req.params.id;
  const { title, description, category, thumbnail_url } = req.body;
  db.run(
    'UPDATE learning_courses SET title = ?, description = ?, category = ?, thumbnail_url = ?, updated_at = datetime("now") WHERE id = ?',
    [title, description || null, category || null, thumbnail_url || null, courseId],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const auditId = uuidv4();
      db.run(
        "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
        [auditId, req.user.id, 'update_course', 'course', courseId, `Updated course: ${title}`],
        () => res.json({ success: true })
      );
    }
  );
});

// Delete course (admin only)
app.delete('/api/learning/courses/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const courseId = req.params.id;
  
  // Delete materials first
  db.run('DELETE FROM learning_materials WHERE course_id = ?', [courseId], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    
    // Delete user progress
    db.run('DELETE FROM user_progress WHERE course_id = ?', [courseId], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      
      // Delete course
      db.run('DELETE FROM learning_courses WHERE id = ?', [courseId], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        const auditId = uuidv4();
        db.run(
          "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
          [auditId, req.user.id, 'delete_course', 'course', courseId, `Deleted course`],
          () => res.json({ success: true })
        );
      });
    });
  });
});

// Add material to course (admin only)
app.post('/api/learning/courses/:id/materials', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const courseId = req.params.id;
  const { type, title, content, file_url, order_index } = req.body;
  if (!type || !title) return res.status(400).json({ error: 'type and title required' });
  
  const materialId = uuidv4();
  db.run(
    'INSERT INTO learning_materials (id, course_id, type, title, content, file_url, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [materialId, courseId, type, title, content || null, file_url || null, order_index || 0],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      
      const auditId = uuidv4();
      db.run(
        "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
        [auditId, req.user.id, 'add_material', 'material', materialId, `Added material: ${title} to course ${courseId}`],
        () => res.json({ id: materialId, type, title, content, file_url, order_index })
      );
    }
  );
});

// Update material
app.put('/api/learning/materials/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const materialId = req.params.id;
  const { type, title, content, file_url, order_index } = req.body;
  db.run(
    'UPDATE learning_materials SET type = ?, title = ?, content = ?, file_url = ?, order_index = ? WHERE id = ?',
    [type, title, content || null, file_url || null, order_index || 0, materialId],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      
      const auditId = uuidv4();
      db.run(
        "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
        [auditId, req.user.id, 'update_material', 'material', materialId, `Updated material: ${title}`],
        () => res.json({ success: true })
      );
    }
  );
});

// Delete material
app.delete('/api/learning/materials/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const materialId = req.params.id;
  db.run('DELETE FROM learning_materials WHERE id = ?', [materialId], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    
    const auditId = uuidv4();
    db.run(
      "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
      [auditId, req.user.id, 'delete_material', 'material', materialId, `Deleted material`],
      () => res.json({ success: true })
    );
  });
});

// Get user progress on course
app.get('/api/learning/courses/:id/progress', authMiddleware, (req, res) => {
  const courseId = req.params.id;
  const userId = req.user.id;
  db.get(
    'SELECT * FROM user_progress WHERE user_id = ? AND course_id = ?',
    [userId, courseId],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(row || { user_id: userId, course_id: courseId, completed_materials: '[]', progress_percent: 0 });
    }
  );
});

// Update user progress
app.post('/api/learning/courses/:id/progress', authMiddleware, (req, res) => {
  const courseId = req.params.id;
  const userId = req.user.id;
  const { completed_material_id } = req.body;
  
  // Get existing progress
  db.get('SELECT * FROM user_progress WHERE user_id = ? AND course_id = ?', [userId, courseId], (err, progress) => {
    let completed = [];
    if (progress) {
      try {
        completed = JSON.parse(progress.completed_materials);
      } catch (e) {
        completed = [];
      }
    }
    
    // Add material if not already completed
    if (!completed.includes(completed_material_id)) {
      completed.push(completed_material_id);
    }
    
    // Get total materials in course
    db.get('SELECT COUNT(*) as count FROM learning_materials WHERE course_id = ?', [courseId], (err, countRow) => {
      const totalMaterials = countRow.count;
      const progressPercent = totalMaterials > 0 ? Math.round((completed.length / totalMaterials) * 100) : 0;
      
      const progressId = progress ? progress.id : uuidv4();
      const query = progress
        ? 'UPDATE user_progress SET completed_materials = ?, progress_percent = ?, updated_at = datetime("now") WHERE id = ?'
        : 'INSERT INTO user_progress (id, user_id, course_id, completed_materials, progress_percent) VALUES (?, ?, ?, ?, ?)';
      
      const params = progress
        ? [JSON.stringify(completed), progressPercent, progressId]
        : [progressId, userId, courseId, JSON.stringify(completed), progressPercent];
      
      db.run(query, params, (err) => {
        if (err) return res.status(500).json({ error: err.message });
        
        // Log course progress update
        const auditId = uuidv4();
        db.run(
          "INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))",
          [auditId, userId, 'complete_material', 'course_material', completed_material_id, `Completed material (${progressPercent}% course progress)`],
          (err) => {
            if (err) console.error('Error logging progress:', err);
          }
        );
        
        res.json({ completed_materials: completed, progress_percent: progressPercent });
      });
    });
  });
});

// ============ FINANCES ENDPOINTS ============

// Investment Services
app.post('/api/finances/investment-services', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { name, service_type, description, minimum_amount, expected_return, duration } = req.body;
  if (!name || !service_type) return res.status(400).json({ error: 'name and service_type required' });
  
  const id = uuidv4();
  db.run(
    'INSERT INTO investment_services (id, admin_id, name, service_type, description, minimum_amount, expected_return, duration) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, req.user.id, name, service_type, description, minimum_amount || 0, expected_return, duration],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const auditId = uuidv4();
      db.run("INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))", [auditId, req.user.id, 'create_investment', 'service', id, `Created investment service: ${name}`], () => {});
      res.json({ id, name, service_type, description, minimum_amount, expected_return, duration });
    }
  );
});

app.get('/api/finances/investment-services', (req, res) => {
  db.all('SELECT * FROM investment_services WHERE status = "active" ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.put('/api/finances/investment-services/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { name, service_type, description, minimum_amount, expected_return, duration } = req.body;
  db.run(
    'UPDATE investment_services SET name = ?, service_type = ?, description = ?, minimum_amount = ?, expected_return = ?, duration = ?, updated_at = datetime("now") WHERE id = ?',
    [name, service_type, description, minimum_amount, expected_return, duration, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

app.delete('/api/finances/investment-services/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  db.run('UPDATE investment_services SET status = "inactive", updated_at = datetime("now") WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Mutual Funds
app.post('/api/finances/mutual-funds', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { name, risk_level, current_value, annual_return, description, allocation } = req.body;
  if (!name || !risk_level) return res.status(400).json({ error: 'name and risk_level required' });
  
  const id = uuidv4();
  db.run(
    'INSERT INTO mutual_funds (id, admin_id, name, risk_level, current_value, annual_return, description, allocation) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, req.user.id, name, risk_level, current_value || 0, annual_return || 0, description, allocation],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const auditId = uuidv4();
      db.run("INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))", [auditId, req.user.id, 'create_mutual_fund', 'fund', id, `Created mutual fund: ${name}`], () => {});
      res.json({ id, name, risk_level, current_value, annual_return, description, allocation });
    }
  );
});

app.get('/api/finances/mutual-funds', (req, res) => {
  db.all('SELECT * FROM mutual_funds WHERE status = "active" ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.put('/api/finances/mutual-funds/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { name, risk_level, current_value, annual_return, description, allocation } = req.body;
  db.run(
    'UPDATE mutual_funds SET name = ?, risk_level = ?, current_value = ?, annual_return = ?, description = ?, allocation = ?, updated_at = datetime("now") WHERE id = ?',
    [name, risk_level, current_value, annual_return, description, allocation, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

app.delete('/api/finances/mutual-funds/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  db.run('UPDATE mutual_funds SET status = "inactive", updated_at = datetime("now") WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Loans
app.post('/api/finances/loans', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { loan_type, minimum_amount, maximum_amount, interest_rate, repayment_period, description } = req.body;
  if (!loan_type) return res.status(400).json({ error: 'loan_type required' });
  
  const id = uuidv4();
  db.run(
    'INSERT INTO loans (id, admin_id, loan_type, minimum_amount, maximum_amount, interest_rate, repayment_period, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, req.user.id, loan_type, minimum_amount || 0, maximum_amount || 0, interest_rate || 0, repayment_period, description],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const auditId = uuidv4();
      db.run("INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))", [auditId, req.user.id, 'create_loan', 'loan', id, `Created loan type: ${loan_type}`], () => {});
      res.json({ id, loan_type, minimum_amount, maximum_amount, interest_rate, repayment_period, description });
    }
  );
});

app.get('/api/finances/loans', (req, res) => {
  db.all('SELECT * FROM loans WHERE status = "active" ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.put('/api/finances/loans/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { loan_type, minimum_amount, maximum_amount, interest_rate, repayment_period, description } = req.body;
  db.run(
    'UPDATE loans SET loan_type = ?, minimum_amount = ?, maximum_amount = ?, interest_rate = ?, repayment_period = ?, description = ?, updated_at = datetime("now") WHERE id = ?',
    [loan_type, minimum_amount, maximum_amount, interest_rate, repayment_period, description, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

app.delete('/api/finances/loans/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  db.run('UPDATE loans SET status = "inactive", updated_at = datetime("now") WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Savings Plans
app.post('/api/finances/savings-plans', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { name, plan_type, interest_rate, minimum_deposit, tenor, benefits } = req.body;
  if (!name || !plan_type) return res.status(400).json({ error: 'name and plan_type required' });
  
  const id = uuidv4();
  db.run(
    'INSERT INTO savings_plans (id, admin_id, name, plan_type, interest_rate, minimum_deposit, tenor, benefits) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, req.user.id, name, plan_type, interest_rate || 0, minimum_deposit || 0, tenor, benefits],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const auditId = uuidv4();
      db.run("INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))", [auditId, req.user.id, 'create_savings_plan', 'plan', id, `Created savings plan: ${name}`], () => {});
      res.json({ id, name, plan_type, interest_rate, minimum_deposit, tenor, benefits });
    }
  );
});

app.get('/api/finances/savings-plans', (req, res) => {
  db.all('SELECT * FROM savings_plans WHERE status = "active" ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.put('/api/finances/savings-plans/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { name, plan_type, interest_rate, minimum_deposit, tenor, benefits } = req.body;
  db.run(
    'UPDATE savings_plans SET name = ?, plan_type = ?, interest_rate = ?, minimum_deposit = ?, tenor = ?, benefits = ?, updated_at = datetime("now") WHERE id = ?',
    [name, plan_type, interest_rate, minimum_deposit, tenor, benefits, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

app.delete('/api/finances/savings-plans/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  db.run('UPDATE savings_plans SET status = "inactive", updated_at = datetime("now") WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Transactions
app.post('/api/finances/transactions', authMiddleware, (req, res) => {
  const { transaction_type, service_id, amount, currency, notes } = req.body;
  if (!transaction_type || !amount) return res.status(400).json({ error: 'transaction_type and amount required' });
  
  const id = uuidv4();
  db.run(
    'INSERT INTO transactions (id, user_id, transaction_type, service_id, amount, currency, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [id, req.user.id, transaction_type, service_id || null, amount, currency || 'USD', notes],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id, transaction_type, amount, currency, status: 'pending' });
    }
  );
});

app.get('/api/finances/transactions', authMiddleware, (req, res) => {
  const query = req.user.is_admin ? 'SELECT * FROM transactions ORDER BY created_at DESC' : 'SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC';
  const params = req.user.is_admin ? [] : [req.user.id];
  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.put('/api/finances/transactions/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { status, notes } = req.body;
  db.run(
    'UPDATE transactions SET status = ?, notes = ?, updated_at = datetime("now") WHERE id = ?',
    [status, notes, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

// CLIENT USER FINANCE ENDPOINTS

// User Investments
app.post('/api/user/investments', authMiddleware, (req, res) => {
  const { investment_service_id, name, service_type, amount_invested, expected_return, duration_months } = req.body;
  if (!investment_service_id || !amount_invested) return res.status(400).json({ error: 'investment_service_id and amount_invested required' });
  
  const id = uuidv4();
  const maturity_date = new Date();
  maturity_date.setMonth(maturity_date.getMonth() + (duration_months || 12));
  
  db.run(
    'INSERT INTO user_investments (id, user_id, investment_service_id, name, service_type, amount_invested, expected_return, duration_months, maturity_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, req.user.id, investment_service_id, name, service_type, amount_invested, expected_return || 0, duration_months || 12, maturity_date.toISOString()],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      // create a corresponding transaction record
      const txId = uuidv4();
      db.run(
        'INSERT INTO transactions (id, user_id, transaction_type, service_id, amount, currency, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [txId, req.user.id, 'investment', id, amount_invested, 'USD', `Investment application ${id}`, 'pending'],
        () => {
          res.json({ id, message: 'Investment created successfully', transaction_id: txId });
        }
      );
    }
  );
});

app.get('/api/user/investments', authMiddleware, (req, res) => {
  db.all('SELECT * FROM user_investments WHERE user_id = ? ORDER BY created_at DESC', [req.user.id], (err, rows) => {
    if (err) {
      console.error('Error fetching user investments:', err);
      return res.status(200).json([]);
    }
    res.json(rows || []);
  });
});

app.get('/api/user/investments/:id', authMiddleware, (req, res) => {
  db.get('SELECT * FROM user_investments WHERE id = ? AND user_id = ?', [req.params.id, req.user.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Investment not found' });
    res.json(row);
  });
});

// User Mutual Funds
app.post('/api/user/mutual-funds', authMiddleware, (req, res) => {
  const { mutual_fund_id, fund_name, shares_held, purchase_price, current_value, annual_return } = req.body;
  if (!mutual_fund_id || !shares_held || !purchase_price) return res.status(400).json({ error: 'mutual_fund_id, shares_held, purchase_price required' });
  
  const id = uuidv4();
  db.run(
    'INSERT INTO user_mutual_funds (id, user_id, mutual_fund_id, fund_name, shares_held, purchase_price, current_value, annual_return) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, req.user.id, mutual_fund_id, fund_name, shares_held, purchase_price, current_value || shares_held * purchase_price, annual_return || 0],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const txId = uuidv4();
      const amount = current_value || (shares_held * purchase_price);
      db.run(
        'INSERT INTO transactions (id, user_id, transaction_type, service_id, amount, currency, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [txId, req.user.id, 'mutual_fund', id, amount, 'USD', `Mutual fund application ${id}`, 'pending'],
        () => {
          res.json({ id, message: 'Mutual fund added successfully', transaction_id: txId });
        }
      );
    }
  );
});

app.get('/api/user/mutual-funds', authMiddleware, (req, res) => {
  db.all('SELECT * FROM user_mutual_funds WHERE user_id = ? ORDER BY created_at DESC', [req.user.id], (err, rows) => {
    if (err) {
      console.error('Error fetching user mutual funds:', err);
      return res.status(200).json([]);
    }
    res.json(rows || []);
  });
});

// User Loans
app.post('/api/user/loans', authMiddleware, (req, res) => {
  const { loan_id, loan_type, principal_amount, interest_rate, repayment_period_months, monthly_payment } = req.body;
  if (!loan_id || !principal_amount || !repayment_period_months) return res.status(400).json({ error: 'loan_id, principal_amount, repayment_period_months required' });
  
  const id = uuidv4();
  const maturity_date = new Date();
  maturity_date.setMonth(maturity_date.getMonth() + repayment_period_months);
  
  db.run(
    'INSERT INTO user_loans (id, user_id, loan_id, loan_type, principal_amount, interest_rate, repayment_period_months, monthly_payment, maturity_date, remaining_balance) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, req.user.id, loan_id, loan_type, principal_amount, interest_rate || 0, repayment_period_months, monthly_payment || 0, maturity_date.toISOString(), principal_amount],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const txId = uuidv4();
      db.run(
        'INSERT INTO transactions (id, user_id, transaction_type, service_id, amount, currency, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [txId, req.user.id, 'loan', id, principal_amount, 'USD', `Loan application ${id}`, 'pending'],
        () => {
          res.json({ id, message: 'Loan added successfully', transaction_id: txId });
        }
      );
    }
  );
});

app.get('/api/user/loans', authMiddleware, (req, res) => {
  db.all('SELECT * FROM user_loans WHERE user_id = ? ORDER BY created_at DESC', [req.user.id], (err, rows) => {
    if (err) {
      console.error('Error fetching user loans:', err);
      return res.status(200).json([]);
    }
    res.json(rows || []);
  });
});

// User Savings Plans
app.post('/api/user/savings-plans', authMiddleware, (req, res) => {
  const { savings_plan_id, plan_name, plan_type, principal_amount, interest_rate, tenor_months } = req.body;
  if (!savings_plan_id || !principal_amount || !tenor_months) return res.status(400).json({ error: 'savings_plan_id, principal_amount, tenor_months required' });
  
  const id = uuidv4();
  const maturity_date = new Date();
  maturity_date.setMonth(maturity_date.getMonth() + tenor_months);
  
  // Calculate expected value with compound interest
  const expectedValue = principal_amount * Math.pow(1 + (interest_rate || 0) / 100 / 12, tenor_months);
  
  db.run(
    'INSERT INTO user_savings_plans (id, user_id, savings_plan_id, plan_name, plan_type, principal_amount, interest_rate, tenor_months, maturity_date, expected_value, current_balance) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, req.user.id, savings_plan_id, plan_name, plan_type, principal_amount, interest_rate || 0, tenor_months, maturity_date.toISOString(), expectedValue, principal_amount],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const txId = uuidv4();
      db.run(
        'INSERT INTO transactions (id, user_id, transaction_type, service_id, amount, currency, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [txId, req.user.id, 'savings_plan', id, principal_amount, 'USD', `Savings plan application ${id}`, 'pending'],
        () => {
          res.json({ id, message: 'Savings plan added successfully', transaction_id: txId });
        }
      );
    }
  );
});

app.get('/api/user/savings-plans', authMiddleware, (req, res) => {
  db.all('SELECT * FROM user_savings_plans WHERE user_id = ? ORDER BY created_at DESC', [req.user.id], (err, rows) => {
    if (err) {
      console.error('Error fetching user savings plans:', err);
      return res.status(200).json([]);
    }
    res.json(rows || []);
  });
});

// Get user financial summary
app.get('/api/user/financial-summary', authMiddleware, (req, res) => {
  const summary = {};
  
  db.all('SELECT SUM(amount_invested) as total_invested, COUNT(*) as count FROM user_investments WHERE user_id = ? AND approval_status = "approved"', [req.user.id], (err, invRows) => {
    if (err) console.error('Error fetching investments summary:', err);
    if (invRows && invRows[0]) summary.investments = invRows[0];
    
    db.all('SELECT SUM(current_value) as total_value, COUNT(*) as count FROM user_mutual_funds WHERE user_id = ? AND approval_status = "approved"', [req.user.id], (err, fundRows) => {
      if (err) console.error('Error fetching funds summary:', err);
      if (fundRows && fundRows[0]) summary.mutual_funds = fundRows[0];
      
      db.all('SELECT SUM(principal_amount) as total_borrowed, SUM(remaining_balance) as total_outstanding, COUNT(*) as count FROM user_loans WHERE user_id = ? AND approval_status = "approved"', [req.user.id], (err, loanRows) => {
        if (err) console.error('Error fetching loans summary:', err);
        if (loanRows && loanRows[0]) summary.loans = loanRows[0];
        
        db.all('SELECT SUM(principal_amount) as total_saved, SUM(expected_value) as total_expected, COUNT(*) as count FROM user_savings_plans WHERE user_id = ? AND approval_status = "approved"', [req.user.id], (err, savingsRows) => {
          if (err) console.error('Error fetching savings summary:', err);
          if (savingsRows && savingsRows[0]) summary.savings = savingsRows[0];
          
          res.json(summary);
        });
      });
    });
  });
});

// ADMIN APPROVAL ENDPOINTS

// Get all pending applications
app.get('/api/admin/applications/pending', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  
  const applications = [];
  let completed = 0;
  
  db.all(`SELECT ui.*, u.email, u.full_name FROM user_investments ui 
          JOIN users u ON ui.user_id = u.id 
          WHERE ui.approval_status = 'pending' ORDER BY ui.created_at DESC`, [], (err, investments) => {
    if (investments) applications.push(...investments.map(i => ({ ...i, type: 'investment' })));
    completed++;
    
    if (completed === 4) return res.json(applications);
    
    db.all(`SELECT umf.*, u.email, u.full_name FROM user_mutual_funds umf 
            JOIN users u ON umf.user_id = u.id 
            WHERE umf.approval_status = 'pending' ORDER BY umf.created_at DESC`, [], (err, funds) => {
      if (funds) applications.push(...funds.map(f => ({ ...f, type: 'mutual_fund' })));
      completed++;
      
      if (completed === 4) return res.json(applications);
      
      db.all(`SELECT ul.*, u.email, u.full_name FROM user_loans ul 
              JOIN users u ON ul.user_id = u.id 
              WHERE ul.approval_status = 'pending' ORDER BY ul.created_at DESC`, [], (err, loans) => {
        if (loans) applications.push(...loans.map(l => ({ ...l, type: 'loan' })));
        completed++;
        
        if (completed === 4) return res.json(applications);
        
        db.all(`SELECT usp.*, u.email, u.full_name FROM user_savings_plans usp 
                JOIN users u ON usp.user_id = u.id 
                WHERE usp.approval_status = 'pending' ORDER BY usp.created_at DESC`, [], (err, savings) => {
          if (savings) applications.push(...savings.map(s => ({ ...s, type: 'savings_plan' })));
          res.json(applications);
        });
      });
    });
  });
});

// Approve an application
app.post('/api/admin/applications/:type/:id/approve', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  
  const { type, id } = req.params;
  const tableMap = {
    investment: 'user_investments',
    mutual_fund: 'user_mutual_funds',
    loan: 'user_loans',
    savings_plan: 'user_savings_plans'
  };
  
  const table = tableMap[type];
  if (!table) return res.status(400).json({ error: 'Invalid application type' });
  
  db.run(
    `UPDATE ${table} SET approval_status = 'approved', approved_by = ?, approval_date = datetime('now') WHERE id = ?`,
    [req.user.id, id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      // mark related transaction(s) as approved
      db.run(
        'UPDATE transactions SET status = ? WHERE service_id = ? AND transaction_type = ? AND status = ?',
        ['approved', id, type, 'pending'],
        () => {
          res.json({ success: true, message: `${type} approved successfully` });
        }
      );
    }
  );
});

// Reject an application
app.post('/api/admin/applications/:type/:id/reject', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  
  const { type, id } = req.params;
  const { reason } = req.body;
  
  const tableMap = {
    investment: 'user_investments',
    mutual_fund: 'user_mutual_funds',
    loan: 'user_loans',
    savings_plan: 'user_savings_plans'
  };
  
  const table = tableMap[type];
  if (!table) return res.status(400).json({ error: 'Invalid application type' });
  
  db.run(
    `UPDATE ${table} SET approval_status = 'rejected', approved_by = ?, approval_date = datetime('now'), rejection_reason = ? WHERE id = ?`,
    [req.user.id, reason || 'No reason provided', id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      // mark related transactions as rejected
      db.run(
        'UPDATE transactions SET status = ? WHERE service_id = ? AND transaction_type = ? AND status = ?',
        ['rejected', id, type, 'pending'],
        () => {
          res.json({ success: true, message: `${type} rejected` });
        }
      );
    }
  );
});

// Get all client applications (admin view all clients)
app.get('/api/admin/client/:userId/applications', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  
  const { userId } = req.params;
  const applications = [];
  let completed = 0;
  
  db.all('SELECT * FROM user_investments WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, investments) => {
    if (investments) applications.push(...investments.map(i => ({ ...i, type: 'investment' })));
    completed++;
    
    if (completed === 4) return res.json(applications);
    
    db.all('SELECT * FROM user_mutual_funds WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, funds) => {
      if (funds) applications.push(...funds.map(f => ({ ...f, type: 'mutual_fund' })));
      completed++;
      
      if (completed === 4) return res.json(applications);
      
      db.all('SELECT * FROM user_loans WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, loans) => {
        if (loans) applications.push(...loans.map(l => ({ ...l, type: 'loan' })));
        completed++;
        
        if (completed === 4) return res.json(applications);
        
        db.all('SELECT * FROM user_savings_plans WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, savings) => {
          if (savings) applications.push(...savings.map(s => ({ ...s, type: 'savings_plan' })));
          res.json(applications);
        });
      });
    });
  });
});

// Get user's pending applications across all product types
app.get('/api/user/applications/pending', authMiddleware, (req, res) => {
  const userId = req.user.id;
  
  db.all(
    'SELECT id, name, service_type, amount_invested, approval_status, created_at FROM user_investments WHERE user_id = ? AND approval_status = ?',
    [userId, 'pending'],
    (err, investments) => {
      if (err) return res.status(500).json({ error: err.message });
      
      db.all(
        'SELECT id, fund_name, shares_held, approval_status, created_at FROM user_mutual_funds WHERE user_id = ? AND approval_status = ?',
        [userId, 'pending'],
        (err, funds) => {
          if (err) return res.status(500).json({ error: err.message });
          
          db.all(
            'SELECT id, loan_type, principal_amount, approval_status, created_at FROM user_loans WHERE user_id = ? AND approval_status = ?',
            [userId, 'pending'],
            (err, loans) => {
              if (err) return res.status(500).json({ error: err.message });
              
              db.all(
                'SELECT id, plan_name, principal_amount, approval_status, created_at FROM user_savings_plans WHERE user_id = ? AND approval_status = ?',
                [userId, 'pending'],
                (err, savings) => {
                  if (err) return res.status(500).json({ error: err.message });
                  
                  const applications = [];
                  if (investments) applications.push(...investments.map(i => ({ ...i, type: 'investment' })));
                  if (funds) applications.push(...funds.map(f => ({ ...f, type: 'mutual_fund' })));
                  if (loans) applications.push(...loans.map(l => ({ ...l, type: 'loan' })));
                  if (savings) applications.push(...savings.map(s => ({ ...s, type: 'savings_plan' })));
                  
                  res.json(applications);
                }
              );
            }
          );
        }
      );
    }
  );
});

// Get user's all applications (pending, approved, rejected) across all product types
app.get('/api/user/applications', authMiddleware, (req, res) => {
  const userId = req.user.id;
  
  db.all(
    'SELECT id, name, service_type, amount_invested, approval_status, created_at FROM user_investments WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
    (err, investments) => {
      if (err) return res.status(500).json({ error: err.message });
      
      db.all(
        'SELECT id, fund_name, shares_held, approval_status, created_at FROM user_mutual_funds WHERE user_id = ? ORDER BY created_at DESC',
        [userId],
        (err, funds) => {
          if (err) return res.status(500).json({ error: err.message });
          
          db.all(
            'SELECT id, loan_type, principal_amount, approval_status, created_at FROM user_loans WHERE user_id = ? ORDER BY created_at DESC',
            [userId],
            (err, loans) => {
              if (err) return res.status(500).json({ error: err.message });
              
              db.all(
                'SELECT id, plan_name, principal_amount, approval_status, created_at FROM user_savings_plans WHERE user_id = ? ORDER BY created_at DESC',
                [userId],
                (err, savings) => {
                  if (err) return res.status(500).json({ error: err.message });
                  
                  const applications = [];
                  if (investments) applications.push(...investments.map(i => ({ ...i, type: 'investment' })));
                  if (funds) applications.push(...funds.map(f => ({ ...f, type: 'mutual_fund' })));
                  if (loans) applications.push(...loans.map(l => ({ ...l, type: 'loan' })));
                  if (savings) applications.push(...savings.map(s => ({ ...s, type: 'savings_plan' })));
                  
                  res.json(applications.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
                }
              );
            }
          );
        }
      );
    }
  );
});

// Get all users for admin client management
app.get('/api/admin/clients', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  
  db.all('SELECT id, email, full_name, created_at FROM users WHERE is_admin = 0 ORDER BY full_name', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

// Admin: create a user-level mutual fund application for a specific client
app.post('/api/admin/client/:userId/mutual-funds', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { userId } = req.params;
  const { mutual_fund_id, fund_name, shares_held, purchase_price, current_value, annual_return, approval_status } = req.body;
  if (!mutual_fund_id || !shares_held || !purchase_price) return res.status(400).json({ error: 'mutual_fund_id, shares_held, purchase_price required' });

  const id = uuidv4();
  const status = approval_status || 'pending';
  db.run(
    'INSERT INTO user_mutual_funds (id, user_id, mutual_fund_id, fund_name, shares_held, purchase_price, current_value, annual_return, approval_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, userId, mutual_fund_id, fund_name, shares_held, purchase_price, current_value || shares_held * purchase_price, annual_return || 0, status],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const auditId = uuidv4();
      db.run("INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))", [auditId, req.user.id, 'admin_create_user_mutual_fund', 'user_mutual_fund', id, `Admin ${req.user.id} created mutual fund for user ${userId}: ${fund_name}`], () => {});
      res.json({ id, message: 'Mutual fund application created for user' });
    }
  );
});

// Admin: create a user-level savings plan application for a specific client
app.post('/api/admin/client/:userId/savings-plans', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { userId } = req.params;
  const { savings_plan_id, plan_name, plan_type, principal_amount, interest_rate, tenor_months, approval_status } = req.body;
  if (!savings_plan_id || !principal_amount || !tenor_months) return res.status(400).json({ error: 'savings_plan_id, principal_amount, tenor_months required' });

  const id = uuidv4();
  const maturity_date = new Date();
  maturity_date.setMonth(maturity_date.getMonth() + tenor_months);
  const expectedValue = principal_amount * Math.pow(1 + (interest_rate || 0) / 100 / 12, tenor_months);
  const status = approval_status || 'pending';

  db.run(
    'INSERT INTO user_savings_plans (id, user_id, savings_plan_id, plan_name, plan_type, principal_amount, interest_rate, tenor_months, maturity_date, expected_value, current_balance, approval_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, userId, savings_plan_id, plan_name, plan_type, principal_amount, interest_rate || 0, tenor_months, maturity_date.toISOString(), expectedValue, principal_amount, status],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const auditId = uuidv4();
      db.run("INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))", [auditId, req.user.id, 'admin_create_user_savings', 'user_savings_plan', id, `Admin ${req.user.id} created savings plan for user ${userId}: ${plan_name}`], () => {});
      res.json({ id, message: 'Savings plan application created for user' });
    }
  );
});

// Admin: create a user-level investment application for a specific client
app.post('/api/admin/client/:userId/investments', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { userId } = req.params;
  const { investment_service_id, name, service_type, amount_invested, expected_return, duration_months, approval_status } = req.body;
  if (!investment_service_id || !amount_invested) return res.status(400).json({ error: 'investment_service_id and amount_invested required' });

  const id = uuidv4();
  const maturity_date = new Date();
  maturity_date.setMonth(maturity_date.getMonth() + (duration_months || 12));
  const status = approval_status || 'pending';

  db.run(
    'INSERT INTO user_investments (id, user_id, investment_service_id, name, service_type, amount_invested, expected_return, duration_months, maturity_date, approval_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, userId, investment_service_id, name, service_type, amount_invested, expected_return || 0, duration_months || 12, maturity_date.toISOString(), status],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const auditId = uuidv4();
      db.run("INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))", [auditId, req.user.id, 'admin_create_user_investment', 'user_investment', id, `Admin ${req.user.id} created investment for user ${userId}: ${name}`], () => {});
      res.json({ id, message: 'Investment application created for user' });
    }
  );
});

// Admin: create a user-level loan application for a specific client
app.post('/api/admin/client/:userId/loans', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { userId } = req.params;
  const { loan_id, loan_type, principal_amount, interest_rate, repayment_period_months, monthly_payment, approval_status } = req.body;
  if (!loan_id || !principal_amount || !repayment_period_months) return res.status(400).json({ error: 'loan_id, principal_amount, repayment_period_months required' });

  const id = uuidv4();
  const maturity_date = new Date();
  maturity_date.setMonth(maturity_date.getMonth() + repayment_period_months);
  const status = approval_status || 'pending';

  db.run(
    'INSERT INTO user_loans (id, user_id, loan_id, loan_type, principal_amount, interest_rate, repayment_period_months, monthly_payment, maturity_date, remaining_balance, approval_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, userId, loan_id, loan_type, principal_amount, interest_rate || 0, repayment_period_months, monthly_payment || 0, maturity_date.toISOString(), principal_amount, status],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const auditId = uuidv4();
      db.run("INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'))", [auditId, req.user.id, 'admin_create_user_loan', 'user_loan', id, `Admin ${req.user.id} created loan for user ${userId}: ${loan_type}`], () => {});
      res.json({ id, message: 'Loan application created for user' });
    }
  );
});

// Admin: Edit a user application
app.put('/api/admin/applications/:type/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { type, id } = req.params;
  const updates = req.body;
  
  const tableMap = {
    investment: 'user_investments',
    mutual_fund: 'user_mutual_funds',
    loan: 'user_loans',
    savings_plan: 'user_savings_plans'
  };
  const table = tableMap[type];
  if (!table) return res.status(400).json({ error: 'Invalid application type' });

  // Dynamically build the update query
  const fields = [];
  const values = [];
  for (const [key, value] of Object.entries(updates)) {
    if (['id', 'user_id', 'created_at', 'updated_at'].includes(key)) continue;
    fields.push(`${key} = ?`);
    values.push(value);
  }
  
  if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });
  
  fields.push('updated_at = datetime("now")');
  values.push(id);
  
  db.run(`UPDATE ${table} SET ${fields.join(', ')} WHERE id = ?`, values, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Application updated successfully' });
  });
});

// Admin: Delete a user application
app.delete('/api/admin/applications/:type/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { type, id } = req.params;
  
  const tableMap = {
    investment: 'user_investments',
    mutual_fund: 'user_mutual_funds',
    loan: 'user_loans',
    savings_plan: 'user_savings_plans'
  };
  const table = tableMap[type];
  if (!table) return res.status(400).json({ error: 'Invalid application type' });

  db.run(`DELETE FROM ${table} WHERE id = ?`, [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Application deleted successfully' });
  });
});

// Client: Cancel a pending application
app.delete('/api/user/applications/:type/:id', authMiddleware, (req, res) => {
  const { type, id } = req.params;
  const tableMap = {
    investment: 'user_investments',
    mutual_fund: 'user_mutual_funds',
    loan: 'user_loans',
    savings_plan: 'user_savings_plans'
  };
  const table = tableMap[type];
  if (!table) return res.status(400).json({ error: 'Invalid application type' });

  // Only allow cancelling if status is pending
  db.get(`SELECT approval_status FROM ${table} WHERE id = ? AND user_id = ?`, [id, req.user.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Application not found' });
    if (row.approval_status !== 'pending') return res.status(400).json({ error: 'Only pending applications can be cancelled' });

    db.run(`DELETE FROM ${table} WHERE id = ? AND user_id = ?`, [id, req.user.id], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      // remove any related transactions
      db.run('DELETE FROM transactions WHERE service_id = ? AND transaction_type = ?', [id, type], function(txErr) {
        // ignore txErr for now but log
        if (txErr) console.error('Error deleting related transactions:', txErr);
        res.json({ success: true, message: 'Application cancelled successfully' });
      });
    });
  });
});

// Admin: delete a transaction
app.delete('/api/finances/transactions/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const { id } = req.params;
  db.run('DELETE FROM transactions WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Transaction deleted successfully' });
  });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`📦 Database Type: ${DATABASE_TYPE.toUpperCase()}`);
  console.log(`📁 Database Path: ${DB_PATH}`);
  console.log(`🔐 JWT secret: ${JWT_SECRET === 'dev-secret' ? 'dev-secret (change in production)' : 'configured'}`);
});
