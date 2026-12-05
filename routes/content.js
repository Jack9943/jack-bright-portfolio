const express = require('express');
const db = require('../config/db');

const router = express.Router();

router.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    return res.json({ status: 'ok', message: 'Portfolio API is healthy.' });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: 'Database connection failed.' });
  }
});

router.get('/api/projects', async (req, res) => {
  try {
    const featuredOnly = req.query.featured === '1' || req.query.featured === 'true';

    const sql = featuredOnly
      ? 'SELECT * FROM projects WHERE featured = 1 ORDER BY created_at DESC'
      : 'SELECT * FROM projects ORDER BY created_at DESC';

    const projects = await db.query(sql);
    return res.json(projects);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load projects.' });
  }
});

router.get('/api/projects/:id', async (req, res) => {
  try {
    const projects = await db.query('SELECT * FROM projects WHERE id = ? LIMIT 1', [req.params.id]);

    if (!projects.length) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    return res.json(projects[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load project details.' });
  }
});

router.get('/api/skills', async (req, res) => {
  try {
    const skills = await db.query('SELECT * FROM skills ORDER BY category, name');
    return res.json(skills);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load skills.' });
  }
});

router.get('/api/testimonials', async (req, res) => {
  try {
    const testimonials = await db.query('SELECT * FROM testimonials ORDER BY created_at DESC');
    return res.json(testimonials);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load testimonials.' });
  }
});

module.exports = router;
