import { Link } from 'react-router-dom'
import { Briefcase, Github, Twitter, Linkedin, Mail } from 'lucide-react'

const footerLinks = {
  platform: [
    { label: 'Вакансии', href: '/jobs' },
    { label: 'Для работодателей', href: '/employers' },
    { label: 'Как это работает', href: '/how-it-works' },
    { label: 'Тарифы', href: '/pricing' },
  ],
  resources: [
    { label: 'Блог', href: '/blog' },
    { label: 'Советы по резюме', href: '/resume-tips' },
    { label: 'Карьерный гид', href: '/career-guide' },
    { label: 'FAQ', href: '/faq' },
  ],
  company: [
    { label: 'О нас', href: '/about' },
    { label: 'Контакты', href: '/contacts' },
    { label: 'Партнёрам', href: '/partners' },
    { label: 'Политика конфиденциальности', href: '/privacy' },
  ],
}

const socialLinks = [
  { icon: Github, href: 'https://github.com', label: 'GitHub' },
  { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
  { icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
  { icon: Mail, href: 'mailto:hello@smartcareer.com', label: 'Email' },
]

function Footer() {
  return (
    <footer className="bg-[var(--bg-secondary)] border-t border-[var(--border-color)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">SmartCareer</span>
            </Link>
            <p className="text-sm text-[var(--text-secondary)] max-w-sm mb-6">
              Интеллектуальная платформа для поиска работы и стажировок.
              Найди свой карьерный путь с помощью ИИ.
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-primary-500 hover:text-primary-500 transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-[var(--text-primary)] mb-4">Платформа</h4>
            <ul className="space-y-2">
              {footerLinks.platform.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-[var(--text-secondary)] hover:text-primary-500 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-[var(--text-primary)] mb-4">Ресурсы</h4>
            <ul className="space-y-2">
              {footerLinks.resources.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-[var(--text-secondary)] hover:text-primary-500 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-[var(--text-primary)] mb-4">Компания</h4>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-[var(--text-secondary)] hover:text-primary-500 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-[var(--border-color)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[var(--text-muted)]">
            © {new Date().getFullYear()} SmartCareer. Все права защищены.
          </p>
          <div className="flex items-center gap-4 text-sm text-[var(--text-muted)]">
            <Link to="/terms" className="hover:text-primary-500 transition-colors">
              Условия использования
            </Link>
            <Link to="/privacy" className="hover:text-primary-500 transition-colors">
              Конфиденциальность
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
