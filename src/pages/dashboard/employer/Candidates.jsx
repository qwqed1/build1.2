import { useState, useEffect } from 'react'
import { Users, Mail, Eye, CheckCircle2, XCircle, Clock, Filter, Loader2 } from 'lucide-react'
import Card from '../../../components/ui/Card'
import Button from '../../../components/ui/Button'
import Badge from '../../../components/ui/Badge'
import { applicationsAPI, jobsAPI } from '../../../services/api'

const statusConfig = {
  pending: { label: 'Новый', variant: 'default', icon: Clock },
  viewed: { label: 'Просмотрен', variant: 'primary', icon: Eye },
  accepted: { label: 'Приглашён', variant: 'success', icon: CheckCircle2 },
  rejected: { label: 'Отклонён', variant: 'error', icon: XCircle },
}

function Candidates() {
  const [candidates, setCandidates] = useState([])
  const [jobs, setJobs] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedJob, setSelectedJob] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    loadCandidates()
  }, [selectedJob, selectedStatus])

  const loadData = async () => {
    try {
      const [candidatesData, jobsData] = await Promise.all([
        applicationsAPI.getCandidates(),
        jobsAPI.getMyJobs()
      ])
      setCandidates(candidatesData)
      setJobs(jobsData)
    } catch (error) {
      console.error('Load data error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadCandidates = async () => {
    if (!selectedJob && !selectedStatus) return
    try {
      const params = {}
      if (selectedJob) params.jobId = selectedJob
      if (selectedStatus) params.status = selectedStatus
      const data = await applicationsAPI.getCandidates(params)
      setCandidates(data)
    } catch (error) {
      console.error('Load candidates error:', error)
    }
  }

  const updateStatus = async (candidateId, status) => {
    try {
      await applicationsAPI.updateStatus(candidateId, status)
      setCandidates(candidates.map((c) =>
        c.id === candidateId ? { ...c, status } : c
      ))
    } catch (error) {
      console.error('Update status error:', error)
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
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Кандидаты</h1>
        <p className="text-[var(--text-secondary)]">
          Отклики соискателей на ваши вакансии
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <div className="text-2xl font-bold">{candidates.length}</div>
          <div className="text-sm text-[var(--text-muted)]">Всего</div>
        </Card>
        <Card>
          <div className="text-2xl font-bold text-yellow-500">
            {candidates.filter((c) => c.status === 'pending').length}
          </div>
          <div className="text-sm text-[var(--text-muted)]">Новые</div>
        </Card>
        <Card>
          <div className="text-2xl font-bold text-green-500">
            {candidates.filter((c) => c.status === 'accepted').length}
          </div>
          <div className="text-sm text-[var(--text-muted)]">Приглашённые</div>
        </Card>
        <Card>
          <div className="text-2xl font-bold text-red-500">
            {candidates.filter((c) => c.status === 'rejected').length}
          </div>
          <div className="text-sm text-[var(--text-muted)]">Отклонённые</div>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Вакансия</label>
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)]"
            >
              <option value="">Все вакансии</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>{job.title}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Статус</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)]"
            >
              <option value="">Все статусы</option>
              <option value="pending">Новые</option>
              <option value="viewed">Просмотренные</option>
              <option value="accepted">Приглашённые</option>
              <option value="rejected">Отклонённые</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Candidates List */}
      {candidates.length > 0 ? (
        <div className="space-y-4">
          {candidates.map((candidate, index) => {
            const status = statusConfig[candidate.status]
            return (
              <Card
                key={candidate.id}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="w-14 h-14 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0 text-xl font-bold text-primary-600 dark:text-primary-400">
                    {candidate.name?.charAt(0).toUpperCase()}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <h3 className="text-lg font-semibold">{candidate.name}</h3>
                        <p className="text-[var(--text-secondary)]">{candidate.email}</p>
                      </div>
                      <Badge variant={status.variant}>
                        {status.icon && <status.icon className="w-3 h-3 mr-1" />}
                        {status.label}
                      </Badge>
                    </div>

                    <div className="mb-3">
                      <span className="text-sm text-[var(--text-muted)]">Вакансия: </span>
                      <span className="text-sm font-medium">{candidate.jobTitle}</span>
                    </div>

                    {candidate.city && (
                      <p className="text-sm text-[var(--text-secondary)] mb-2">
                        {candidate.university}, {candidate.city}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 mb-3">
                      {candidate.skills?.slice(0, 5).map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-xs"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <p className="text-xs text-[var(--text-muted)]">
                      Откликнулся: {new Date(candidate.created_at).toLocaleDateString('ru-RU')}
                    </p>
                  </div>

                  <div className="flex sm:flex-col gap-2 shrink-0">
                    {candidate.status === 'pending' && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateStatus(candidate.id, 'viewed')}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    {candidate.status !== 'accepted' && (
                      <Button
                        size="sm"
                        variant="primary"
                        className="bg-green-500 hover:bg-green-600"
                        onClick={() => updateStatus(candidate.id, 'accepted')}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </Button>
                    )}
                    {candidate.status !== 'rejected' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                        onClick={() => updateStatus(candidate.id, 'rejected')}
                      >
                        <XCircle className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="text-center py-12">
          <Users className="w-12 h-12 mx-auto text-neutral-300 dark:text-neutral-600 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Нет кандидатов</h3>
          <p className="text-[var(--text-secondary)]">
            Пока никто не откликнулся на ваши вакансии
          </p>
        </Card>
      )}
    </div>
  )
}

export default Candidates
