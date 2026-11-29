const express = require('express');
const { query, one } = require('../lib/db');
const { authenticateToken, requireRole } = require('../lib/auth');

const router = express.Router();

const THREE_DAYS = 3 * 24 * 60 * 60 * 1000;

// Get favorites
router.get('/', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const favorites = await query(
      `SELECT j.*, f.id AS "favoriteId", f.created_at AS "addedAt",
              c.name AS company, c.logo AS "companyLogo"
       FROM sc_favorites f
       JOIN sc_jobs j ON j.id = f.job_id
       LEFT JOIN sc_companies c ON c.id = j.company_id
       WHERE f.user_id = $1
       ORDER BY f.created_at DESC`,
      [req.user.id]
    );

    res.json(favorites.map(job => ({
      ...job,
      requirements: job.requirements || [],
      benefits: job.benefits || [],
      skills: job.skills || [],
      isNew: job.created_at ? (Date.now() - new Date(job.created_at).getTime()) < THREE_DAYS : false,
      isFeatured: !!job.is_featured
    })));
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ error: 'Ошибка получения избранного' });
  }
});

// Add to favorites
router.post('/:jobId', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const jobId = parseInt(req.params.jobId) || 0;

    const job = await one('SELECT id FROM sc_jobs WHERE id = $1', [jobId]);
    if (!job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    const inserted = await one(
      `INSERT INTO sc_favorites (user_id, job_id) VALUES ($1, $2)
       ON CONFLICT (user_id, job_id) DO NOTHING RETURNING id`,
      [req.user.id, jobId]
    );

    if (!inserted) {
      return res.status(409).json({ error: 'Вакансия уже в избранном' });
    }

    res.status(201).json({ message: 'Добавлено в избранное' });
  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({ error: 'Ошибка добавления в избранное' });
  }
});

// Remove from favorites
router.delete('/:jobId', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const deleted = await query(
      'DELETE FROM sc_favorites WHERE user_id = $1 AND job_id = $2 RETURNING id',
      [req.user.id, parseInt(req.params.jobId) || 0]
    );

    if (deleted.length === 0) {
      return res.status(404).json({ error: 'Вакансия не найдена в избранном' });
    }

    res.json({ message: 'Удалено из избранного' });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({ error: 'Ошибка удаления из избранного' });
  }
});

// Check if job is in favorites
router.get('/check/:jobId', authenticateToken, async (req, res) => {
  try {
    const favorite = await one(
      'SELECT id FROM sc_favorites WHERE user_id = $1 AND job_id = $2',
      [req.user.id, parseInt(req.params.jobId) || 0]
    );

    res.json({ isFavorite: !!favorite });
  } catch (error) {
    console.error('Check favorite error:', error);
    res.status(500).json({ error: 'Ошибка проверки избранного' });
  }
});

module.exports = router;
