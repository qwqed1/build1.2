import { Link } from 'react-router-dom'
import {
  FileText,
  Briefcase,
  Heart,
  TrendingUp,
  Bell,
  ChevronRight,
  CheckCircle2,
  Clock,
  Eye,
} from 'lucide-react'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { useAuthStore } from '../../store/authStore'
import { mockJobs } from '../../services/mockData'

const quickActions = [
  { label: 'Редактировать профиль', href: '/dashboard/student/profile', icon: FileText },
  { label: 'Моё резюме', href: '/dashboard/student/resume', icon: FileText },
  { label: 'Найти вакансии', href: '/jobs', icon: Briefcase },
  { label: 'Избранное', href: '/dashboard/student/favorites', icon: Heart },
]

const applicationStatuses = {
  pending: { label: 'На рассмотрении', variant: 'default', icon: Clock },
  viewed: { label: 'Просмотрено', variant: 'primary', icon: Eye },
  accepted: { label: 'Приглашение', variant: 'success', icon: CheckCircle2 },
  rejected: { label: 'Отказ', variant: 'error', icon: null },
}

function StudentDashboard() {
  const { user } = useAuthStore()
  const userName = user?.name || 'Студент'

  // Mock applications data
  const applications = [
    { jobId: '1', status: 'pending', appliedAt: '2026-01-26' },
    { jobId: '3', status: 'viewed', appliedAt: '2026-01-24' },
  ]

  // Recommended jobs (mock)
  const recommendedJobs = mockJobs.slice(0, 3)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">
          Привет, {userName.split(' ')[0]}! 👋
        </h1>
        <p className="text-[var(--text-secondary)]">
          Вот что происходит с вашими заявками сегодня
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <div className="text-2xl font-bold">{applications.length}</div>
              <div className="text-sm text-[var(--text-muted)]">Откликов</div>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Eye className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <div className="text-2xl font-bold">
                {applications.filter((a) => a.status === 'viewed').length}
              </div>
              <div className="text-sm text-[var(--text-muted)]">Просмотрено</div>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <Heart className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <div className="text-2xl font-bold">5</div>
              <div className="text-sm text-[var(--text-muted)]">В избранном</div>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent-100 dark:bg-accent-900/30 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-accent-600 dark:text-accent-400" />
            </div>
            <div>
              <div className="text-2xl font-bold">72%</div>
              <div className="text-sm text-[var(--text-muted)]">Профиль</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">Быстрые действия</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              to={action.href}
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                <action.icon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <span className="text-sm text-center">{action.label}</span>
            </Link>
          ))}
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Мои отклики</h2>
            <Link
              to="/dashboard/student/applications"
              className="text-sm text-primary-500 hover:underline"
            >
              Все
            </Link>
          </div>
          <div className="space-y-3">
            {applications.map((app) => {
              const job = mockJobs.find((j) => j.id === app.jobId)
              if (!job) return null
              const status = applicationStatuses[app.status]
              return (
                <div
                  key={app.jobId}
                  className="flex items-center gap-3 p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{job.title}</div>
                    <div className="text-sm text-[var(--text-muted)]">
                      {job.company}
                    </div>
                  </div>
                  <Badge variant={status.variant} size="sm">
                    {status.label}
                  </Badge>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Recommended Jobs */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Рекомендации для вас</h2>
            <Link
              to="/jobs"
              className="text-sm text-primary-500 hover:underline"
            >
              Все
            </Link>
          </div>
          <div className="space-y-3">
            {recommendedJobs.map((job) => (
              <Link
                key={job.id}
                to={`/jobs/${job.id}`}
                className="flex items-center gap-3 p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{job.title}</div>
                  <div className="text-sm text-[var(--text-muted)]">
                    {job.company} • {job.salary}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-neutral-400" />
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {/* Profile Completion Banner */}
      <Card className="gradient-primary text-white">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-1">
              Заполните профиль на 100%
            </h3>
            <p className="text-white/80 text-sm">
              Завершённый профиль повышает шансы получить отклик от работодателя
            </p>
          </div>
          <Link to="/dashboard/student/profile">
            <Button
              variant="secondary"
              className="bg-white text-primary-600 hover:bg-white/90"
            >
              Заполнить профиль
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}

export default StudentDashboard
