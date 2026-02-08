const express = require('express');
const db = require('../database/db');
const { authenticateToken, optionalAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all jobs (public)
router.get('/', optionalAuth, (req, res) => {
  try {
    const { search, type, format, experience, limit = 50, offset = 0 } = req.query;

    let query = `
      SELECT j.*, c.name as company, c.logo as companyLogo
      FROM jobs j
      JOIN companies c ON j.company_id = c.id
      WHERE j.is_active = 1
    `;
    const params = [];

    if (search) {
      query += ` AND (j.title LIKE ? OR c.name LIKE ? OR j.skills LIKE ?)`;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (type) {
      query += ` AND j.type = ?`;
      params.push(type);
    }

    if (format) {
      query += ` AND j.format = ?`;
      params.push(format);
    }

    if (experience) {
      query += ` AND j.experience = ?`;
      params.push(experience);
    }

    query += ` ORDER BY j.is_featured DESC, j.created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const jobs = db.prepare(query).all(...params);

    // Parse JSON fields
    const parsedJobs = jobs.map(job => ({
      ...job,
      requirements: job.requirements ? JSON.parse(job.requirements) : [],
      benefits: job.benefits ? JSON.parse(job.benefits) : [],
      skills: job.skills ? JSON.parse(job.skills) : [],
      isNew: (Date.now() - new Date(job.created_at).getTime()) < 3 * 24 * 60 * 60 * 1000,
      isFeatured: !!job.is_featured
    }));

    res.json(parsedJobs);
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Ошибка получения вакансий' });
  }
});

// Get single job
router.get('/:id', optionalAuth, (req, res) => {
  try {
    const job = db.prepare(`
      SELECT j.*, c.name as company, c.logo as companyLogo, c.description as companyDescription,
             c.industry, c.size as companySize, c.website, c.location as companyLocation
      FROM jobs j
      JOIN companies c ON j.company_id = c.id
      WHERE j.id = ?
    `).get(req.params.id);

    if (!job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    // Increment views
    db.prepare('UPDATE jobs SET views = views + 1 WHERE id = ?').run(req.params.id);

    // Parse JSON fields
    const parsedJob = {
      ...job,
      requirements: job.requirements ? JSON.parse(job.requirements) : [],
      benefits: job.benefits ? JSON.parse(job.benefits) : [],
      skills: job.skills ? JSON.parse(job.skills) : [],
      isNew: (Date.now() - new Date(job.created_at).getTime()) < 3 * 24 * 60 * 60 * 1000,
      isFeatured: !!job.is_featured
    };

    res.json(parsedJob);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Ошибка получения вакансии' });
  }
});

// Create job (employer only)
router.post('/', authenticateToken, requireRole('employer'), (req, res) => {
  try {
    const { title, description, requirements, benefits, skills, location, type, format, experience, salary } = req.body;

    // Get company ID
    const company = db.prepare('SELECT id FROM companies WHERE user_id = ?').get(req.user.id);
    if (!company) {
      return res.status(400).json({ error: 'Сначала создайте профиль компании' });
    }

    const result = db.prepare(`
      INSERT INTO jobs (company_id, title, description, requirements, benefits, skills, location, type, format, experience, salary)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      company.id,
      title,
      description,
      JSON.stringify(requirements || []),
      JSON.stringify(benefits || []),
      JSON.stringify(skills || []),
      location,
      type,
      format,
      experience,
      salary
    );

    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(result.lastInsertRowid);
    
    res.status(201).json({
      ...job,
      requirements: JSON.parse(job.requirements),
      benefits: JSON.parse(job.benefits),
      skills: JSON.parse(job.skills)
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Ошибка создания вакансии' });
  }
});

// Update job
router.put('/:id', authenticateToken, requireRole('employer'), (req, res) => {
  try {
    // Verify ownership
    const job = db.prepare(`
      SELECT j.* FROM jobs j
      JOIN companies c ON j.company_id = c.id
      WHERE j.id = ? AND c.user_id = ?
    `).get(req.params.id, req.user.id);

    if (!job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    const { title, description, requirements, benefits, skills, location, type, format, experience, salary, is_active } = req.body;

    db.prepare(`
      UPDATE jobs SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        requirements = COALESCE(?, requirements),
        benefits = COALESCE(?, benefits),
        skills = COALESCE(?, skills),
        location = COALESCE(?, location),
        type = COALESCE(?, type),
        format = COALESCE(?, format),
        experience = COALESCE(?, experience),
        salary = COALESCE(?, salary),
        is_active = COALESCE(?, is_active),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      title,
      description,
      requirements ? JSON.stringify(requirements) : null,
      benefits ? JSON.stringify(benefits) : null,
      skills ? JSON.stringify(skills) : null,
      location,
      type,
      format,
      experience,
      salary,
      is_active,
      req.params.id
    );

    const updated = db.prepare('SELECT * FROM jobs WHERE id = ?').get(req.params.id);
    res.json({
      ...updated,
      requirements: JSON.parse(updated.requirements),
      benefits: JSON.parse(updated.benefits),
      skills: JSON.parse(updated.skills)
    });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ error: 'Ошибка обновления вакансии' });
  }
});

// Delete job
router.delete('/:id', authenticateToken, requireRole('employer'), (req, res) => {
  try {
    const job = db.prepare(`
      SELECT j.id FROM jobs j
      JOIN companies c ON j.company_id = c.id
      WHERE j.id = ? AND c.user_id = ?
    `).get(req.params.id, req.user.id);

    if (!job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    db.prepare('DELETE FROM jobs WHERE id = ?').run(req.params.id);
    res.json({ message: 'Вакансия удалена' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Ошибка удаления вакансии' });
  }
});

// Get employer's jobs
router.get('/my/list', authenticateToken, requireRole('employer'), (req, res) => {
  try {
    const company = db.prepare('SELECT id FROM companies WHERE user_id = ?').get(req.user.id);
    if (!company) {
      return res.json([]);
    }

    const jobs = db.prepare(`
      SELECT j.*, 
        (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as applications_count
      FROM jobs j
      WHERE j.company_id = ?
      ORDER BY j.created_at DESC
    `).all(company.id);

    const parsedJobs = jobs.map(job => ({
      ...job,
      requirements: job.requirements ? JSON.parse(job.requirements) : [],
      benefits: job.benefits ? JSON.parse(job.benefits) : [],
      skills: job.skills ? JSON.parse(job.skills) : [],
      applicationsCount: job.applications_count
    }));

    res.json(parsedJobs);
  } catch (error) {
    console.error('Get my jobs error:', error);
    res.status(500).json({ error: 'Ошибка получения вакансий' });
  }
});

module.exports = router;
