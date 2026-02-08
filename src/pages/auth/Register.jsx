import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, User, GraduationCap, Building2 } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { useAuthStore } from '../../store/authStore'
import { authAPI } from '../../services/api'
import { cn } from '../../utils/cn'

const roles = [
  {
    id: 'student',
    label: 'Студент',
    description: 'Ищу работу или стажировку',
    icon: GraduationCap,
  },
  {
    id: 'employer',
    label: 'Работодатель',
    description: 'Ищу молодых специалистов',
    icon: Building2,
  },
]

function Register() {
  const [step, setStep] = useState(1)
  const [role, setRole] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const { login } = useAuthStore()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole)
    setStep(2)
  }

  const handleBack = () => {
    setStep(1)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Пароли не совпадают')
      return
    }

    if (formData.password.length < 6) {
      setError('Пароль должен быть не менее 6 символов')
      return
    }

    setIsLoading(true)

    try {
      const data = await authAPI.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: role,
      })
      login(data.user, data.token)
      navigate(`/dashboard/${data.user.role}`)
    } catch (err) {
      setError(err.message || 'Ошибка регистрации')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="animate-fade-in">
      {/* Step 1: Role Selection */}
      {step === 1 && (
        <>
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">
            Создать аккаунт
          </h2>
          <p className="text-[var(--text-secondary)] mb-8">
            Выберите тип аккаунта
          </p>

          <div className="space-y-4">
            {roles.map((r) => (
              <button
                key={r.id}
                onClick={() => handleRoleSelect(r.id)}
                className={cn(
                  'w-full p-4 rounded-xl border-2 text-left transition-all duration-200',
                  'hover:border-primary-500 hover:shadow-md',
                  role === r.id
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-[var(--border-color)]'
                )}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <r.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <div className="font-semibold">{r.label}</div>
                    <div className="text-sm text-[var(--text-secondary)]">
                      {r.description}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-8 text-center text-sm text-[var(--text-secondary)]">
            Уже есть аккаунт?{' '}
            <Link
              to="/login"
              className="text-primary-500 hover:underline font-medium"
            >
              Войти
            </Link>
          </div>
        </>
      )}

      {/* Step 2: Registration Form */}
      {step === 2 && (
        <>
          <button
            onClick={handleBack}
            className="text-sm text-[var(--text-secondary)] hover:text-primary-500 mb-4 flex items-center gap-1"
          >
            ← Назад
          </button>

          <h2 className="text-2xl sm:text-3xl font-bold mb-2">
            {role === 'employer' ? 'Регистрация работодателя' : 'Регистрация студента'}
          </h2>
          <p className="text-[var(--text-secondary)] mb-8">
            Заполните данные для создания аккаунта
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Имя"
              name="name"
              type="text"
              placeholder={role === 'employer' ? 'Название компании или ваше имя' : 'Ваше имя'}
              value={formData.name}
              onChange={handleChange}
              leftIcon={<User className="w-5 h-5" />}
              required
            />

            <Input
              label="Email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              leftIcon={<Mail className="w-5 h-5" />}
              required
            />

            <Input
              label="Пароль"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Минимум 6 символов"
              value={formData.password}
              onChange={handleChange}
              leftIcon={<Lock className="w-5 h-5" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="hover:text-primary-500 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              }
              required
            />

            <Input
              label="Подтверждение пароля"
              name="confirmPassword"
              type="password"
              placeholder="Повторите пароль"
              value={formData.confirmPassword}
              onChange={handleChange}
              leftIcon={<Lock className="w-5 h-5" />}
              required
            />

            {error && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
                {error}
              </div>
            )}

            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 mt-0.5 rounded border-neutral-300 text-primary-500 focus:ring-primary-500"
                required
              />
              <span className="text-sm text-[var(--text-secondary)]">
                Я принимаю{' '}
                <Link to="/terms" className="text-primary-500 hover:underline">
                  условия использования
                </Link>{' '}
                и{' '}
                <Link to="/privacy" className="text-primary-500 hover:underline">
                  политику конфиденциальности
                </Link>
              </span>
            </label>

            <Button
              type="submit"
              variant="accent"
              size="lg"
              className="w-full"
              isLoading={isLoading}
            >
              Создать аккаунт
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-[var(--text-secondary)]">
            Уже есть аккаунт?{' '}
            <Link
              to="/login"
              className="text-primary-500 hover:underline font-medium"
            >
              Войти
            </Link>
          </div>
        </>
      )}
    </div>
  )
}

export default Register
