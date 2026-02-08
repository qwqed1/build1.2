import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Briefcase,
  Clock,
  Calendar,
  Heart,
  Share2,
  CheckCircle2,
  Building2,
  Users,
  Globe,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import { mockJobs } from '../../services/mockData'
import { useAuthStore } from '../../store/authStore'

const formatLabels = {
  office: 'Офис',
  remote: 'Удалённо',
  hybrid: 'Гибрид',
}

const typeLabels = {
  fulltime: 'Полная занятость',
  parttime: 'Частичная занятость',
  internship: 'Стажировка',
  project: 'Проектная работа',
}

const experienceLabels = {
  intern: 'Без опыта / Стажёр',
  junior: 'Junior (до 1 года)',
  middle: 'Middle (1-3 года)',
}

function JobDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [job, setJob] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isFavorite, setIsFavorite] = useState(false)
  const [hasApplied, setHasApplied] = useState(false)

  useEffect(() => {
    // Simulate API call
    setIsLoading(true)
    setTimeout(() => {
      const foundJob = mockJobs.find((j) => j.id === id)
      setJob(foundJob || null)
      setIsLoading(false)
    }, 500)
  }, [id])

  const handleApply = () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    setHasApplied(true)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!job) {
    return (
      <div className="min-h-screen py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Briefcase className="w-16 h-16 mx-auto text-neutral-300 dark:text-neutral-600 mb-4" />
          <h1 className="text-2xl font-bold mb-2">Вакансия не найдена</h1>
          <p className="text-[var(--text-secondary)] mb-6">
            Возможно, она была удалена или перемещена
          </p>
          <Link to="/jobs">
            <Button variant="primary">Вернуться к вакансиям</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-primary-500 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к вакансиям
        </Link>

        {/* Header */}
        <div className="flex flex-col sm:flex-row gap-6 mb-8 animate-fade-in">
          <div className="w-20 h-20 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
            <Briefcase className="w-10 h-10 text-primary-600 dark:text-primary-400" />
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between gap-4 mb-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  {job.isNew && <Badge variant="success">Новая</Badge>}
                  {job.isFeatured && <Badge variant="accent">Топ</Badge>}
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold">{job.title}</h1>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsFavorite(!isFavorite)}
                  className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  <Heart
                    className={`w-6 h-6 ${
                      isFavorite
                        ? 'fill-red-500 text-red-500'
                        : 'text-neutral-400'
                    }`}
                  />
                </button>
                <button className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
                  <Share2 className="w-6 h-6 text-neutral-400" />
                </button>
              </div>
            </div>
            <p className="text-lg text-[var(--text-secondary)]">{job.company}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6 animate-slide-up">
            {/* Meta Info */}
            <Card>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <div className="flex items-center gap-2 text-[var(--text-muted)] text-sm mb-1">
                    <MapPin className="w-4 h-4" />
                    Локация
                  </div>
                  <div className="font-medium">{job.location}</div>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-[var(--text-muted)] text-sm mb-1">
                    <Briefcase className="w-4 h-4" />
                    Тип
                  </div>
                  <div className="font-medium">{typeLabels[job.type]}</div>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-[var(--text-muted)] text-sm mb-1">
                    <Clock className="w-4 h-4" />
                    Формат
                  </div>
                  <div className="font-medium">{formatLabels[job.format]}</div>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-[var(--text-muted)] text-sm mb-1">
                    <Calendar className="w-4 h-4" />
                    Опубликовано
                  </div>
                  <div className="font-medium">
                    {new Date(job.postedAt).toLocaleDateString('ru-RU')}
                  </div>
                </div>
              </div>
            </Card>

            {/* Description */}
            <Card>
              <h2 className="text-xl font-semibold mb-4">Описание</h2>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                {job.description}
              </p>
            </Card>

            {/* Requirements */}
            <Card>
              <h2 className="text-xl font-semibold mb-4">Требования</h2>
              <ul className="space-y-3">
                {job.requirements.map((req, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                    <span className="text-[var(--text-secondary)]">{req}</span>
                  </li>
                ))}
              </ul>
            </Card>

            {/* Skills */}
            <Card>
              <h2 className="text-xl font-semibold mb-4">Навыки</h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <Badge key={skill} variant="primary" size="lg">
                    {skill}
                  </Badge>
                ))}
              </div>
            </Card>

            {/* Benefits */}
            <Card>
              <h2 className="text-xl font-semibold mb-4">Преимущества</h2>
              <ul className="space-y-3">
                {job.benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary-500 shrink-0 mt-0.5" />
                    <span className="text-[var(--text-secondary)]">{benefit}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            {/* Apply Card */}
            <Card className="sticky top-24">
              <div className="text-2xl font-bold text-primary-500 mb-1">
                {job.salary}
              </div>
              <div className="text-sm text-[var(--text-muted)] mb-4">
                {experienceLabels[job.experience]}
              </div>

              {hasApplied ? (
                <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-center mb-4">
                  <CheckCircle2 className="w-8 h-8 mx-auto mb-2" />
                  <div className="font-medium">Отклик отправлен!</div>
                  <div className="text-sm">Мы уведомим вас о результате</div>
                </div>
              ) : (
                <Button
                  variant="accent"
                  size="lg"
                  className="w-full mb-4"
                  onClick={handleApply}
                >
                  Откликнуться
                </Button>
              )}

              <p className="text-xs text-[var(--text-muted)] text-center">
                Ваш профиль будет отправлен работодателю
              </p>
            </Card>

            {/* Company Card */}
            <Card>
              <h3 className="font-semibold mb-4">О компании</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-neutral-500" />
                </div>
                <div>
                  <div className="font-medium">{job.company}</div>
                  <div className="text-sm text-[var(--text-muted)]">
                    IT / Технологии
                  </div>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <Users className="w-4 h-4" />
                  50-100 сотрудников
                </div>
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <Globe className="w-4 h-4" />
                  company.example.com
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default JobDetails
