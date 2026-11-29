const express = require('express');
const { query, one } = require('../lib/db');
const { authenticateToken, requireRole } = require('../lib/auth');

const router = express.Router();

// Get my applications (student)
router.get('/', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const applications = await query(
      `SELECT a.*, j.title, j.salary, j.location, j.type, j.format, j.company_id,
              c.name AS company, c.logo AS "companyLogo"
       FROM sc_applications a
       LEFT JOIN sc_jobs j ON j.id = a.job_id
       LEFT JOIN sc_companies c ON c.id = j.company_id
       WHERE a.user_id = $1
       ORDER BY a.created_at DESC`,
      [req.user.id]
    );

    res.json(applications);
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: 'Ошибка получения откликов' });
  }
});

// Get candidates for employer's jobs
router.get('/candidates', authenticateToken, requireRole('employer'), async (req, res) => {
  try {
    const { jobId, status } = req.query;

    const company = await one('SELECT id FROM sc_companies WHERE user_id = $1', [req.user.id]);
    if (!company) return res.json([]);

    const params = [company.id];
    const where = ['j.company_id = $1'];
    if (jobId) { params.push(parseInt(jobId) || 0); where.push(`a.job_id = $${params.length}`); }
    if (status) { params.push(status); where.push(`a.status = $${params.length}`); }

    const candidates = await query(
      `SELECT a.*, u.name, u.email, u.avatar,
              p.city, p.university, COALESCE(p.skills, '[]'::jsonb) AS skills,
              j.title AS "jobTitle"
       FROM sc_applications a
       JOIN sc_jobs j ON j.id = a.job_id
       JOIN sc_users u ON u.id = a.user_id
       LEFT JOIN sc_student_profiles p ON p.user_id = a.user_id
       WHERE ${where.join(' AND ')}
       ORDER BY a.created_at DESC`,
      params
    );

    res.json(candidates);
  } catch (error) {
    console.error('Get candidates error:', error);
    res.status(500).json({ error: 'Ошибка получения кандидатов' });
  }
});

// Apply to job
router.post('/', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;

    const existing = await one(
      'SELECT id FROM sc_applications WHERE job_id = $1 AND user_id = $2',
      [jobId, req.user.id]
    );
    if (existing) {
      return res.status(409).json({ error: 'Вы уже откликнулись на эту вакансию' });
    }

    const job = await one('SELECT id FROM sc_jobs WHERE id = $1 AND is_active = true', [jobId]);
    if (!job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    const application = await one(
      `INSERT INTO sc_applications (job_id, user_id, cover_letter) VALUES ($1, $2, $3) RETURNING *`,
      [jobId, req.user.id, coverLetter || null]
    );

    res.status(201).json(application);
  } catch (error) {
    console.error('Apply error:', error);
    res.status(500).json({ error: 'Ошибка отклика на вакансию' });
  }
});

// Cancel application
router.delete('/:id', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const deleted = await one(
      'DELETE FROM sc_applications WHERE id = $1 AND user_id = $2 RETURNING id',
      [parseInt(req.params.id) || 0, req.user.id]
    );

    if (!deleted) {
      return res.status(404).json({ error: 'Отклик не найден' });
    }

    res.json({ message: 'Отклик отменён' });
  } catch (error) {
    console.error('Cancel application error:', error);
    res.status(500).json({ error: 'Ошибка отмены отклика' });
  }
});

// Update application status (employer)
router.put('/:id/status', authenticateToken, requireRole('employer'), async (req, res) => {
  try {
    const { status } = req.body;

    if (!['pending', 'viewed', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Неверный статус' });
    }

    // Only update if the application belongs to one of this employer's jobs
    const updated = await one(
      `UPDATE sc_applications a SET status = $1, updated_at = now()
       FROM sc_jobs j, sc_companies c
       WHERE a.id = $2 AND j.id = a.job_id AND c.id = j.company_id AND c.user_id = $3
       RETURNING a.*`,
      [status, parseInt(req.params.id) || 0, req.user.id]
    );

    if (!updated) {
      return res.status(404).json({ error: 'Отклик не найден' });
    }

    res.json(updated);
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Ошибка обновления статуса' });
  }
});

module.exports = router;
