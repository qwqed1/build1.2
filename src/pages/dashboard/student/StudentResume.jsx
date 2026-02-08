import { useState, useEffect } from 'react'
import { FileText, Briefcase, GraduationCap, Globe, Save, Plus, Trash2, Loader2 } from 'lucide-react'
import Card from '../../../components/ui/Card'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Badge from '../../../components/ui/Badge'
import { usersAPI } from '../../../services/api'

function StudentResume() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    experience: [],
    education: [],
    skills: [],
    languages: [],
  })

  const [newExperience, setNewExperience] = useState({ company: '', position: '', period: '', description: '' })
  const [newEducation, setNewEducation] = useState({ institution: '', degree: '', period: '' })
  const [skillInput, setSkillInput] = useState('')
  const [newLanguage, setNewLanguage] = useState({ name: '', level: 'B1' })

  useEffect(() => {
    loadResume()
  }, [])

  const loadResume = async () => {
    try {
      const data = await usersAPI.getResume()
      setFormData({
        title: data.title || '',
        summary: data.summary || '',
        experience: data.experience || [],
        education: data.education || [],
        skills: data.skills || [],
        languages: data.languages || [],
      })
    } catch (error) {
      console.error('Load resume error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddExperience = () => {
    if (newExperience.company && newExperience.position) {
      setFormData({ ...formData, experience: [...formData.experience, newExperience] })
      setNewExperience({ company: '', position: '', period: '', description: '' })
    }
  }

  const handleRemoveExperience = (index) => {
    setFormData({ ...formData, experience: formData.experience.filter((_, i) => i !== index) })
  }

  const handleAddEducation = () => {
    if (newEducation.institution && newEducation.degree) {
      setFormData({ ...formData, education: [...formData.education, newEducation] })
      setNewEducation({ institution: '', degree: '', period: '' })
    }
  }

  const handleRemoveEducation = (index) => {
    setFormData({ ...formData, education: formData.education.filter((_, i) => i !== index) })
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

  const handleAddLanguage = () => {
    if (newLanguage.name) {
      setFormData({ ...formData, languages: [...formData.languages, newLanguage] })
      setNewLanguage({ name: '', level: 'B1' })
    }
  }

  const handleRemoveLanguage = (index) => {
    setFormData({ ...formData, languages: formData.languages.filter((_, i) => i !== index) })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    setMessage({ type: '', text: '' })

    try {
      await usersAPI.updateResume(formData)
      setMessage({ type: 'success', text: 'Резюме успешно сохранено!' })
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
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Моё резюме</h1>
        <p className="text-[var(--text-secondary)]">
          Создайте резюме для откликов на вакансии
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title & Summary */}
        <Card>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary-500" />
            Основное
          </h2>
          <div className="space-y-4">
            <Input
              label="Желаемая должность"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Frontend-разработчик"
            />
            <div>
              <label className="block text-sm font-medium mb-2">О себе</label>
              <textarea
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                placeholder="Краткое описание вашего опыта и целей..."
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        </Card>

        {/* Experience */}
        <Card>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-primary-500" />
            Опыт работы
          </h2>
          
          {/* Existing experience */}
          <div className="space-y-4 mb-6">
            {formData.experience.map((exp, index) => (
              <div key={index} className="p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 relative">
                <button
                  type="button"
                  onClick={() => handleRemoveExperience(index)}
                  className="absolute top-2 right-2 p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="font-medium">{exp.position}</div>
                <div className="text-sm text-[var(--text-secondary)]">{exp.company}</div>
                <div className="text-xs text-[var(--text-muted)]">{exp.period}</div>
                {exp.description && <p className="text-sm mt-2">{exp.description}</p>}
              </div>
            ))}
          </div>

          {/* Add new experience */}
          <div className="p-4 border border-dashed border-[var(--border-color)] rounded-lg space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <Input
                placeholder="Компания"
                value={newExperience.company}
                onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })}
              />
              <Input
                placeholder="Должность"
                value={newExperience.position}
                onChange={(e) => setNewExperience({ ...newExperience, position: e.target.value })}
              />
            </div>
            <Input
              placeholder="Период (напр. 2023 - настоящее время)"
              value={newExperience.period}
              onChange={(e) => setNewExperience({ ...newExperience, period: e.target.value })}
            />
            <textarea
              placeholder="Описание обязанностей..."
              value={newExperience.description}
              onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })}
              rows={2}
              className="w-full px-4 py-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <Button type="button" variant="outline" size="sm" onClick={handleAddExperience}>
              <Plus className="w-4 h-4" /> Добавить опыт
            </Button>
          </div>
        </Card>

        {/* Education */}
        <Card>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-primary-500" />
            Образование
          </h2>
          
          <div className="space-y-4 mb-6">
            {formData.education.map((edu, index) => (
              <div key={index} className="p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 relative">
                <button
                  type="button"
                  onClick={() => handleRemoveEducation(index)}
                  className="absolute top-2 right-2 p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="font-medium">{edu.degree}</div>
                <div className="text-sm text-[var(--text-secondary)]">{edu.institution}</div>
                <div className="text-xs text-[var(--text-muted)]">{edu.period}</div>
              </div>
            ))}
          </div>

          <div className="p-4 border border-dashed border-[var(--border-color)] rounded-lg space-y-3">
            <Input
              placeholder="Учебное заведение"
              value={newEducation.institution}
              onChange={(e) => setNewEducation({ ...newEducation, institution: e.target.value })}
            />
            <div className="grid sm:grid-cols-2 gap-3">
              <Input
                placeholder="Степень / Специальность"
                value={newEducation.degree}
                onChange={(e) => setNewEducation({ ...newEducation, degree: e.target.value })}
              />
              <Input
                placeholder="Период"
                value={newEducation.period}
                onChange={(e) => setNewEducation({ ...newEducation, period: e.target.value })}
              />
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleAddEducation}>
              <Plus className="w-4 h-4" /> Добавить образование
            </Button>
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
            <Button type="button" onClick={handleAddSkill} variant="outline">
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
          </div>
        </Card>

        {/* Languages */}
        <Card>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary-500" />
            Языки
          </h2>
          
          <div className="space-y-2 mb-4">
            {formData.languages.map((lang, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50">
                <span>{lang.name} - {lang.level}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveLanguage(index)}
                  className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Язык"
              value={newLanguage.name}
              onChange={(e) => setNewLanguage({ ...newLanguage, name: e.target.value })}
              className="flex-1"
            />
            <select
              value={newLanguage.level}
              onChange={(e) => setNewLanguage({ ...newLanguage, level: e.target.value })}
              className="px-4 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)]"
            >
              <option value="A1">A1</option>
              <option value="A2">A2</option>
              <option value="B1">B1</option>
              <option value="B2">B2</option>
              <option value="C1">C1</option>
              <option value="C2">C2</option>
              <option value="Native">Native</option>
            </select>
            <Button type="button" variant="outline" onClick={handleAddLanguage}>
              <Plus className="w-4 h-4" />
            </Button>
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
          Сохранить резюме
        </Button>
      </form>
    </div>
  )
}

export default StudentResume
