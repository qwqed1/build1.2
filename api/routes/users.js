const express = require('express');
const bcrypt = require('bcryptjs');
const { one, updateRow, getProfile } = require('../lib/db');
const { authenticateToken } = require('../lib/auth');

const router = express.Router();

async function userWithProfile(userId) {
  const user = await one('SELECT id, email, name, role, avatar FROM sc_users WHERE id = $1', [userId]);
  if (!user) return null;
  const profile = await getProfile(user.id, user.role);
  return { ...user, profile };
}

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const data = await userWithProfile(req.user.id);
    if (!data) return res.status(404).json({ error: 'Пользователь не найден' });
    res.json(data);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Ошибка получения профиля' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, avatar, ...profileData } = req.body;

    const userUpdates = {};
    if (name) userUpdates.name = name;
    if (avatar !== undefined) userUpdates.avatar = avatar;
    if (Object.keys(userUpdates).length > 0) {
      userUpdates.updated_at = new Date().toISOString();
      await updateRow('sc_users', userUpdates, 'id', req.user.id);
    }

    if (req.user.role === 'student') {
      const fields = ['age', 'city', 'university', 'faculty', 'course', 'skills', 'about', 'phone', 'telegram'];
      const updates = {};
      for (const f of fields) {
        if (profileData[f] !== undefined) updates[f] = profileData[f];
      }
      await updateRow('sc_student_profiles', updates, 'user_id', req.user.id);
    } else {
      const { companyName, description, industry, size, website, location, logo } = profileData;
      const updates = {};
      if (companyName !== undefined) updates.name = companyName;
      if (description !== undefined) updates.description = description;
      if (industry !== undefined) updates.industry = industry;
      if (size !== undefined) updates.size = size;
      if (website !== undefined) updates.website = website;
      if (location !== undefined) updates.location = location;
      if (logo !== undefined) updates.logo = logo;
      await updateRow('sc_companies', updates, 'user_id', req.user.id);
    }

    res.json(await userWithProfile(req.user.id));
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Ошибка обновления профиля' });
  }
});

// Get resume
router.get('/resume', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Только для студентов' });
    }

    const resume = await one('SELECT * FROM sc_resumes WHERE user_id = $1', [req.user.id]);
    res.json(resume || {});
  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({ error: 'Ошибка получения резюме' });
  }
});

// Update resume
router.put('/resume', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Только для студентов' });
    }

    const fields = ['title', 'summary', 'experience', 'education', 'skills', 'languages'];
    const updates = { updated_at: new Date().toISOString() };
    for (const f of fields) {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    }

    let resume = await updateRow('sc_resumes', updates, 'user_id', req.user.id);
    if (!resume) {
      // Resume row missing (old account) — create it
      await one('INSERT INTO sc_resumes (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING', [req.user.id]);
      resume = await updateRow('sc_resumes', updates, 'user_id', req.user.id);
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

    const user = await one('SELECT password FROM sc_users WHERE id = $1', [req.user.id]);
    if (!user) return res.status(404).json({ error: 'Пользователь не найден' });

    const validPassword = await bcrypt.compare(currentPassword || '', user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Неверный текущий пароль' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await updateRow('sc_users', { password: hashedPassword, updated_at: new Date().toISOString() }, 'id', req.user.id);

    res.json({ message: 'Пароль успешно изменён' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Ошибка смены пароля' });
  }
});

module.exports = router;
