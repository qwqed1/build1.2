import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Briefcase, MapPin, DollarSign, Clock, Plus, Save, Loader2, X } from 'lucide-react'
import Card from '../../../components/ui/Card'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Badge from '../../../components/ui/Badge'
import { jobsAPI } from '../../../services/api'

const typeOptions = [
  { value: 'fulltime', label: 'Полная занятость' },
  { value: 'parttime', label: 'Частичная занятость' },
  { value: 'internship', label: 'Стажировка' },
  { value: 'project', label: 'Проектная работа' },
]

const formatOptions = [
  { value: 'office', label: 'Офис' },
  { value: 'remote', label: 'Удалённо' },
  { value: 'hybrid', label: 'Гибрид' },
]

const experienceOptions = [
  { value: 'intern', label: 'Без опыта / Стажёр' },
  { value: 'junior', label: 'Junior (до 1 года)' },
  { value: 'middle', label: 'Middle (1-3 года)' },
  { value: 'senior', label: 'Senior (3+ года)' },
]

function CreateJob() {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [skillInput, setSkillInput] = useState('')
  const [requirementInput, setRequirementInput] = useState('')
  const [benefitInput, setBenefitInput] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    type: 'fulltime',
    format: 'hybrid',
    experience: 'junior',
    salary: '',
    skills: [],
    requirements: [],
    benefits: [],
  })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const addItem = (field, value, setValue) => {
    if (value.trim() && !formData[field].includes(value.trim())) {
      setFormData({ ...formData, [field]: [...formData[field], value.trim()] })
      setValue('')
    }
  }

  const removeItem = (field, item) => {
    setFormData({ ...formData, [field]: formData[field].filter((i) => i !== item) })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage({ type: '', text: '' })

    try {
      await jobsAPI.create(formData)
      navigate('/dashboard/employer/jobs')
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Новая вакансия</h1>
        <p className="text-[var(--text-secondary)]">
          Заполните информацию о вакансии
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-primary-500" />
            Основная информация
          </h2>
          <div className="space-y-4">
            <Input
              label="Название вакансии"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Frontend-разработчик (React)"
              required
            />
            <div>
              <label className="block text-sm font-medium mb-2">Описание</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Опишите задачи, проекты и особенности работы..."
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
          </div>
        </Card>

        {/* Location & Salary */}
        <Card>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary-500" />
            Местоположение и зарплата
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Город"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Москва"
              leftIcon={<MapPin className="w-5 h-5" />}
              required
            />
            <Input
              label="Зарплата"
              name="salary"
              value={formData.salary}
              onChange={handleChange}
              placeholder="80 000 - 120 000 ₽"
              leftIcon={<DollarSign className="w-5 h-5" />}
            />
          </div>
        </Card>

        {/* Type, Format, Experience */}
        <Card>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary-500" />
            Условия работы
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Тип занятости</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {typeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Формат</label>
              <select
                name="format"
                value={formData.format}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {formatOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Опыт</label>
              <select
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {experienceOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* Skills */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Навыки</h2>
          <div className="flex gap-2 mb-4">
            <Input
              placeholder="Добавить навык..."
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              className="flex-1"
            />
            <Button type="button" variant="outline" onClick={() => addItem('skills', skillInput, setSkillInput)}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.skills.map((skill) => (
              <Badge
                key={skill}
                variant="primary"
                className="cursor-pointer"
                onClick={() => removeItem('skills', skill)}
              >
                {skill} <X className="w-3 h-3 ml-1" />
              </Badge>
            ))}
          </div>
        </Card>

        {/* Requirements */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Требования</h2>
          <div className="flex gap-2 mb-4">
            <Input
              placeholder="Добавить требование..."
              value={requirementInput}
              onChange={(e) => setRequirementInput(e.target.value)}
              className="flex-1"
            />
            <Button type="button" variant="outline" onClick={() => addItem('requirements', requirementInput, setRequirementInput)}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <ul className="space-y-2">
            {formData.requirements.map((req, index) => (
              <li key={index} className="flex items-center justify-between p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50">
                <span>{req}</span>
                <button type="button" onClick={() => removeItem('requirements', req)} className="text-red-500">
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </Card>

        {/* Benefits */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Преимущества</h2>
          <div className="flex gap-2 mb-4">
            <Input
              placeholder="Добавить преимущество..."
              value={benefitInput}
              onChange={(e) => setBenefitInput(e.target.value)}
              className="flex-1"
            />
            <Button type="button" variant="outline" onClick={() => addItem('benefits', benefitInput, setBenefitInput)}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <ul className="space-y-2">
            {formData.benefits.map((benefit, index) => (
              <li key={index} className="flex items-center justify-between p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50">
                <span>{benefit}</span>
                <button type="button" onClick={() => removeItem('benefits', benefit)} className="text-red-500">
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </Card>

        {/* Messages */}
        {message.text && (
          <div className={`p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
              : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
          }`}>
            {message.text}
          </div>
        )}

        {/* Submit */}
        <div className="flex gap-4">
          <Button type="submit" variant="accent" size="lg" isLoading={isLoading}>
            <Save className="w-5 h-5" />
            Опубликовать вакансию
          </Button>
          <Button type="button" variant="outline" size="lg" onClick={() => navigate(-1)}>
            Отмена
          </Button>
        </div>
      </form>
    </div>
  )
}

export default CreateJob
