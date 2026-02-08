import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Settings, Lock, Bell, Trash2, Moon, Sun, Save } from 'lucide-react'
import Card from '../../../components/ui/Card'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import { useAuthStore } from '../../../store/authStore'
import { useThemeStore } from '../../../store/themeStore'
import { usersAPI } from '../../../services/api'

function EmployerSettings() {
  const navigate = useNavigate()
  const { logout } = useAuthStore()
  const { isDark, toggleTheme } = useThemeStore()
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const [notifications, setNotifications] = useState({
    email: true,
    newCandidates: true,
    weeklyReport: true,
  })

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setMessage({ type: '', text: '' })

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'Пароли не совпадают' })
      return
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Минимум 6 символов' })
      return
    }

    setIsChangingPassword(true)
    try {
      await usersAPI.changePassword(passwordData.currentPassword, passwordData.newPassword)
      setMessage({ type: 'success', text: 'Пароль успешно изменён' })
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setIsChangingPassword(false)
    }
  }

  const handleDeleteAccount = () => {
    if (confirm('Вы уверены, что хотите удалить аккаунт? Все вакансии будут удалены. Это действие необратимо.')) {
      logout()
      navigate('/')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Настройки</h1>
        <p className="text-[var(--text-secondary)]">
          Управление аккаунтом работодателя
        </p>
      </div>

      {/* Theme */}
      <Card>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          {isDark ? <Moon className="w-5 h-5 text-primary-500" /> : <Sun className="w-5 h-5 text-primary-500" />}
          Тема оформления
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Тёмная тема</p>
            <p className="text-sm text-[var(--text-muted)]">Выберите светлую или тёмную тему</p>
          </div>
          <button
            onClick={toggleTheme}
            className={`relative w-14 h-7 rounded-full transition-colors ${
              isDark ? 'bg-primary-500' : 'bg-neutral-300'
            }`}
          >
            <span
              className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                isDark ? 'translate-x-7' : ''
              }`}
            />
          </button>
        </div>
      </Card>

      {/* Notifications */}
      <Card>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary-500" />
          Уведомления
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Email-уведомления</p>
              <p className="text-sm text-[var(--text-muted)]">Получать уведомления на почту</p>
            </div>
            <button
              onClick={() => setNotifications({ ...notifications, email: !notifications.email })}
              className={`relative w-14 h-7 rounded-full transition-colors ${
                notifications.email ? 'bg-primary-500' : 'bg-neutral-300'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                  notifications.email ? 'translate-x-7' : ''
                }`}
              />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Новые кандидаты</p>
              <p className="text-sm text-[var(--text-muted)]">Уведомлять о новых откликах</p>
            </div>
            <button
              onClick={() => setNotifications({ ...notifications, newCandidates: !notifications.newCandidates })}
              className={`relative w-14 h-7 rounded-full transition-colors ${
                notifications.newCandidates ? 'bg-primary-500' : 'bg-neutral-300'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                  notifications.newCandidates ? 'translate-x-7' : ''
                }`}
              />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Еженедельный отчёт</p>
              <p className="text-sm text-[var(--text-muted)]">Статистика вакансий раз в неделю</p>
            </div>
            <button
              onClick={() => setNotifications({ ...notifications, weeklyReport: !notifications.weeklyReport })}
              className={`relative w-14 h-7 rounded-full transition-colors ${
                notifications.weeklyReport ? 'bg-primary-500' : 'bg-neutral-300'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                  notifications.weeklyReport ? 'translate-x-7' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </Card>

      {/* Change Password */}
      <Card>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Lock className="w-5 h-5 text-primary-500" />
          Смена пароля
        </h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <Input
            label="Текущий пароль"
            type="password"
            value={passwordData.currentPassword}
            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
            required
          />
          <Input
            label="Новый пароль"
            type="password"
            value={passwordData.newPassword}
            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
            placeholder="Минимум 6 символов"
            required
          />
          <Input
            label="Подтверждение пароля"
            type="password"
            value={passwordData.confirmPassword}
            onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
            required
          />

          {message.text && (
            <div className={`p-3 rounded-lg text-sm ${
              message.type === 'success'
                ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
            }`}>
              {message.text}
            </div>
          )}

          <Button type="submit" variant="primary" isLoading={isChangingPassword}>
            <Save className="w-4 h-4" />
            Изменить пароль
          </Button>
        </form>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200 dark:border-red-900">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-red-500">
          <Trash2 className="w-5 h-5" />
          Опасная зона
        </h2>
        <p className="text-[var(--text-secondary)] mb-4">
          Удаление аккаунта приведёт к потере всех вакансий и данных компании.
        </p>
        <Button
          variant="ghost"
          className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
          onClick={handleDeleteAccount}
        >
          <Trash2 className="w-4 h-4" />
          Удалить аккаунт
        </Button>
      </Card>
    </div>
  )
}

export default EmployerSettings
