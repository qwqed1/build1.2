import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Briefcase, MapPin, Clock, Loader2, Trash2 } from 'lucide-react'
import Card from '../../../components/ui/Card'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import { favoritesAPI } from '../../../services/api'

const formatLabels = {
  office: 'Офис',
  remote: 'Удалённо',
  hybrid: 'Гибрид',
}

function StudentFavorites() {
  const [favorites, setFavorites] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadFavorites()
  }, [])

  const loadFavorites = async () => {
    try {
      const data = await favoritesAPI.getAll()
      setFavorites(data)
    } catch (error) {
      console.error('Load favorites error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemove = async (jobId) => {
    try {
      await favoritesAPI.remove(jobId)
      setFavorites(favorites.filter((f) => f.id !== jobId))
    } catch (error) {
      console.error('Remove favorite error:', error)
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
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Избранное</h1>
        <p className="text-[var(--text-secondary)]">
          Сохранённые вакансии для быстрого доступа
        </p>
      </div>

      {favorites.length > 0 ? (
        <div className="grid gap-4">
          {favorites.map((job, index) => (
            <Card
              key={job.id}
              className="animate-slide-up"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="w-14 h-14 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                  <Briefcase className="w-7 h-7 text-primary-600 dark:text-primary-400" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Link
                          to={`/jobs/${job.id}`}
                          className="text-lg font-semibold hover:text-primary-500"
                        >
                          {job.title}
                        </Link>
                        {job.isNew && <Badge variant="success" size="sm">Новая</Badge>}
                      </div>
                      <p className="text-[var(--text-secondary)]">{job.company}</p>
                    </div>
                    <button
                      onClick={() => handleRemove(job.id)}
                      className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--text-secondary)] mb-3">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatLabels[job.format]}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    {job.skills?.slice(0, 4).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-lg font-semibold text-primary-500">{job.salary}</div>
                    <Link to={`/jobs/${job.id}`}>
                      <Button variant="primary" size="sm">Откликнуться</Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <Heart className="w-12 h-12 mx-auto text-neutral-300 dark:text-neutral-600 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Избранное пусто</h3>
          <p className="text-[var(--text-secondary)] mb-4">
            Добавляйте понравившиеся вакансии в избранное
          </p>
          <Link to="/jobs">
            <Button variant="primary">Найти вакансии</Button>
          </Link>
        </Card>
      )}
    </div>
  )
}

export default StudentFavorites
