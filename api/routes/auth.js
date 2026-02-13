const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../lib/supabase');
const { JWT_SECRET, authenticateToken } = require('../lib/auth');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    if (!email || !password || !name || !role) {
      return res.status(400).json({ error: 'Все поля обязательны' });
    }

    if (!['student', 'employer'].includes(role)) {
      return res.status(400).json({ error: 'Неверная роль' });
    }

    // Check if user exists
    const { data: existingUser } = await supabase
      .from('sc_users')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(409).json({ error: 'Пользователь с таким email уже существует' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const { data: newUser, error: userError } = await supabase
      .from('sc_users')
      .insert({ email, password: hashedPassword, name, role })
      .select('id, email, name, role, avatar')
      .single();

    if (userError) throw userError;

    // Create profile based on role
    if (role === 'student') {
      await supabase.from('sc_student_profiles').insert({ user_id: newUser.id });
      await supabase.from('sc_resumes').insert({ user_id: newUser.id });
    } else {
      await supabase.from('sc_companies').insert({ user_id: newUser.id, name });
    }

    // Generate token
    const token = jwt.sign({ id: newUser.id, email, role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({ user: newUser, token });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Ошибка регистрации' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email и пароль обязательны' });
    }

    // Find user
    const { data: user, error } = await supabase
      .from('sc_users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    // Generate token
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    // Get profile data
    let profile = null;
    if (user.role === 'student') {
      const { data } = await supabase.from('sc_student_profiles').select('*').eq('user_id', user.id).single();
      profile = data;
    } else {
      const { data } = await supabase.from('sc_companies').select('*').eq('user_id', user.id).single();
      profile = data;
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        profile
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Ошибка входа' });
  }
});

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const { data: user, error } = await supabase
      .from('sc_users')
      .select('id, email, name, role, avatar')
      .eq('id', req.user.id)
      .single();

    if (error || !user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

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
    console.error('Get me error:', error);
    res.status(500).json({ error: 'Ошибка получения данных' });
  }
});

module.exports = router;
