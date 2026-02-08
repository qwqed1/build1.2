import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  MapPin,
  Briefcase,
  Clock,
  Filter,
  X,
  Heart,
  ChevronDown,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import { mockJobs, filterOptions } from '../../services/mockData'
import { cn } from '../../utils/cn'

const formatLabels = {
  office: 'Офис',
  remote: 'Удалённо',
  hybrid: 'Гибрид',
}

const typeLabels = {
  fulltime: 'Полная',
  parttime: 'Частичная',
  internship: 'Стажировка',
  project: 'Проект',
}

function JobCatalog() {
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    type: [],
    format: [],
    experience: [],
  })

  const filteredJobs = useMemo(() => {
    return mockJobs.filter((job) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchesSearch =
          job.title.toLowerCase().includes(query) ||
          job.company.toLowerCase().includes(query) ||
          job.skills.some((skill) => skill.toLowerCase().includes(query))
        if (!matchesSearch) return false
      }

      // Type filter
      if (filters.type.length > 0 && !filters.type.includes(job.type)) {
        return false
      }

      // Format filter
      if (filters.format.length > 0 && !filters.format.includes(job.format)) {
        return false
      }

      // Experience filter
      if (filters.experience.length > 0 && !filters.experience.includes(job.experience)) {
        return false
      }

      return true
    })
  }, [searchQuery, filters])

  const toggleFilter = (category, value) => {
    setFilters((prev) => ({
      ...prev,
      [category]: prev[category].includes(value)
        ? prev[category].filter((v) => v !== value)
        : [...prev[category], value],
    }))
  }

  const clearFilters = () => {
    setFilters({ type: [], format: [], experience: [] })
  }

  const activeFiltersCount =
    filters.type.length + filters.format.length + filters.experience.length

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">
            Каталог вакансий
          </h1>
          <p className="text-[var(--text-secondary)]">
            Найдено {filteredJobs.length} вакансий
          </p>
        </div>

        {/* Search & Filters */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Поиск по должности, компании или навыкам..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<Search className="w-5 h-5" />}
              />
            </div>
            <Button
              variant={activeFiltersCount > 0 ? 'primary' : 'outline'}
              onClick={() => setShowFilters(!showFilters)}
              className="sm:w-auto"
            >
              <Filter className="w-4 h-4" />
              Фильтры
              {activeFiltersCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-white/20 text-xs">
                  {activeFiltersCount}
                </span>
              )}
            </Button>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <Card className="animate-slide-up">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Фильтры</h3>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-primary-500 hover:underline"
                  >
                    Сбросить все
                  </button>
                )}
              </div>

              <div className="grid sm:grid-cols-3 gap-6">
                {/* Type */}
                <div>
                  <h4 className="text-sm font-medium mb-2">Тип занятости</h4>
                  <div className="space-y-2">
                    {filterOptions.type.map((option) => (
                      <label
                        key={option.value}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={filters.type.includes(option.value)}
                          onChange={() => toggleFilter('type', option.value)}
                          className="w-4 h-4 rounded border-neutral-300 text-primary-500 focus:ring-primary-500"
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Format */}
                <div>
                  <h4 className="text-sm font-medium mb-2">Формат работы</h4>
                  <div className="space-y-2">
                    {filterOptions.format.map((option) => (
                      <label
                        key={option.value}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={filters.format.includes(option.value)}
                          onChange={() => toggleFilter('format', option.value)}
                          className="w-4 h-4 rounded border-neutral-300 text-primary-500 focus:ring-primary-500"
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Experience */}
                <div>
                  <h4 className="text-sm font-medium mb-2">Опыт работы</h4>
                  <div className="space-y-2">
                    {filterOptions.experience.map((option) => (
                      <label
                        key={option.value}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={filters.experience.includes(option.value)}
                          onChange={() => toggleFilter('experience', option.value)}
                          className="w-4 h-4 rounded border-neutral-300 text-primary-500 focus:ring-primary-500"
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Active Filters Tags */}
          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap gap-2">
              {filters.type.map((value) => (
                <button
                  key={value}
                  onClick={() => toggleFilter('type', value)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-sm"
                >
                  {filterOptions.type.find((o) => o.value === value)?.label}
                  <X className="w-3 h-3" />
                </button>
              ))}
              {filters.format.map((value) => (
                <button
                  key={value}
                  onClick={() => toggleFilter('format', value)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-sm"
                >
                  {filterOptions.format.find((o) => o.value === value)?.label}
                  <X className="w-3 h-3" />
                </button>
              ))}
              {filters.experience.map((value) => (
                <button
                  key={value}
                  onClick={() => toggleFilter('experience', value)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-sm"
                >
                  {filterOptions.experience.find((o) => o.value === value)?.label}
                  <X className="w-3 h-3" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Jobs Grid */}
        {filteredJobs.length > 0 ? (
          <div className="grid gap-4">
            {filteredJobs.map((job, index) => (
              <Link
                key={job.id}
                to={`/jobs/${job.id}`}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <Card hoverable className="flex flex-col sm:flex-row gap-4">
                  {/* Company Logo */}
                  <div className="w-14 h-14 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                    <Briefcase className="w-7 h-7 text-primary-600 dark:text-primary-400" />
                  </div>

                  {/* Job Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-semibold truncate">
                            {job.title}
                          </h3>
                          {job.isNew && (
                            <Badge variant="success" size="sm">
                              Новая
                            </Badge>
                          )}
                          {job.isFeatured && (
                            <Badge variant="accent" size="sm">
                              Топ
                            </Badge>
                          )}
                        </div>
                        <p className="text-[var(--text-secondary)] mb-2">
                          {job.company}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          // Toggle favorite logic here
                        }}
                        className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                      >
                        <Heart className="w-5 h-5 text-neutral-400 hover:text-red-500" />
                      </button>
                    </div>

                    {/* Meta */}
                    <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--text-secondary)] mb-3">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-4 h-4" />
                        {typeLabels[job.type]}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatLabels[job.format]}
                      </span>
                    </div>

                    {/* Skills */}
                    <div className="flex flex-wrap gap-2">
                      {job.skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-xs"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.skills.length > 4 && (
                        <span className="px-2 py-1 text-xs text-[var(--text-muted)]">
                          +{job.skills.length - 4}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Salary */}
                  <div className="sm:text-right shrink-0">
                    <div className="text-lg font-semibold text-primary-500">
                      {job.salary}
                    </div>
                    <div className="text-sm text-[var(--text-muted)]">
                      в месяц
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
            <Briefcase className="w-12 h-12 mx-auto text-neutral-300 dark:text-neutral-600 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Вакансии не найдены</h3>
            <p className="text-[var(--text-secondary)] mb-4">
              Попробуйте изменить параметры поиска
            </p>
            <Button variant="outline" onClick={clearFilters}>
              Сбросить фильтры
            </Button>
          </Card>
        )}
      </div>
    </div>
  )
}

export default JobCatalog
