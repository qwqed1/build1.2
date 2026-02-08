import { Routes, Route } from 'react-router-dom'
import { useThemeStore } from './store/themeStore'

// Layouts
import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'
import DashboardLayout from './layouts/DashboardLayout'

// Components
import AIChatWidget from './components/AIChatWidget'

// Pages
import Landing from './pages/Landing'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import JobCatalog from './pages/jobs/JobCatalog'
import JobDetails from './pages/jobs/JobDetails'
import StudentDashboard from './pages/dashboard/StudentDashboard'
import EmployerDashboard from './pages/dashboard/EmployerDashboard'

// Student Pages
import StudentProfile from './pages/dashboard/student/StudentProfile'
import StudentResume from './pages/dashboard/student/StudentResume'
import StudentApplications from './pages/dashboard/student/StudentApplications'
import StudentFavorites from './pages/dashboard/student/StudentFavorites'
import StudentSettings from './pages/dashboard/student/StudentSettings'

// Employer Pages
import CompanyProfile from './pages/dashboard/employer/CompanyProfile'
import EmployerJobs from './pages/dashboard/employer/EmployerJobs'
import CreateJob from './pages/dashboard/employer/CreateJob'
import Candidates from './pages/dashboard/employer/Candidates'
import EmployerSettings from './pages/dashboard/employer/EmployerSettings'

function App() {
  const { isDark } = useThemeStore()

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300">
        <Routes>
          {/* Public routes with MainLayout */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Landing />} />
            <Route path="/jobs" element={<JobCatalog />} />
            <Route path="/jobs/:id" element={<JobDetails />} />
          </Route>

          {/* Auth routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Student Dashboard routes */}
          <Route path="/dashboard/student" element={<DashboardLayout />}>
            <Route index element={<StudentDashboard />} />
            <Route path="profile" element={<StudentProfile />} />
            <Route path="resume" element={<StudentResume />} />
            <Route path="applications" element={<StudentApplications />} />
            <Route path="favorites" element={<StudentFavorites />} />
            <Route path="settings" element={<StudentSettings />} />
          </Route>

          {/* Employer Dashboard routes */}
          <Route path="/dashboard/employer" element={<DashboardLayout />}>
            <Route index element={<EmployerDashboard />} />
            <Route path="company" element={<CompanyProfile />} />
            <Route path="jobs" element={<EmployerJobs />} />
            <Route path="jobs/new" element={<CreateJob />} />
            <Route path="candidates" element={<Candidates />} />
            <Route path="settings" element={<EmployerSettings />} />
          </Route>
        </Routes>
        
        {/* AI Chat Widget - доступен на всех страницах */}
        <AIChatWidget />
      </div>
    </div>
  )
}

export default App
