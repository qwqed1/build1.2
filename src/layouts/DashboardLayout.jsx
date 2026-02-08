import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  Briefcase,
  LayoutDashboard,
  FileText,
  Heart,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  User,
  Building2,
  Users,
  PlusCircle,
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useThemeStore } from '../store/themeStore'
import { cn } from '../utils/cn'
import Button from '../components/ui/Button'

const studentNavItems = [
  { label: 'Обзор', href: '/dashboard/student', icon: LayoutDashboard },
  { label: 'Мой профиль', href: '/dashboard/student/profile', icon: User },
  { label: 'Моё резюме', href: '/dashboard/student/resume', icon: FileText },
  { label: 'Мои отклики', href: '/dashboard/student/applications', icon: Briefcase },
  { label: 'Избранное', href: '/dashboard/student/favorites', icon: Heart },
  { label: 'Настройки', href: '/dashboard/student/settings', icon: Settings },
]

const employerNavItems = [
  { label: 'Обзор', href: '/dashboard/employer', icon: LayoutDashboard },
  { label: 'Компания', href: '/dashboard/employer/company', icon: Building2 },
  { label: 'Мои вакансии', href: '/dashboard/employer/jobs', icon: Briefcase },
  { label: 'Создать вакансию', href: '/dashboard/employer/jobs/new', icon: PlusCircle },
  { label: 'Кандидаты', href: '/dashboard/employer/candidates', icon: Users },
  { label: 'Настройки', href: '/dashboard/employer/settings', icon: Settings },
]

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, role, logout } = useAuthStore()
  const { isDark } = useThemeStore()
  const location = useLocation()
  const navigate = useNavigate()

  const navItems = role === 'employer' ? employerNavItems : studentNavItems

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg-secondary)]">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-[var(--bg-card)] border-r border-[var(--border-color)]',
          'transform transition-transform duration-300 ease-out',
          'lg:relative lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-[var(--border-color)]">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <Briefcase className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold gradient-text">SmartCareer</span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Info */}
          <div className="p-4 border-b border-[var(--border-color)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                <User className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {user?.name || 'Пользователь'}
                </p>
                <p className="text-xs text-[var(--text-muted)] capitalize">
                  {role === 'employer' ? 'Работодатель' : 'Студент'}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                    isActive
                      ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400'
                      : 'text-[var(--text-secondary)] hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                  {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
                </Link>
              )
            })}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-[var(--border-color)]">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Выйти
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 flex items-center gap-4 px-4 lg:px-6 bg-[var(--bg-card)] border-b border-[var(--border-color)]">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <Link to="/jobs">
            <Button variant="outline" size="sm">
              Найти вакансии
            </Button>
          </Link>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
