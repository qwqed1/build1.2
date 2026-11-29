const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query, one, getProfile } = require('../lib/db');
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

    const existingUser = await one('SELECT id FROM sc_users WHERE email = $1', [email]);
    if (existingUser) {
      return res.status(409).json({ error: 'Пользователь с таким email уже существует' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await one(
      `INSERT INTO sc_users (email, password, name, role) VALUES ($1, $2, $3, $4)
       RETURNING id, email, name, role, avatar`,
      [email, hashedPassword, name, role]
    );

    if (role === 'student') {
      await query('INSERT INTO sc_student_profiles (user_id) VALUES ($1)', [newUser.id]);
      await query('INSERT INTO sc_resumes (user_id) VALUES ($1)', [newUser.id]);
    } else {
      await query('INSERT INTO sc_companies (user_id, name) VALUES ($1, $2)', [newUser.id, name]);
    }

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

    const user = await one('SELECT * FROM sc_users WHERE email = $1', [email]);
    if (!user) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    const profile = await getProfile(user.id, user.role);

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
    const user = await one('SELECT id, email, name, role, avatar FROM sc_users WHERE id = $1', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    const profile = await getProfile(user.id, user.role);
    res.json({ ...user, profile });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ error: 'Ошибка получения данных' });
  }
});

module.exports = router;
