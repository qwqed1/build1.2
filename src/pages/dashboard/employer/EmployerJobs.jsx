import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, Plus, Eye, Users, Edit, Trash2, Loader2, ToggleLeft, ToggleRight } from 'lucide-react'
import Card from '../../../components/ui/Card'
import Button from '../../../components/ui/Button'
import Badge from '../../../components/ui/Badge'
import { jobsAPI } from '../../../services/api'

function EmployerJobs() {
  const [jobs, setJobs] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadJobs()
  }, [])

  const loadJobs = async () => {
    try {
      const data = await jobsAPI.getMyJobs()
      setJobs(data)
    } catch (error) {
      console.error('Load jobs error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const toggleActive = async (job) => {
    try {
      await jobsAPI.update(job.id, { is_active: job.is_active ? 0 : 1 })
      setJobs(jobs.map((j) => j.id === job.id ? { ...j, is_active: j.is_active ? 0 : 1 } : j))
    } catch (error) {
      console.error('Toggle error:', error)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Удалить эту вакансию?')) return

    try {
      await jobsAPI.delete(id)
      setJobs(jobs.filter((j) => j.id !== id))
    } catch (error) {
      console.error('Delete error:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Мои вакансии</h1>
          <p className="text-[var(--text-secondary)]">
            Управление вакансиями вашей компании
          </p>
        </div>
        <Link to="/dashboard/employer/jobs/new">
          <Button variant="accent">
            <Plus className="w-4 h-4" />
            Новая вакансия
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <div className="text-2xl font-bold">{jobs.length}</div>
          <div className="text-sm text-[var(--text-muted)]">Всего вакансий</div>
        </Card>
        <Card>
          <div className="text-2xl font-bold text-green-500">
            {jobs.filter((j) => j.is_active).length}
          </div>
          <div className="text-sm text-[var(--text-muted)]">Активных</div>
        </Card>
        <Card>
          <div className="text-2xl font-bold text-primary-500">
            {jobs.reduce((sum, j) => sum + (j.applicationsCount || 0), 0)}
          </div>
          <div className="text-sm text-[var(--text-muted)]">Откликов</div>
        </Card>
      </div>

      {/* Jobs List */}
      {jobs.length > 0 ? (
        <div className="space-y-4">
          {jobs.map((job, index) => (
            <Card
              key={job.id}
              className="animate-slide-up"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                  <Briefcase className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <h3 className="text-lg font-semibold">{job.title}</h3>
                      <p className="text-[var(--text-secondary)]">{job.location} • {job.salary}</p>
                    </div>
                    <Badge variant={job.is_active ? 'success' : 'default'}>
                      {job.is_active ? 'Активна' : 'Скрыта'}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--text-muted)] mb-3">
                    <span className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      {job.views || 0} просмотров
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {job.applicationsCount || 0} откликов
                    </span>
                    <span>
                      Создана: {new Date(job.created_at).toLocaleDateString('ru-RU')}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {job.skills?.slice(0, 4).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex sm:flex-col gap-2 shrink-0">
                  <button
                    onClick={() => toggleActive(job)}
                    className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    title={job.is_active ? 'Скрыть' : 'Активировать'}
                  >
                    {job.is_active ? (
                      <ToggleRight className="w-5 h-5 text-green-500" />
                    ) : (
                      <ToggleLeft className="w-5 h-5 text-neutral-400" />
                    )}
                  </button>
                  <Link
                    to={`/dashboard/employer/jobs/${job.id}/edit`}
                    className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <Edit className="w-5 h-5 text-neutral-500" />
                  </Link>
                  <button
                    onClick={() => handleDelete(job.id)}
                    className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <Briefcase className="w-12 h-12 mx-auto text-neutral-300 dark:text-neutral-600 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Нет вакансий</h3>
          <p className="text-[var(--text-secondary)] mb-4">
            Создайте первую вакансию для поиска кандидатов
          </p>
          <Link to="/dashboard/employer/jobs/new">
            <Button variant="accent">
              <Plus className="w-4 h-4" />
              Создать вакансию
            </Button>
          </Link>
        </Card>
      )}
    </div>
  )
}

export default EmployerJobs
