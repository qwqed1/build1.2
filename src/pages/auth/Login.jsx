import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { useAuthStore } from '../../store/authStore'
import { authAPI } from '../../services/api'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { login } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const data = await authAPI.login(email, password)
      login(data.user, data.token)
      navigate(`/dashboard/${data.user.role}`)
    } catch (err) {
      setError(err.message || 'Неверный email или пароль')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl sm:text-3xl font-bold mb-2">Добро пожаловать!</h2>
      <p className="text-[var(--text-secondary)] mb-8">
        Войдите в свой аккаунт, чтобы продолжить
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail className="w-5 h-5" />}
          required
        />

        <Input
          label="Пароль"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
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

        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 rounded border-neutral-300 text-primary-500 focus:ring-primary-500"
            />
            <span className="text-sm text-[var(--text-secondary)]">
              Запомнить меня
            </span>
          </label>
          <Link
            to="/forgot-password"
            className="text-sm text-primary-500 hover:underline"
          >
            Забыли пароль?
          </Link>
        </div>

        <Button
          type="submit"
          variant="accent"
          size="lg"
          className="w-full"
          isLoading={isLoading}
        >
          Войти
        </Button>
      </form>

      <div className="mt-6 text-center text-sm text-[var(--text-secondary)]">
        Нет аккаунта?{' '}
        <Link to="/register" className="text-primary-500 hover:underline font-medium">
          Зарегистрироваться
        </Link>
      </div>

      {/* Demo credentials */}
      <div className="mt-8 p-4 rounded-lg bg-neutral-100 dark:bg-neutral-800/50">
        <p className="text-xs text-[var(--text-muted)] mb-2">Демо-доступ:</p>
        <div className="text-xs text-[var(--text-secondary)] space-y-1">
          <p><strong>Студент:</strong> student@test.com / password</p>
          <p><strong>Работодатель:</strong> employer@test.com / password</p>
        </div>
      </div>
    </div>
  )
}

export default Login
