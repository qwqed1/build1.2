import { Link } from 'react-router-dom'
import {
  Briefcase,
  Users,
  Eye,
  TrendingUp,
  PlusCircle,
  ChevronRight,
  Clock,
  CheckCircle2,
} from 'lucide-react'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { useAuthStore } from '../../store/authStore'
import { mockJobs } from '../../services/mockData'

function EmployerDashboard() {
  const { user } = useAuthStore()
  const companyName = user?.company?.name || user?.name || 'Работодатель'

  // Mock data
  const myJobs = mockJobs.slice(0, 2)
  const recentCandidates = [
    { id: '1', name: 'Иван Петров', position: 'Frontend-разработчик', status: 'new' },
    { id: '2', name: 'Мария Сидорова', position: 'UI/UX Дизайнер', status: 'reviewed' },
    { id: '3', name: 'Алексей Козлов', position: 'Frontend-разработчик', status: 'interview' },
  ]

  const candidateStatuses = {
    new: { label: 'Новый', variant: 'primary' },
    reviewed: { label: 'Просмотрен', variant: 'default' },
    interview: { label: 'Собеседование', variant: 'success' },
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">
          Добро пожаловать, {companyName}! 🚀
        </h1>
        <p className="text-[var(--text-secondary)]">
          Управляйте вакансиями и находите лучших кандидатов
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
              <div className="text-2xl font-bold">{myJobs.length}</div>
              <div className="text-sm text-[var(--text-muted)]">Вакансий</div>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Users className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <div className="text-2xl font-bold">24</div>
              <div className="text-sm text-[var(--text-muted)]">Откликов</div>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent-100 dark:bg-accent-900/30 flex items-center justify-center">
              <Eye className="w-5 h-5 text-accent-600 dark:text-accent-400" />
            </div>
            <div>
              <div className="text-2xl font-bold">156</div>
              <div className="text-sm text-[var(--text-muted)]">Просмотров</div>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <div className="text-2xl font-bold">8</div>
              <div className="text-sm text-[var(--text-muted)]">Сегодня</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Action */}
      <Link to="/dashboard/employer/jobs/new">
        <Card hoverable className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
            <PlusCircle className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <div className="font-semibold">Создать новую вакансию</div>
            <div className="text-sm text-[var(--text-secondary)]">
              Опубликуйте вакансию и найдите идеального кандидата
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-neutral-400" />
        </Card>
      </Link>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* My Jobs */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Мои вакансии</h2>
            <Link
              to="/dashboard/employer/jobs"
              className="text-sm text-primary-500 hover:underline"
            >
              Все
            </Link>
          </div>
          <div className="space-y-3">
            {myJobs.map((job) => (
              <div
                key={job.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50"
              >
                <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{job.title}</div>
                  <div className="text-sm text-[var(--text-muted)]">
                    12 откликов • 56 просмотров
                  </div>
                </div>
                <Badge variant="success" size="sm">
                  Активна
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Candidates */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Новые кандидаты</h2>
            <Link
              to="/dashboard/employer/candidates"
              className="text-sm text-primary-500 hover:underline"
            >
              Все
            </Link>
          </div>
          <div className="space-y-3">
            {recentCandidates.map((candidate) => {
              const status = candidateStatuses[candidate.status]
              return (
                <div
                  key={candidate.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50"
                >
                  <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
                      {candidate.name.split(' ').map((n) => n[0]).join('')}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{candidate.name}</div>
                    <div className="text-sm text-[var(--text-muted)]">
                      {candidate.position}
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
      </div>

      {/* Tips */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">Советы по найму</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800/50">
            <Clock className="w-8 h-8 text-primary-500 mb-2" />
            <h3 className="font-medium mb-1">Отвечайте быстро</h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Кандидаты ценят быстрый отклик
            </p>
          </div>
          <div className="p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800/50">
            <CheckCircle2 className="w-8 h-8 text-green-500 mb-2" />
            <h3 className="font-medium mb-1">Детальное описание</h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Подробные вакансии привлекают больше откликов
            </p>
          </div>
          <div className="p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800/50">
            <TrendingUp className="w-8 h-8 text-accent-500 mb-2" />
            <h3 className="font-medium mb-1">Конкурентная зарплата</h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Укажите реальный диапазон зарплаты
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default EmployerDashboard
