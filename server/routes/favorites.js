const express = require('express');
const db = require('../database/db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get favorites
router.get('/', authenticateToken, requireRole('student'), (req, res) => {
  try {
    const favorites = db.prepare(`
      SELECT f.id as favoriteId, f.created_at as addedAt, j.*, c.name as company, c.logo as companyLogo
      FROM favorites f
      JOIN jobs j ON f.job_id = j.id
      JOIN companies c ON j.company_id = c.id
      WHERE f.user_id = ?
      ORDER BY f.created_at DESC
    `).all(req.user.id);

    const parsedFavorites = favorites.map(job => ({
      ...job,
      requirements: job.requirements ? JSON.parse(job.requirements) : [],
      benefits: job.benefits ? JSON.parse(job.benefits) : [],
      skills: job.skills ? JSON.parse(job.skills) : [],
      isNew: (Date.now() - new Date(job.created_at).getTime()) < 3 * 24 * 60 * 60 * 1000,
      isFeatured: !!job.is_featured
    }));

    res.json(parsedFavorites);
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ error: 'Ошибка получения избранного' });
  }
});

// Add to favorites
router.post('/:jobId', authenticateToken, requireRole('student'), (req, res) => {
  try {
    const jobId = req.params.jobId;

    // Check if job exists
    const job = db.prepare('SELECT id FROM jobs WHERE id = ?').get(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    // Check if already in favorites
    const existing = db.prepare('SELECT id FROM favorites WHERE user_id = ? AND job_id = ?').get(req.user.id, jobId);
    if (existing) {
      return res.status(409).json({ error: 'Вакансия уже в избранном' });
    }

    db.prepare('INSERT INTO favorites (user_id, job_id) VALUES (?, ?)').run(req.user.id, jobId);
    res.status(201).json({ message: 'Добавлено в избранное' });
  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({ error: 'Ошибка добавления в избранное' });
  }
});

// Remove from favorites
router.delete('/:jobId', authenticateToken, requireRole('student'), (req, res) => {
  try {
    const result = db.prepare('DELETE FROM favorites WHERE user_id = ? AND job_id = ?').run(req.user.id, req.params.jobId);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Вакансия не найдена в избранном' });
    }

    res.json({ message: 'Удалено из избранного' });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({ error: 'Ошибка удаления из избранного' });
  }
});

// Check if job is in favorites
router.get('/check/:jobId', authenticateToken, (req, res) => {
  try {
    const favorite = db.prepare('SELECT id FROM favorites WHERE user_id = ? AND job_id = ?').get(req.user.id, req.params.jobId);
    res.json({ isFavorite: !!favorite });
  } catch (error) {
    console.error('Check favorite error:', error);
    res.status(500).json({ error: 'Ошибка проверки избранного' });
  }
});

module.exports = router;
