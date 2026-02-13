const express = require('express');
const supabase = require('../lib/supabase');
const { authenticateToken, optionalAuth, requireRole } = require('../lib/auth');

const router = express.Router();

// Get all jobs (public)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { search, type, format, experience, limit = 50, offset = 0 } = req.query;

    let query = supabase
      .from('sc_jobs')
      .select('*, sc_companies(name, logo)')
      .eq('is_active', true)
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false })
      .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1);

    if (search) {
      query = query.or(`title.ilike.%${search}%,skills.cs.["${search}"]`);
    }

    if (type) {
      query = query.eq('type', type);
    }

    if (format) {
      query = query.eq('format', format);
    }

    if (experience) {
      query = query.eq('experience', experience);
    }

    const { data: jobs, error } = await query;
    if (error) throw error;

    const parsedJobs = (jobs || []).map(job => ({
      ...job,
      company: job.sc_companies?.name,
      companyLogo: job.sc_companies?.logo,
      sc_companies: undefined,
      requirements: job.requirements || [],
      benefits: job.benefits || [],
      skills: job.skills || [],
      isNew: (Date.now() - new Date(job.created_at).getTime()) < 3 * 24 * 60 * 60 * 1000,
      isFeatured: !!job.is_featured
    }));

    res.json(parsedJobs);
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Ошибка получения вакансий' });
  }
});

// Get employer's jobs - must be before /:id
router.get('/my/list', authenticateToken, requireRole('employer'), async (req, res) => {
  try {
    const { data: company } = await supabase
      .from('sc_companies')
      .select('id')
      .eq('user_id', req.user.id)
      .single();

    if (!company) {
      return res.json([]);
    }

    const { data: jobs, error } = await supabase
      .from('sc_jobs')
      .select('*, sc_applications(id)')
      .eq('company_id', company.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const parsedJobs = (jobs || []).map(job => ({
      ...job,
      requirements: job.requirements || [],
      benefits: job.benefits || [],
      skills: job.skills || [],
      applicationsCount: job.sc_applications?.length || 0,
      sc_applications: undefined
    }));

    res.json(parsedJobs);
  } catch (error) {
    console.error('Get my jobs error:', error);
    res.status(500).json({ error: 'Ошибка получения вакансий' });
  }
});

// Get single job
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { data: job, error } = await supabase
      .from('sc_jobs')
      .select('*, sc_companies(name, logo, description, industry, size, website, location)')
      .eq('id', req.params.id)
      .single();

    if (error || !job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    // Increment views
    await supabase
      .from('sc_jobs')
      .update({ views: (job.views || 0) + 1 })
      .eq('id', req.params.id);

    const parsedJob = {
      ...job,
      company: job.sc_companies?.name,
      companyLogo: job.sc_companies?.logo,
      companyDescription: job.sc_companies?.description,
      industry: job.sc_companies?.industry,
      companySize: job.sc_companies?.size,
      website: job.sc_companies?.website,
      companyLocation: job.sc_companies?.location,
      sc_companies: undefined,
      requirements: job.requirements || [],
      benefits: job.benefits || [],
      skills: job.skills || [],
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
router.post('/', authenticateToken, requireRole('employer'), async (req, res) => {
  try {
    const { title, description, requirements, benefits, skills, location, type, format, experience, salary } = req.body;

    const { data: company } = await supabase
      .from('sc_companies')
      .select('id')
      .eq('user_id', req.user.id)
      .single();

    if (!company) {
      return res.status(400).json({ error: 'Сначала создайте профиль компании' });
    }

    const { data: job, error } = await supabase
      .from('sc_jobs')
      .insert({
        company_id: company.id,
        title,
        description,
        requirements: requirements || [],
        benefits: benefits || [],
        skills: skills || [],
        location,
        type,
        format,
        experience,
        salary
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(job);
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Ошибка создания вакансии' });
  }
});

// Update job
router.put('/:id', authenticateToken, requireRole('employer'), async (req, res) => {
  try {
    // Verify ownership
    const { data: job } = await supabase
      .from('sc_jobs')
      .select('id, company_id, sc_companies!inner(user_id)')
      .eq('id', req.params.id)
      .eq('sc_companies.user_id', req.user.id)
      .single();

    if (!job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    const { title, description, requirements, benefits, skills, location, type, format, experience, salary, is_active } = req.body;
    const updates = { updated_at: new Date().toISOString() };
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (requirements !== undefined) updates.requirements = requirements;
    if (benefits !== undefined) updates.benefits = benefits;
    if (skills !== undefined) updates.skills = skills;
    if (location !== undefined) updates.location = location;
    if (type !== undefined) updates.type = type;
    if (format !== undefined) updates.format = format;
    if (experience !== undefined) updates.experience = experience;
    if (salary !== undefined) updates.salary = salary;
    if (is_active !== undefined) updates.is_active = is_active;

    const { data: updated, error } = await supabase
      .from('sc_jobs')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    res.json(updated);
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ error: 'Ошибка обновления вакансии' });
  }
});

// Delete job
router.delete('/:id', authenticateToken, requireRole('employer'), async (req, res) => {
  try {
    const { data: job } = await supabase
      .from('sc_jobs')
      .select('id, sc_companies!inner(user_id)')
      .eq('id', req.params.id)
      .eq('sc_companies.user_id', req.user.id)
      .single();

    if (!job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    const { error } = await supabase.from('sc_jobs').delete().eq('id', req.params.id);
    if (error) throw error;

    res.json({ message: 'Вакансия удалена' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Ошибка удаления вакансии' });
  }
});

module.exports = router;
