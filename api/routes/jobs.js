const express = require('express');
const { query, one, json, updateRow } = require('../lib/db');
const { authenticateToken, optionalAuth, requireRole } = require('../lib/auth');

const router = express.Router();

const THREE_DAYS = 3 * 24 * 60 * 60 * 1000;

function parseJob(job) {
  return {
    ...job,
    requirements: job.requirements || [],
    benefits: job.benefits || [],
    skills: job.skills || [],
    isNew: (Date.now() - new Date(job.created_at).getTime()) < THREE_DAYS,
    isFeatured: !!job.is_featured
  };
}

// Get all jobs (public)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { search, type, format, experience } = req.query;
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const offset = parseInt(req.query.offset) || 0;

    const where = ['j.is_active = true'];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      const likeIdx = params.length;
      params.push(json([search]));
      where.push(`(j.title ILIKE $${likeIdx} OR j.skills @> $${params.length}::jsonb)`);
    }
    if (type) { params.push(type); where.push(`j.type = $${params.length}`); }
    if (format) { params.push(format); where.push(`j.format = $${params.length}`); }
    if (experience) { params.push(experience); where.push(`j.experience = $${params.length}`); }

    params.push(limit, offset);

    const jobs = await query(
      `SELECT j.*, c.name AS company, c.logo AS "companyLogo"
       FROM sc_jobs j LEFT JOIN sc_companies c ON c.id = j.company_id
       WHERE ${where.join(' AND ')}
       ORDER BY j.is_featured DESC, j.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    res.json(jobs.map(parseJob));
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Ошибка получения вакансий' });
  }
});

// Get employer's jobs - must be before /:id
router.get('/my/list', authenticateToken, requireRole('employer'), async (req, res) => {
  try {
    const company = await one('SELECT id FROM sc_companies WHERE user_id = $1', [req.user.id]);
    if (!company) return res.json([]);

    const jobs = await query(
      `SELECT j.*, (SELECT COUNT(*)::int FROM sc_applications a WHERE a.job_id = j.id) AS "applicationsCount"
       FROM sc_jobs j WHERE j.company_id = $1
       ORDER BY j.created_at DESC`,
      [company.id]
    );

    res.json(jobs.map(job => ({
      ...job,
      requirements: job.requirements || [],
      benefits: job.benefits || [],
      skills: job.skills || []
    })));
  } catch (error) {
    console.error('Get my jobs error:', error);
    res.status(500).json({ error: 'Ошибка получения вакансий' });
  }
});

// Get single job
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (!id) return res.status(404).json({ error: 'Вакансия не найдена' });

    const job = await one(
      `UPDATE sc_jobs SET views = COALESCE(views, 0) + 1 WHERE id = $1 RETURNING *`,
      [id]
    );
    if (!job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    const company = await one(
      'SELECT name, logo, description, industry, size, website, location FROM sc_companies WHERE id = $1',
      [job.company_id]
    ) || {};

    res.json({
      ...parseJob(job),
      company: company.name,
      companyLogo: company.logo,
      companyDescription: company.description,
      industry: company.industry,
      companySize: company.size,
      website: company.website,
      companyLocation: company.location
    });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Ошибка получения вакансии' });
  }
});

// Create job (employer only)
router.post('/', authenticateToken, requireRole('employer'), async (req, res) => {
  try {
    const { title, description, requirements, benefits, skills, location, type, format, experience, salary } = req.body;

    const company = await one('SELECT id FROM sc_companies WHERE user_id = $1', [req.user.id]);
    if (!company) {
      return res.status(400).json({ error: 'Сначала создайте профиль компании' });
    }

    const job = await one(
      `INSERT INTO sc_jobs (company_id, title, description, requirements, benefits, skills, location, type, format, experience, salary)
       VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6::jsonb, $7, $8, $9, $10, $11)
       RETURNING *`,
      [company.id, title, description, json(requirements), json(benefits), json(skills), location, type, format, experience, salary]
    );

    res.status(201).json(job);
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Ошибка создания вакансии' });
  }
});

// Check that a job belongs to the current employer
function findOwnJob(jobId, userId) {
  return one(
    `SELECT j.id FROM sc_jobs j JOIN sc_companies c ON c.id = j.company_id
     WHERE j.id = $1 AND c.user_id = $2`,
    [parseInt(jobId) || 0, userId]
  );
}

// Update job
router.put('/:id', authenticateToken, requireRole('employer'), async (req, res) => {
  try {
    const job = await findOwnJob(req.params.id, req.user.id);
    if (!job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    const fields = ['title', 'description', 'requirements', 'benefits', 'skills', 'location', 'type', 'format', 'experience', 'salary', 'is_active'];
    const updates = { updated_at: new Date().toISOString() };
    for (const f of fields) {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    }

    const updated = await updateRow('sc_jobs', updates, 'id', job.id);
    res.json(updated);
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ error: 'Ошибка обновления вакансии' });
  }
});

// Delete job
router.delete('/:id', authenticateToken, requireRole('employer'), async (req, res) => {
  try {
    const job = await findOwnJob(req.params.id, req.user.id);
    if (!job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    await query('DELETE FROM sc_jobs WHERE id = $1', [job.id]);
    res.json({ message: 'Вакансия удалена' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Ошибка удаления вакансии' });
  }
});

module.exports = router;
