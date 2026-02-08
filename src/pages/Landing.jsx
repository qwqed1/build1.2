import { Link } from 'react-router-dom'
import {
  Sparkles,
  Target,
  Briefcase,
  TrendingUp,
  Users,
  Shield,
  ArrowRight,
  CheckCircle2,
  Star,
} from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { mockJobs } from '../services/mockData'

const features = [
  {
    icon: Sparkles,
    title: 'ИИ-рекомендации',
    description: 'Умный алгоритм подбирает вакансии на основе ваших навыков и предпочтений',
  },
  {
    icon: Target,
    title: 'Точное соответствие',
    description: 'Находите работу, которая действительно подходит вашему профилю',
  },
  {
    icon: TrendingUp,
    title: 'Карьерный рост',
    description: 'Получайте рекомендации по развитию навыков и карьерного пути',
  },
  {
    icon: Shield,
    title: 'Проверенные компании',
    description: 'Работайте только с надёжными работодателями',
  },
]

const stats = [
  { value: '10,000+', label: 'Вакансий' },
  { value: '5,000+', label: 'Компаний' },
  { value: '50,000+', label: 'Студентов' },
  { value: '95%', label: 'Довольных' },
]

const testimonials = [
  {
    name: 'Алексей М.',
    role: 'Frontend Developer в Яндекс',
    text: 'Благодаря SmartCareer я нашёл свою первую работу ещё на 3 курсе. ИИ-рекомендации реально работают!',
    rating: 5,
  },
  {
    name: 'Мария К.',
    role: 'Data Analyst в Сбер',
    text: 'Платформа помогла не только найти стажировку, но и понять, какие навыки нужно развивать.',
    rating: 5,
  },
  {
    name: 'Дмитрий С.',
    role: 'Product Manager в Тинькофф',
    text: 'Удобный интерфейс и качественные вакансии. Рекомендую всем студентам!',
    rating: 5,
  },
]

function Landing() {
  const featuredJobs = mockJobs.filter((job) => job.isFeatured).slice(0, 3)

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32">
        {/* Background decorations */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-sm font-medium mb-6 animate-fade-in">
              <Sparkles className="w-4 h-4" />
              Новый способ найти работу мечты
            </div>

            {/* Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 animate-slide-up">
              Начни карьеру с
              <span className="gradient-text"> умным помощником</span>
            </h1>

            {/* Subheading */}
            <p className="text-lg sm:text-xl text-[var(--text-secondary)] mb-8 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.1s' }}>
              SmartCareer использует искусственный интеллект, чтобы подобрать
              идеальные вакансии и стажировки именно для тебя
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Link to="/register">
                <Button variant="accent" size="lg">
                  Начать бесплатно
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/jobs">
                <Button variant="outline" size="lg">
                  Смотреть вакансии
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 animate-fade-in" style={{ animationDelay: '0.3s' }}>
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-3xl sm:text-4xl font-bold gradient-text">
                    {stat.value}
                  </div>
                  <div className="text-sm text-[var(--text-muted)] mt-1">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-[var(--bg-secondary)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Почему SmartCareer?
            </h2>
            <p className="text-[var(--text-secondary)] max-w-2xl mx-auto">
              Мы создали платформу, которая действительно помогает студентам
              находить работу и развивать карьеру
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card
                key={feature.title}
                hoverable
                className="text-center animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">Популярные вакансии</h2>
              <p className="text-[var(--text-secondary)]">
                Лучшие предложения от проверенных компаний
              </p>
            </div>
            <Link to="/jobs" className="hidden sm:block">
              <Button variant="outline">
                Все вакансии
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredJobs.map((job, index) => (
              <Link
                key={job.id}
                to={`/jobs/${job.id}`}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <Card hoverable className="h-full">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                      <Briefcase className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                    </div>
                    {job.isNew && (
                      <span className="px-2 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs font-medium">
                        Новая
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold mb-1">{job.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)] mb-3">
                    {job.company} • {job.location}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {job.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                  <div className="text-sm font-medium text-primary-500">
                    {job.salary}
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Link to="/jobs">
              <Button variant="outline" className="w-full">
                Все вакансии
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-[var(--bg-secondary)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Как это работает?
            </h2>
            <p className="text-[var(--text-secondary)] max-w-2xl mx-auto">
              Всего три шага до работы твоей мечты
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Создай профиль',
                description: 'Заполни информацию о себе, навыках и опыте',
              },
              {
                step: '02',
                title: 'Получи рекомендации',
                description: 'ИИ проанализирует твой профиль и подберёт вакансии',
              },
              {
                step: '03',
                title: 'Откликайся и работай',
                description: 'Отправляй отклики и начинай строить карьеру',
              },
            ].map((item, index) => (
              <div
                key={item.step}
                className="relative text-center animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="text-6xl font-bold text-primary-200 dark:text-primary-900/50 mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-[var(--text-secondary)]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Отзывы пользователей
            </h2>
            <p className="text-[var(--text-secondary)] max-w-2xl mx-auto">
              Узнай, что говорят студенты, которые уже нашли работу
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <Card
                key={testimonial.name}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-5 h-5 fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
                <p className="text-[var(--text-secondary)] mb-4">
                  "{testimonial.text}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <div className="font-medium">{testimonial.name}</div>
                    <div className="text-sm text-[var(--text-muted)]">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl gradient-primary p-8 sm:p-12 lg:p-16">
            {/* Decorations */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />

            <div className="relative z-10 text-center text-white">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
                Готов начать карьеру?
              </h2>
              <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
                Присоединяйся к тысячам студентов, которые уже нашли работу
                своей мечты с помощью SmartCareer
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/register">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="bg-white text-primary-600 hover:bg-white/90"
                  >
                    Создать аккаунт бесплатно
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
              </div>
              <div className="mt-6 flex items-center justify-center gap-6 text-sm text-white/70">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Бесплатно
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Без карты
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Быстрый старт
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Landing
