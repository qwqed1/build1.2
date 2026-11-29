const express = require('express');
const cors = require('cors');

// Import routes
const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const jobsRoutes = require('./routes/jobs');
const applicationsRoutes = require('./routes/applications');
const favoritesRoutes = require('./routes/favorites');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/applications', applicationsRoutes);
app.use('/api/favorites', favoritesRoutes);

// AI Chat Endpoint (Groq, OpenAI-compatible API)
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

app.post('/api/ai/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Нет сообщений' });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(503).json({ error: 'AI не настроен: отсутствует GROQ_API_KEY' });
    }

    // Keep only valid roles/content and cap the history size
    const clean = messages
      .filter(m => ['system', 'user', 'assistant'].includes(m.role) && typeof m.content === 'string')
      .slice(-30)
      .map(m => ({ role: m.role, content: m.content.slice(0, 8000) }));

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: clean,
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error('Groq API Error:', response.status, data);
      return res.status(response.status).json({
        error: data.error?.message || 'Ошибка AI сервиса'
      });
    }

    const text = data.choices?.[0]?.message?.content;
    if (!text) {
      return res.status(502).json({ error: 'Пустой ответ от AI' });
    }

    res.json({ message: text });
  } catch (error) {
    console.error('AI Server Error:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера при обращении к AI' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

// Export for Vercel serverless
module.exports = app;
