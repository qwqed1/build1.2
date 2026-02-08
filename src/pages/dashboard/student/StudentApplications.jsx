import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, Clock, Eye, CheckCircle2, XCircle, Loader2, Trash2 } from 'lucide-react'
import Card from '../../../components/ui/Card'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import { applicationsAPI } from '../../../services/api'

const statusConfig = {
  pending: { label: 'На рассмотрении', variant: 'default', icon: Clock },
  viewed: { label: 'Просмотрено', variant: 'primary', icon: Eye },
  accepted: { label: 'Приглашение', variant: 'success', icon: CheckCircle2 },
  rejected: { label: 'Отказ', variant: 'error', icon: XCircle },
}

function StudentApplications() {
  const [applications, setApplications] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadApplications()
  }, [])

  const loadApplications = async () => {
    try {
      const data = await applicationsAPI.getAll()
      setApplications(data)
    } catch (error) {
      console.error('Load applications error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = async (id) => {
    if (!confirm('Отменить отклик на эту вакансию?')) return

    try {
      await applicationsAPI.cancel(id)
      setApplications(applications.filter((a) => a.id !== id))
    } catch (error) {
      console.error('Cancel error:', error)
    }
  }

  const filteredApplications = applications.filter((app) => {
    if (filter === 'all') return true
    return app.status === filter
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Мои отклики</h1>
        <p className="text-[var(--text-secondary)]">
          Отслеживайте статус ваших откликов на вакансии
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card
          className={`cursor-pointer ${filter === 'all' ? 'ring-2 ring-primary-500' : ''}`}
          onClick={() => setFilter('all')}
        >
          <div className="text-2xl font-bold">{applications.length}</div>
          <div className="text-sm text-[var(--text-muted)]">Всего</div>
        </Card>
        <Card
          className={`cursor-pointer ${filter === 'pending' ? 'ring-2 ring-primary-500' : ''}`}
          onClick={() => setFilter('pending')}
        >
          <div className="text-2xl font-bold text-yellow-500">
            {applications.filter((a) => a.status === 'pending').length}
          </div>
          <div className="text-sm text-[var(--text-muted)]">Ожидают</div>
        </Card>
        <Card
          className={`cursor-pointer ${filter === 'viewed' ? 'ring-2 ring-primary-500' : ''}`}
          onClick={() => setFilter('viewed')}
        >
          <div className="text-2xl font-bold text-blue-500">
            {applications.filter((a) => a.status === 'viewed').length}
          </div>
          <div className="text-sm text-[var(--text-muted)]">Просмотрено</div>
        </Card>
        <Card
          className={`cursor-pointer ${filter === 'accepted' ? 'ring-2 ring-primary-500' : ''}`}
          onClick={() => setFilter('accepted')}
        >
          <div className="text-2xl font-bold text-green-500">
            {applications.filter((a) => a.status === 'accepted').length}
          </div>
          <div className="text-sm text-[var(--text-muted)]">Приглашения</div>
        </Card>
      </div>

      {/* Applications List */}
      {filteredApplications.length > 0 ? (
        <div className="space-y-4">
          {filteredApplications.map((app, index) => {
            const status = statusConfig[app.status]
            return (
              <Card
                key={app.id}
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
                        <Link
                          to={`/jobs/${app.job_id}`}
                          className="text-lg font-semibold hover:text-primary-500"
                        >
                          {app.title}
                        </Link>
                        <p className="text-[var(--text-secondary)]">{app.company}</p>
                      </div>
                      <Badge variant={status.variant}>
                        {status.icon && <status.icon className="w-3 h-3 mr-1" />}
                        {status.label}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--text-muted)]">
                      <span>{app.location}</span>
                      <span>{app.salary}</span>
                      <span>
                        Отклик: {new Date(app.created_at).toLocaleDateString('ru-RU')}
                      </span>
                    </div>
                  </div>
                  {app.status === 'pending' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                      onClick={() => handleCancel(app.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="text-center py-12">
          <Briefcase className="w-12 h-12 mx-auto text-neutral-300 dark:text-neutral-600 mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            {filter === 'all' ? 'Нет откликов' : 'Нет откликов с таким статусом'}
          </h3>
          <p className="text-[var(--text-secondary)] mb-4">
            Начните откликаться на интересующие вас вакансии
          </p>
          <Link to="/jobs">
            <Button variant="primary">Найти вакансии</Button>
          </Link>
        </Card>
      )}
    </div>
  )
}

export default StudentApplications
