const express = require('express');
const supabase = require('../lib/supabase');
const { authenticateToken, requireRole } = require('../lib/auth');

const router = express.Router();

// Get my applications (student)
router.get('/', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const { data: applications, error } = await supabase
      .from('sc_applications')
      .select('*, sc_jobs(title, salary, location, type, format, company_id, sc_companies(name, logo))')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const parsed = (applications || []).map(a => ({
      ...a,
      title: a.sc_jobs?.title,
      salary: a.sc_jobs?.salary,
      location: a.sc_jobs?.location,
      type: a.sc_jobs?.type,
      format: a.sc_jobs?.format,
      company: a.sc_jobs?.sc_companies?.name,
      companyLogo: a.sc_jobs?.sc_companies?.logo,
      sc_jobs: undefined
    }));

    res.json(parsed);
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: 'Ошибка получения откликов' });
  }
});

// Get candidates for employer's jobs
router.get('/candidates', authenticateToken, requireRole('employer'), async (req, res) => {
  try {
    const { jobId, status } = req.query;

    // Get company
    const { data: company } = await supabase
      .from('sc_companies')
      .select('id')
      .eq('user_id', req.user.id)
      .single();

    if (!company) return res.json([]);

    let query = supabase
      .from('sc_applications')
      .select('*, sc_users(name, email, avatar), sc_student_profiles:sc_users!inner(sc_student_profiles(city, university, skills)), sc_jobs!inner(title, company_id)')
      .eq('sc_jobs.company_id', company.id)
      .order('created_at', { ascending: false });

    if (jobId) {
      query = query.eq('job_id', jobId);
    }
    if (status) {
      query = query.eq('status', status);
    }

    const { data: candidates, error } = await query;

    if (error) {
      // Fallback: simpler query without nested joins
      const { data: apps } = await supabase
        .from('sc_applications')
        .select('*')
        .order('created_at', { ascending: false });

      // Get job ids for this employer
      const { data: companyJobs } = await supabase
        .from('sc_jobs')
        .select('id, title')
        .eq('company_id', company.id);

      const jobIds = (companyJobs || []).map(j => j.id);
      const jobMap = {};
      (companyJobs || []).forEach(j => { jobMap[j.id] = j.title; });

      let filtered = (apps || []).filter(a => jobIds.includes(a.job_id));
      if (jobId) filtered = filtered.filter(a => a.job_id === parseInt(jobId));
      if (status) filtered = filtered.filter(a => a.status === status);

      // Enrich with user data
      const userIds = [...new Set(filtered.map(a => a.user_id))];
      const enriched = [];

      for (const app of filtered) {
        const { data: userData } = await supabase
          .from('sc_users')
          .select('name, email, avatar')
          .eq('id', app.user_id)
          .single();

        const { data: profileData } = await supabase
          .from('sc_student_profiles')
          .select('city, university, skills')
          .eq('user_id', app.user_id)
          .single();

        enriched.push({
          ...app,
          name: userData?.name,
          email: userData?.email,
          avatar: userData?.avatar,
          city: profileData?.city,
          university: profileData?.university,
          skills: profileData?.skills || [],
          jobTitle: jobMap[app.job_id]
        });
      }

      return res.json(enriched);
    }

    const parsed = (candidates || []).map(c => ({
      ...c,
      name: c.sc_users?.name,
      email: c.sc_users?.email,
      avatar: c.sc_users?.avatar,
      city: c.sc_student_profiles?.sc_student_profiles?.city,
      university: c.sc_student_profiles?.sc_student_profiles?.university,
      skills: c.sc_student_profiles?.sc_student_profiles?.skills || [],
      jobTitle: c.sc_jobs?.title,
      sc_users: undefined,
      sc_student_profiles: undefined,
      sc_jobs: undefined
    }));

    res.json(parsed);
  } catch (error) {
    console.error('Get candidates error:', error);
    res.status(500).json({ error: 'Ошибка получения кандидатов' });
  }
});

// Apply to job
router.post('/', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;

    // Check if already applied
    const { data: existing } = await supabase
      .from('sc_applications')
      .select('id')
      .eq('job_id', jobId)
      .eq('user_id', req.user.id)
      .single();

    if (existing) {
      return res.status(409).json({ error: 'Вы уже откликнулись на эту вакансию' });
    }

    // Check if job exists
    const { data: job } = await supabase
      .from('sc_jobs')
      .select('id')
      .eq('id', jobId)
      .eq('is_active', true)
      .single();

    if (!job) {
      return res.status(404).json({ error: 'Вакансия не найдена' });
    }

    const { data: application, error } = await supabase
      .from('sc_applications')
      .insert({ job_id: jobId, user_id: req.user.id, cover_letter: coverLetter || null })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(application);
  } catch (error) {
    console.error('Apply error:', error);
    res.status(500).json({ error: 'Ошибка отклика на вакансию' });
  }
});

// Cancel application
router.delete('/:id', authenticateToken, requireRole('student'), async (req, res) => {
  try {
    const { data: application } = await supabase
      .from('sc_applications')
      .select('*')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .single();

    if (!application) {
      return res.status(404).json({ error: 'Отклик не найден' });
    }

    const { error } = await supabase.from('sc_applications').delete().eq('id', req.params.id);
    if (error) throw error;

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

    // Get company
    const { data: company } = await supabase
      .from('sc_companies')
      .select('id')
      .eq('user_id', req.user.id)
      .single();

    if (!company) {
      return res.status(404).json({ error: 'Отклик не найден' });
    }

    // Verify ownership via job -> company
    const { data: application } = await supabase
      .from('sc_applications')
      .select('*, sc_jobs!inner(company_id)')
      .eq('id', req.params.id)
      .eq('sc_jobs.company_id', company.id)
      .single();

    if (!application) {
      return res.status(404).json({ error: 'Отклик не найден' });
    }

    const { data: updated, error } = await supabase
      .from('sc_applications')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    res.json(updated);
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Ошибка обновления статуса' });
  }
});

module.exports = router;
