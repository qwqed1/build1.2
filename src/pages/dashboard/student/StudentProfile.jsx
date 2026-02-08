import { useState, useEffect } from 'react'
import { User, MapPin, GraduationCap, Phone, Send, Save, Loader2 } from 'lucide-react'
import Card from '../../../components/ui/Card'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Badge from '../../../components/ui/Badge'
import { useAuthStore } from '../../../store/authStore'
import { usersAPI } from '../../../services/api'

function StudentProfile() {
  const { user, updateUser } = useAuthStore()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [skillInput, setSkillInput] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    city: '',
    university: '',
    faculty: '',
    course: '',
    skills: [],
    about: '',
    phone: '',
    telegram: '',
  })

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const data = await usersAPI.getProfile()
      setFormData({
        name: data.name || '',
        age: data.profile?.age || '',
        city: data.profile?.city || '',
        university: data.profile?.university || '',
        faculty: data.profile?.faculty || '',
        course: data.profile?.course || '',
        skills: data.profile?.skills || [],
        about: data.profile?.about || '',
        phone: data.profile?.phone || '',
        telegram: data.profile?.telegram || '',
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

  const handleAddSkill = (e) => {
    e.preventDefault()
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData({ ...formData, skills: [...formData.skills, skillInput.trim()] })
      setSkillInput('')
    }
  }

  const handleRemoveSkill = (skill) => {
    setFormData({ ...formData, skills: formData.skills.filter((s) => s !== skill) })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    setMessage({ type: '', text: '' })

    try {
      const updated = await usersAPI.updateProfile(formData)
      updateUser(updated)
      setMessage({ type: 'success', text: 'Профиль успешно сохранён!' })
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
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Мой профиль</h1>
        <p className="text-[var(--text-secondary)]">
          Заполните профиль, чтобы повысить шансы на успех
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-primary-500" />
            Основная информация
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Имя"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ваше имя"
              required
            />
            <Input
              label="Возраст"
              name="age"
              type="number"
              value={formData.age}
              onChange={handleChange}
              placeholder="21"
            />
          </div>
        </Card>

        {/* Location */}
        <Card>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary-500" />
            Местоположение
          </h2>
          <Input
            label="Город"
            name="city"
            value={formData.city}
            onChange={handleChange}
            placeholder="Москва"
          />
        </Card>

        {/* Education */}
        <Card>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-primary-500" />
            Образование
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Университет"
              name="university"
              value={formData.university}
              onChange={handleChange}
              placeholder="МГУ им. М.В. Ломоносова"
            />
            <Input
              label="Факультет"
              name="faculty"
              value={formData.faculty}
              onChange={handleChange}
              placeholder="Факультет ВМК"
            />
            <Input
              label="Курс"
              name="course"
              type="number"
              value={formData.course}
              onChange={handleChange}
              placeholder="3"
            />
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
            <Button onClick={handleAddSkill} variant="outline">
              Добавить
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.skills.map((skill) => (
              <Badge
                key={skill}
                variant="primary"
                className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900/30"
                onClick={() => handleRemoveSkill(skill)}
              >
                {skill} ×
              </Badge>
            ))}
            {formData.skills.length === 0 && (
              <p className="text-sm text-[var(--text-muted)]">Добавьте свои навыки</p>
            )}
          </div>
        </Card>

        {/* About */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">О себе</h2>
          <textarea
            name="about"
            value={formData.about}
            onChange={handleChange}
            placeholder="Расскажите о себе, своих интересах и целях..."
            rows={4}
            className="w-full px-4 py-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </Card>

        {/* Contacts */}
        <Card>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Phone className="w-5 h-5 text-primary-500" />
            Контакты
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Телефон"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+7 (999) 123-45-67"
              leftIcon={<Phone className="w-5 h-5" />}
            />
            <Input
              label="Telegram"
              name="telegram"
              value={formData.telegram}
              onChange={handleChange}
              placeholder="@username"
              leftIcon={<Send className="w-5 h-5" />}
            />
          </div>
        </Card>

        {/* Messages */}
        {message.text && (
          <div
            className={`p-4 rounded-lg ${
              message.type === 'success'
                ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
            }`}
          >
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

export default StudentProfile
