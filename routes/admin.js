const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { requireAdmin, loginLimiter, setAuthCookie, clearAuthCookie, generateToken } = require('../middleware/auth');

const router = express.Router();
const DUMMY_HASH = '$2a$12$4TQ6E3ehh1cP1W1F8DzI4O7nD3ZgjT6nQzY1VZJjpYV9QkpdA4Kte';

const isValidUrl = (value) => /^https?:\/\/[^\s]+$/i.test(String(value || '').trim());
const parseBoolean = (value) => value === true || value === 1 || value === '1' || value === 'true';

router.post('/login', loginLimiter, async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const matchingAdmin = await db.query('SELECT * FROM admins WHERE email = ? LIMIT 1', [email]);
    const admin = matchingAdmin[0] || null;
    const passwordMatches = admin
      ? await bcrypt.compare(password, admin.password_hash)
      : await bcrypt.compare(password, DUMMY_HASH);

    if (!admin || !passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken({ id: admin.id, email: admin.email });
    res.cookie('jwt', token, setAuthCookie());

    return res.json({
      message: 'Login successful.',
      admin: { id: admin.id, email: admin.email },
    });
  } catch (error) {
    console.error('Admin login failed:', error);
    return res.status(500).json({ message: 'Unable to log in at the moment.' });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('jwt', clearAuthCookie());
  return res.json({ message: 'Logged out successfully.' });
});

router.get('/me', requireAdmin, async (req, res) => {
  try {
    const admins = await db.query('SELECT id, email FROM admins WHERE id = ? LIMIT 1', [req.admin.id]);

    if (!admins.length) {
      return res.status(404).json({ message: 'Admin not found.' });
    }

    return res.json({ admin: admins[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load admin profile.' });
  }
});

router.get('/projects', requireAdmin, async (req, res) => {
  try {
    const projects = await db.query('SELECT * FROM projects ORDER BY created_at DESC');
    return res.json(projects);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load projects.' });
  }
});

router.post('/projects', requireAdmin, async (req, res) => {
  try {
    const body = req.body || {};
    const title = String(body.title || '').trim();
    const summary = String(body.summary || '').trim();
    const stack = String(body.stack || '').trim();
    const liveUrl = String(body.live_url || '').trim();
    const repoUrl = String(body.repo_url || '').trim();
    const image = String(body.image || '').trim();
    const featured = parseBoolean(body.featured) ? 1 : 0;

    if (!title || !summary || !stack || !liveUrl || !repoUrl) {
      return res.status(400).json({ message: 'Title, summary, stack, live URL, and repo URL are required.' });
    }

    if (!isValidUrl(liveUrl) || !isValidUrl(repoUrl)) {
      return res.status(400).json({ message: 'Project URLs must begin with http:// or https://.' });
    }

    if (image && !isValidUrl(image)) {
      return res.status(400).json({ message: 'Project image must be a valid URL.' });
    }

    const result = await db.query(
      'INSERT INTO projects (title, summary, stack, live_url, repo_url, image, featured) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, summary, stack, liveUrl, repoUrl, image || null, featured]
    );

    return res.status(201).json({ message: 'Project created.', projectId: result.insertId });
  } catch (error) {
    console.error('Project create failed:', error);
    return res.status(500).json({ message: 'Project could not be created.' });
  }
});

router.put('/projects/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = req.body || {};
    const title = String(body.title || '').trim();
    const summary = String(body.summary || '').trim();
    const stack = String(body.stack || '').trim();
    const liveUrl = String(body.live_url || '').trim();
    const repoUrl = String(body.repo_url || '').trim();
    const image = String(body.image || '').trim();
    const featured = parseBoolean(body.featured) ? 1 : 0;

    if (!id || !title || !summary || !stack || !liveUrl || !repoUrl) {
      return res.status(400).json({ message: 'Project fields are incomplete.' });
    }

    if (!isValidUrl(liveUrl) || !isValidUrl(repoUrl)) {
      return res.status(400).json({ message: 'Project URLs must begin with http:// or https://.' });
    }

    if (image && !isValidUrl(image)) {
      return res.status(400).json({ message: 'Project image must be a valid URL.' });
    }

    const result = await db.query(
      'UPDATE projects SET title = ?, summary = ?, stack = ?, live_url = ?, repo_url = ?, image = ?, featured = ? WHERE id = ?',
      [title, summary, stack, liveUrl, repoUrl, image || null, featured, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    return res.json({ message: 'Project updated.' });
  } catch (error) {
    console.error('Project update failed:', error);
    return res.status(500).json({ message: 'Project could not be updated.' });
  }
});

router.delete('/projects/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await db.query('DELETE FROM projects WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    return res.json({ message: 'Project deleted.' });
  } catch (error) {
    console.error('Project delete failed:', error);
    return res.status(500).json({ message: 'Project could not be deleted.' });
  }
});

router.get('/testimonials', requireAdmin, async (req, res) => {
  try {
    const testimonials = await db.query('SELECT * FROM testimonials ORDER BY created_at DESC');
    return res.json(testimonials);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load testimonials.' });
  }
});

router.post('/testimonials', requireAdmin, async (req, res) => {
  try {
    const clientName = String(req.body?.client_name || '').trim();
    const role = String(req.body?.role || '').trim();
    const quote = String(req.body?.quote || '').trim();

    if (!clientName || !role || !quote) {
      return res.status(400).json({ message: 'Client name, role, and quote are required.' });
    }

    await db.query(
      'INSERT INTO testimonials (client_name, role, quote) VALUES (?, ?, ?)',
      [clientName, role, quote]
    );

    return res.status(201).json({ message: 'Testimonial added.' });
  } catch (error) {
    return res.status(500).json({ message: 'Testimonial could not be added.' });
  }
});

router.delete('/testimonials/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await db.query('DELETE FROM testimonials WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Testimonial not found.' });
    }

    return res.json({ message: 'Testimonial deleted.' });
  } catch (error) {
    return res.status(500).json({ message: 'Testimonial could not be deleted.' });
  }
});

router.get('/inquiries', requireAdmin, async (req, res) => {
  try {
    const inquiries = await db.query('SELECT * FROM inquiries ORDER BY created_at DESC');
    return res.json(inquiries);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load inquiries.' });
  }
});

router.delete('/inquiries/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await db.query('DELETE FROM inquiries WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Inquiry not found.' });
    }

    return res.json({ message: 'Inquiry deleted.' });
  } catch (error) {
    return res.status(500).json({ message: 'Inquiry could not be deleted.' });
  }
});

module.exports = router;
