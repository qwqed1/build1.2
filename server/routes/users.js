const express = require('express');
const db = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get user profile
router.get('/profile', authenticateToken, (req, res) => {
  try {
    const user = db.prepare('SELECT id, email, name, role, avatar FROM users WHERE id = ?').get(req.user.id);
    
    let profile = null;
    if (user.role === 'student') {
      profile = db.prepare('SELECT * FROM student_profiles WHERE user_id = ?').get(user.id);
      if (profile && profile.skills) {
        profile.skills = JSON.parse(profile.skills);
      }
    } else {
      profile = db.prepare('SELECT * FROM companies WHERE user_id = ?').get(user.id);
    }

    res.json({ ...user, profile });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Ошибка получения профиля' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, (req, res) => {
  try {
    const { name, avatar, ...profileData } = req.body;

    // Update user basic info
    if (name) {
      db.prepare('UPDATE users SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(name, req.user.id);
    }
    if (avatar !== undefined) {
      db.prepare('UPDATE users SET avatar = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(avatar, req.user.id);
    }

    // Update profile based on role
    if (req.user.role === 'student') {
      const { age, city, university, faculty, course, skills, about, phone, telegram } = profileData;
      const skillsJson = skills ? JSON.stringify(skills) : null;
      
      db.prepare(`
        UPDATE student_profiles SET
          age = COALESCE(?, age),
          city = COALESCE(?, city),
          university = COALESCE(?, university),
          faculty = COALESCE(?, faculty),
          course = COALESCE(?, course),
          skills = COALESCE(?, skills),
          about = COALESCE(?, about),
          phone = COALESCE(?, phone),
          telegram = COALESCE(?, telegram)
        WHERE user_id = ?
      `).run(age, city, university, faculty, course, skillsJson, about, phone, telegram, req.user.id);
    } else {
      const { companyName, description, industry, size, website, location, logo } = profileData;
      
      db.prepare(`
        UPDATE companies SET
          name = COALESCE(?, name),
          description = COALESCE(?, description),
          industry = COALESCE(?, industry),
          size = COALESCE(?, size),
          website = COALESCE(?, website),
          location = COALESCE(?, location),
          logo = COALESCE(?, logo)
        WHERE user_id = ?
      `).run(companyName, description, industry, size, website, location, logo, req.user.id);
    }

    // Return updated profile
    const user = db.prepare('SELECT id, email, name, role, avatar FROM users WHERE id = ?').get(req.user.id);
    let profile = null;
    if (user.role === 'student') {
      profile = db.prepare('SELECT * FROM student_profiles WHERE user_id = ?').get(user.id);
      if (profile && profile.skills) {
        profile.skills = JSON.parse(profile.skills);
      }
    } else {
      profile = db.prepare('SELECT * FROM companies WHERE user_id = ?').get(user.id);
    }

    res.json({ ...user, profile });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Ошибка обновления профиля' });
  }
});

// Get resume
router.get('/resume', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Только для студентов' });
    }

    const resume = db.prepare('SELECT * FROM resumes WHERE user_id = ?').get(req.user.id);
    if (resume) {
      if (resume.experience) resume.experience = JSON.parse(resume.experience);
      if (resume.education) resume.education = JSON.parse(resume.education);
      if (resume.skills) resume.skills = JSON.parse(resume.skills);
      if (resume.languages) resume.languages = JSON.parse(resume.languages);
    }

    res.json(resume || {});
  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({ error: 'Ошибка получения резюме' });
  }
});

// Update resume
router.put('/resume', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Только для студентов' });
    }

    const { title, summary, experience, education, skills, languages } = req.body;

    db.prepare(`
      UPDATE resumes SET
        title = COALESCE(?, title),
        summary = COALESCE(?, summary),
        experience = COALESCE(?, experience),
        education = COALESCE(?, education),
        skills = COALESCE(?, skills),
        languages = COALESCE(?, languages),
        updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ?
    `).run(
      title,
      summary,
      experience ? JSON.stringify(experience) : null,
      education ? JSON.stringify(education) : null,
      skills ? JSON.stringify(skills) : null,
      languages ? JSON.stringify(languages) : null,
      req.user.id
    );

    const resume = db.prepare('SELECT * FROM resumes WHERE user_id = ?').get(req.user.id);
    if (resume) {
      if (resume.experience) resume.experience = JSON.parse(resume.experience);
      if (resume.education) resume.education = JSON.parse(resume.education);
      if (resume.skills) resume.skills = JSON.parse(resume.skills);
      if (resume.languages) resume.languages = JSON.parse(resume.languages);
    }

    res.json(resume);
  } catch (error) {
    console.error('Update resume error:', error);
    res.status(500).json({ error: 'Ошибка обновления резюме' });
  }
});

// Change password
router.put('/password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const bcrypt = require('bcryptjs');

    const user = db.prepare('SELECT password FROM users WHERE id = ?').get(req.user.id);
    const validPassword = await bcrypt.compare(currentPassword, user.password);
    
    if (!validPassword) {
      return res.status(400).json({ error: 'Неверный текущий пароль' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    db.prepare('UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(hashedPassword, req.user.id);

    res.json({ message: 'Пароль успешно изменён' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Ошибка смены пароля' });
  }
});

module.exports = router;
