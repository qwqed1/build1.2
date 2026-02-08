const express = require('express');
const db = require('../database/db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get my applications (student)
router.get('/', authenticateToken, requireRole('student'), (req, res) => {
  try {
    const applications = db.prepare(`
      SELECT a.*, j.title, j.salary, j.location, j.type, j.format,
             c.name as company, c.logo as companyLogo
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      JOIN companies c ON j.company_id = c.id
      WHERE a.user_id = ?
      ORDER BY a.created_at DESC
    `).all(req.user.id);

    res.json(applications);
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: 'Ошибка получения откликов' });
  }
});

// Apply to job
router.post('/', authenticateToken, requireRole('student'), (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;

    // Check if already applied
    const existing = db.prepare('SELECT id FROM applications WHERE job_id = ? AND user_id = ?').get(jobId, req.user.id);
    if (existing) {
      return res.status(409).json({ error: 'Вы уже откликнулись на эту вакансию' });
    }

    // Check if job exists
    const job = db.prepare('SELECT id FROM jobs WHERE id = ? AND is_active = 1').get(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    const result = db.prepare(
      'INSERT INTO applications (job_id, user_id, cover_letter) VALUES (?, ?, ?)'
    ).run(jobId, req.user.id, coverLetter || null);

    const application = db.prepare('SELECT * FROM applications WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(application);
  } catch (error) {
    console.error('Apply error:', error);
    res.status(500).json({ error: 'Ошибка отклика на вакансию' });
  }
});

// Cancel application
router.delete('/:id', authenticateToken, requireRole('student'), (req, res) => {
  try {
    const application = db.prepare('SELECT * FROM applications WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!application) {
      return res.status(404).json({ error: 'Отклик не найден' });
    }

    db.prepare('DELETE FROM applications WHERE id = ?').run(req.params.id);
    res.json({ message: 'Отклик отменён' });
  } catch (error) {
    console.error('Cancel application error:', error);
    res.status(500).json({ error: 'Ошибка отмены отклика' });
  }
});

// Get candidates for employer's jobs
router.get('/candidates', authenticateToken, requireRole('employer'), (req, res) => {
  try {
    const { jobId, status } = req.query;

    let query = `
      SELECT a.*, u.name, u.email, u.avatar,
             sp.city, sp.university, sp.skills,
             j.title as jobTitle
      FROM applications a
      JOIN users u ON a.user_id = u.id
      JOIN student_profiles sp ON u.id = sp.user_id
      JOIN jobs j ON a.job_id = j.id
      JOIN companies c ON j.company_id = c.id
      WHERE c.user_id = ?
    `;
    const params = [req.user.id];

    if (jobId) {
      query += ' AND a.job_id = ?';
      params.push(jobId);
    }

    if (status) {
      query += ' AND a.status = ?';
      params.push(status);
    }

    query += ' ORDER BY a.created_at DESC';

    const candidates = db.prepare(query).all(...params);

    const parsedCandidates = candidates.map(c => ({
      ...c,
      skills: c.skills ? JSON.parse(c.skills) : []
    }));

    res.json(parsedCandidates);
  } catch (error) {
    console.error('Get candidates error:', error);
    res.status(500).json({ error: 'Ошибка получения кандидатов' });
  }
});

// Update application status (employer)
router.put('/:id/status', authenticateToken, requireRole('employer'), (req, res) => {
  try {
    const { status } = req.body;

    if (!['pending', 'viewed', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Неверный статус' });
    }

    // Verify ownership
    const application = db.prepare(`
      SELECT a.* FROM applications a
      JOIN jobs j ON a.job_id = j.id
      JOIN companies c ON j.company_id = c.id
      WHERE a.id = ? AND c.user_id = ?
    `).get(req.params.id, req.user.id);

    if (!application) {
      return res.status(404).json({ error: 'Отклик не найден' });
    }

    db.prepare('UPDATE applications SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(status, req.params.id);

    const updated = db.prepare('SELECT * FROM applications WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Ошибка обновления статуса' });
  }
});

module.exports = router;
