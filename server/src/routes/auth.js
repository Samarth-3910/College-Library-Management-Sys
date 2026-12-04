import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db/database.js';
import { authenticateToken, getJwtSecret } from '../middleware/auth.js';

const router = express.Router();

const VALID_ROLES = new Set(['admin', 'student']);

function signUserToken(user) {
  return jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      roll_or_staff_id: user.roll_or_staff_id,
    },
    getJwtSecret(),
    { expiresIn: '24h' }
  );
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    roll_or_staff_id: user.roll_or_staff_id,
    created_at: user.created_at,
  };
}

function handleSignup(expectedRole) {
  return async (req, res) => {
    try {
      const { name, email, password, department, roll_or_staff_id, role } = req.body;
      const targetRole = expectedRole || role;

      if (!VALID_ROLES.has(targetRole)) {
        return res.status(400).json({ message: 'Invalid role specified. Must be admin or student.' });
      }
      if (!name?.trim() || !email?.trim() || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required.' });
      }
      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
      if (existing) {
        return res.status(409).json({ message: 'An account with this email already exists.' });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const insertStmt = db.prepare(`
        INSERT INTO users (name, email, password_hash, role, department, roll_or_staff_id)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      const result = insertStmt.run(
        name.trim(),
        normalizedEmail,
        passwordHash,
        targetRole,
        department?.trim() || (targetRole === 'admin' ? 'Central Library' : 'Computer Science'),
        roll_or_staff_id?.trim() || null
      );

      const newUser = db
        .prepare('SELECT id, name, email, role, department, roll_or_staff_id, created_at FROM users WHERE id = ?')
        .get(result.lastInsertRowid);

      const token = signUserToken(newUser);
      return res.status(201).json({
        message: `${targetRole === 'admin' ? 'Librarian Admin' : 'Student'} account created successfully.`,
        token,
        user: sanitizeUser(newUser),
      });
    } catch (error) {
      console.error('Signup error:', error);
      return res.status(500).json({ message: 'Failed to create account.' });
    }
  };
}

function handleLogin(expectedRole) {
  return async (req, res) => {
    try {
      const { email, password, role } = req.body;
      const portalRole = expectedRole || role;

      if (!email?.trim() || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);

      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password_hash);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      // Enforce separate portal login flows for Admin vs Student
      if (portalRole && user.role !== portalRole) {
        const actualPortal = user.role === 'admin' ? 'Admin (Librarian)' : 'Student';
        return res.status(403).json({
          message: `This account is registered as ${actualPortal}. Please use the ${actualPortal} login portal.`,
        });
      }

      const token = signUserToken(user);
      return res.json({
        message: 'Signed in successfully.',
        token,
        user: sanitizeUser(user),
      });
    } catch (error) {
      console.error('Login error:', error);
      return res.status(500).json({ message: 'Failed to sign in.' });
    }
  };
}

// Separate Admin and Student Auth Flows
router.post('/admin/signup', handleSignup('admin'));
router.post('/admin/login', handleLogin('admin'));
router.post('/student/signup', handleSignup('student'));
router.post('/student/login', handleLogin('student'));

// Generic endpoints (also supported if role is passed explicitly)
router.post('/signup', handleSignup(null));
router.post('/login', handleLogin(null));

// Current authenticated user profile
router.get('/me', authenticateToken, (req, res) => {
  const user = db
    .prepare('SELECT id, name, email, role, department, roll_or_staff_id, created_at FROM users WHERE id = ?')
    .get(req.user.id);

  if (!user) {
    return res.status(404).json({ message: 'User account no longer exists.' });
  }
  return res.json({ user: sanitizeUser(user) });
});

export default router;
