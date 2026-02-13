const express = require('express');
const supabase = require('../lib/supabase');
const { authenticateToken, requireRole } = require('../lib/auth');

const router = express.Router();

// Get favorites
router.get('/', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const { data: favorites, error } = await supabase
      .from('sc_favorites')
      .select('id, created_at, sc_jobs(*, sc_companies(name, logo))')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const parsed = (favorites || []).map(f => {
      const job = f.sc_jobs || {};
      return {
        favoriteId: f.id,
        addedAt: f.created_at,
        ...job,
        company: job.sc_companies?.name,
        companyLogo: job.sc_companies?.logo,
        sc_companies: undefined,
        requirements: job.requirements || [],
        benefits: job.benefits || [],
        skills: job.skills || [],
        isNew: job.created_at ? (Date.now() - new Date(job.created_at).getTime()) < 3 * 24 * 60 * 60 * 1000 : false,
        isFeatured: !!job.is_featured
      };
    });

    res.json(parsed);
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ error: 'Ошибка получения избранного' });
  }
});

// Add to favorites
router.post('/:jobId', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const jobId = req.params.jobId;

    // Check if job exists
    const { data: job } = await supabase
      .from('sc_jobs')
      .select('id')
      .eq('id', jobId)
      .single();

    if (!job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    // Check if already in favorites
    const { data: existing } = await supabase
      .from('sc_favorites')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('job_id', jobId)
      .single();

    if (existing) {
      return res.status(409).json({ error: 'Вакансия уже в избранном' });
    }

    const { error } = await supabase
      .from('sc_favorites')
      .insert({ user_id: req.user.id, job_id: jobId });

    if (error) throw error;

    res.status(201).json({ message: 'Добавлено в избранное' });
  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({ error: 'Ошибка добавления в избранное' });
  }
});

// Remove from favorites
router.delete('/:jobId', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('sc_favorites')
      .delete()
      .eq('user_id', req.user.id)
      .eq('job_id', req.params.jobId)
      .select();

    if (error) throw error;

    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'Вакансия не найдена в избранном' });
    }

    res.json({ message: 'Удалено из избранного' });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({ error: 'Ошибка удаления из избранного' });
  }
});

// Check if job is in favorites
router.get('/check/:jobId', authenticateToken, async (req, res) => {
  try {
    const { data: favorite } = await supabase
      .from('sc_favorites')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('job_id', req.params.jobId)
      .single();

    res.json({ isFavorite: !!favorite });
  } catch (error) {
    console.error('Check favorite error:', error);
    res.status(500).json({ error: 'Ошибка проверки избранного' });
  }
});

module.exports = router;
