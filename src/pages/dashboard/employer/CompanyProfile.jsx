import { useState, useEffect } from 'react'
import { Building2, MapPin, Globe, Users, Save, Loader2 } from 'lucide-react'
import Card from '../../../components/ui/Card'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import { useAuthStore } from '../../../store/authStore'
import { usersAPI } from '../../../services/api'

const sizeOptions = [
  '1-10 сотрудников',
  '11-50 сотрудников',
  '51-100 сотрудников',
  '101-500 сотрудников',
  '500+ сотрудников',
]

const industryOptions = [
  'IT / Технологии',
  'Финансы / Банки',
  'Образование',
  'Здравоохранение',
  'Розница / E-commerce',
  'Маркетинг / Реклама',
  'Производство',
  'Другое',
]

function CompanyProfile() {
  const { user, updateUser } = useAuthStore()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    description: '',
    industry: '',
    size: '',
    website: '',
    location: '',
  })

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const data = await usersAPI.getProfile()
      setFormData({
        name: data.name || '',
        companyName: data.profile?.name || '',
        description: data.profile?.description || '',
        industry: data.profile?.industry || '',
        size: data.profile?.size || '',
        website: data.profile?.website || '',
        location: data.profile?.location || '',
      })
    } catch (error) {
      console.error('Load profile error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    setMessage({ type: '', text: '' })

    try {
      const updated = await usersAPI.updateProfile(formData)
      updateUser(updated)
      setMessage({ type: 'success', text: 'Профиль компании сохранён!' })
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setIsSaving(false)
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
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Профиль компании</h1>
        <p className="text-[var(--text-secondary)]">
          Информация о вашей компании для соискателей
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary-500" />
            Основная информация
          </h2>
          <div className="space-y-4">
            <Input
              label="Название компании"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              placeholder="Название вашей компании"
              required
            />
            <Input
              label="Ваше имя (контактное лицо)"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Иван Иванов"
              required
            />
            <div>
              <label className="block text-sm font-medium mb-2">О компании</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Расскажите о деятельности компании, её миссии и ценностях..."
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        </Card>

        {/* Industry & Size */}
        <Card>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary-500" />
            Отрасль и размер
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Отрасль</label>
              <select
                name="industry"
                value={formData.industry}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Выберите отрасль</option>
                {industryOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Размер компании</label>
              <select
                name="size"
                value={formData.size}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Выберите размер</option>
                {sizeOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* Location & Website */}
        <Card>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary-500" />
            Контакты
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Город / Адрес"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Москва"
              leftIcon={<MapPin className="w-5 h-5" />}
            />
            <Input
              label="Веб-сайт"
              name="website"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://company.com"
              leftIcon={<Globe className="w-5 h-5" />}
            />
          </div>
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
        <Button type="submit" variant="accent" size="lg" isLoading={isSaving}>
          <Save className="w-5 h-5" />
          Сохранить профиль
        </Button>
      </form>
    </div>
  )
}

export default CompanyProfile
