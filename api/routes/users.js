const express = require('express');
const bcrypt = require('bcryptjs');
const supabase = require('../lib/supabase');
const { authenticateToken } = require('../lib/auth');

const router = express.Router();

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const { data: user } = await supabase
      .from('sc_users')
      .select('id, email, name, role, avatar')
      .eq('id', req.user.id)
      .single();

    let profile = null;
    if (user.role === 'student') {
      const { data } = await supabase.from('sc_student_profiles').select('*').eq('user_id', user.id).single();
      profile = data;
    } else {
      const { data } = await supabase.from('sc_companies').select('*').eq('user_id', user.id).single();
      profile = data;
    }

    res.json({ ...user, profile });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Ошибка получения профиля' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, avatar, ...profileData } = req.body;

    // Update user basic info
    const userUpdates = {};
    if (name) userUpdates.name = name;
    if (avatar !== undefined) userUpdates.avatar = avatar;
    if (Object.keys(userUpdates).length > 0) {
      userUpdates.updated_at = new Date().toISOString();
      await supabase.from('sc_users').update(userUpdates).eq('id', req.user.id);
    }

    // Update profile based on role
    if (req.user.role === 'student') {
      const { age, city, university, faculty, course, skills, about, phone, telegram } = profileData;
      const updates = {};
      if (age !== undefined) updates.age = age;
      if (city !== undefined) updates.city = city;
      if (university !== undefined) updates.university = university;
      if (faculty !== undefined) updates.faculty = faculty;
      if (course !== undefined) updates.course = course;
      if (skills !== undefined) updates.skills = skills;
      if (about !== undefined) updates.about = about;
      if (phone !== undefined) updates.phone = phone;
      if (telegram !== undefined) updates.telegram = telegram;

      if (Object.keys(updates).length > 0) {
        await supabase.from('sc_student_profiles').update(updates).eq('user_id', req.user.id);
      }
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

      if (Object.keys(updates).length > 0) {
        await supabase.from('sc_companies').update(updates).eq('user_id', req.user.id);
      }
    }

    // Return updated profile
    const { data: user } = await supabase
      .from('sc_users')
      .select('id, email, name, role, avatar')
      .eq('id', req.user.id)
      .single();

    let profile = null;
    if (user.role === 'student') {
      const { data } = await supabase.from('sc_student_profiles').select('*').eq('user_id', user.id).single();
      profile = data;
    } else {
      const { data } = await supabase.from('sc_companies').select('*').eq('user_id', user.id).single();
      profile = data;
    }

    res.json({ ...user, profile });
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

    const { data: resume } = await supabase
      .from('sc_resumes')
      .select('*')
      .eq('user_id', req.user.id)
      .single();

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

    const { title, summary, experience, education, skills, languages } = req.body;
    const updates = { updated_at: new Date().toISOString() };
    if (title !== undefined) updates.title = title;
    if (summary !== undefined) updates.summary = summary;
    if (experience !== undefined) updates.experience = experience;
    if (education !== undefined) updates.education = education;
    if (skills !== undefined) updates.skills = skills;
    if (languages !== undefined) updates.languages = languages;

    await supabase.from('sc_resumes').update(updates).eq('user_id', req.user.id);

    const { data: resume } = await supabase
      .from('sc_resumes')
      .select('*')
      .eq('user_id', req.user.id)
      .single();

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

    const { data: user } = await supabase
      .from('sc_users')
      .select('password')
      .eq('id', req.user.id)
      .single();

    const validPassword = await bcrypt.compare(currentPassword, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Неверный текущий пароль' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await supabase
      .from('sc_users')
      .update({ password: hashedPassword, updated_at: new Date().toISOString() })
      .eq('id', req.user.id);

    res.json({ message: 'Пароль успешно изменён' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Ошибка смены пароля' });
  }
});

module.exports = router;
