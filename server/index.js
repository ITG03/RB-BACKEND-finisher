const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const DB_PATH = path.join(__dirname, 'db.sqlite');
const STORAGE_DIR = path.join(__dirname, 'storage');
const UPLOAD_DIR = path.join(STORAGE_DIR, 'documents');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const JWT_SECRET = process.env.SERVER_JWT_SECRET || 'dev-secret';
const PORT = process.env.SERVER_PORT || 3001;

const db = new sqlite3.Database(DB_PATH);
const app = express();
app.use(cors());
app.use(express.json());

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

// Signup
app.post('/api/signup', async (req, res) => {
  const { email, password, full_name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  const hashed = await bcrypt.hash(password, 10);
  const id = uuidv4();
  
  // Check if this is the first user (make them admin)
  db.get('SELECT COUNT(*) as count FROM users', [], async (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    const isFirstUser = row.count === 0;
    
    db.run(
      'INSERT INTO users (id, email, password, full_name, is_admin) VALUES (?, ?, ?, ?, ?)',
      [id, email, hashed, full_name || null, isFirstUser ? 1 : 0],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });
        const user = { id, email, full_name, is_admin: isFirstUser ? 1 : 0 };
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
    const user = { id: row.id, email: row.email, full_name: row.full_name, is_admin: row.is_admin };
    const token = generateToken(user);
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
      db.get('SELECT * FROM documents WHERE id = ?', [docId], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row);
      });
    });
  });
});

// List documents - admin sees all, user sees own
app.get('/api/documents', authMiddleware, (req, res) => {
  const userId = req.user.id;
  const isAdmin = req.user.is_admin;
  if (isAdmin) {
    db.all('SELECT * FROM documents ORDER BY created_at DESC', [], (err, rows) => {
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
        // Log audit if admin
        if (isAdmin) {
          const auditId = uuidv4();
          db.run(
            'INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?, ?)',
            [auditId, req.user.id, 'delete_document', 'document', id, `Deleted document ${row.filename}`],
            () => res.json({ success: true })
          );
        } else {
          res.json({ success: true });
        }
      });
    });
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
      'INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?, ?)',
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
      'INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?, ?)',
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
          'INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?, ?)',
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
  const limit = req.query.limit || 100;
  db.all(
    'SELECT id, admin_id, action, target_type, target_id, details, created_at FROM audit_logs ORDER BY created_at DESC LIMIT ?',
    [limit],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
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
        const user = { id, email, full_name, is_admin: 1 };
        const token = generateToken(user);
        res.json({ user, token, message: 'Admin account created successfully!' });
      }
    );
  });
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
        'INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?, ?)',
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
        'INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?, ?)',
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
          'INSERT INTO audit_logs (id, admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?, ?)',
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
      res.json({ id: materialId, type, title, content, file_url, order_index });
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
      res.json({ success: true });
    }
  );
});

// Delete material
app.delete('/api/learning/materials/:id', authMiddleware, (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: 'Admins only' });
  const materialId = req.params.id;
  db.run('DELETE FROM learning_materials WHERE id = ?', [materialId], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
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
        res.json({ completed_materials: completed, progress_percent: progressPercent });
      });
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`JWT secret: ${JWT_SECRET === 'dev-secret' ? 'dev-secret (change in production)' : 'configured'}`);
});
