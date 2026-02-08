import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Sparkles, Briefcase, Loader2, ChevronDown } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { sendMessageToGemini, getWelcomeMessage, getQuickQuestions } from '../services/geminiService'

function AIChatWidget() {
  const { user, isAuthenticated } = useAuthStore()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showQuickQuestions, setShowQuickQuestions] = useState(true)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // Инициализация приветственного сообщения
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMsg = getWelcomeMessage(user?.name)
      setMessages([
        {
          id: 1,
          role: 'assistant',
          content: welcomeMsg,
          timestamp: new Date(),
        }
      ])
    }
  }, [user])

  // Автоскролл к последнему сообщению
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Фокус на инпут при открытии
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300)
    }
  }, [isOpen])

  const handleSendMessage = async (text = inputValue) => {
    if (!text.trim() || isLoading) return

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setShowQuickQuestions(false)
    setIsLoading(true)

    try {
      // Формируем историю для API (без системных сообщений)
      const conversationHistory = messages
        .slice(1) // Пропускаем приветствие
        .map(msg => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          content: msg.content
        }))

      const response = await sendMessageToGemini(text.trim(), user, conversationHistory)

      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
        jobs: response.relevantJobs,
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: '😔 Извините, произошла ошибка. Попробуйте ещё раз.',
        timestamp: new Date(),
        isError: true,
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleQuickQuestion = (question) => {
    handleSendMessage(question)
  }

  const quickQuestions = getQuickQuestions()

  return (
    <>
      {/* Кнопка-кружок */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          fixed bottom-6 left-6 z-50
          w-14 h-14 rounded-full
          flex items-center justify-center
          shadow-lg hover:shadow-xl
          transition-all duration-300 ease-out
          ${isOpen 
            ? 'bg-gray-600 dark:bg-gray-700 rotate-90 scale-95' 
            : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 scale-100 hover:scale-110'
          }
        `}
        aria-label={isOpen ? 'Закрыть чат' : 'Открыть AI помощник'}
      >
        {isOpen ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <div className="relative">
            <MessageCircle className="w-6 h-6 text-white" />
            <Sparkles className="w-3 h-3 text-yellow-300 absolute -top-1 -right-1 animate-pulse" />
          </div>
        )}
      </button>

      {/* Окно чата */}
      <div
        className={`
          fixed bottom-24 left-6 z-50
          w-[380px] max-w-[calc(100vw-48px)]
          bg-[var(--bg-primary)] 
          rounded-2xl shadow-2xl
          border border-[var(--border-color)]
          overflow-hidden
          transition-all duration-300 ease-out
          ${isOpen 
            ? 'opacity-100 translate-y-0 pointer-events-auto' 
            : 'opacity-0 translate-y-4 pointer-events-none'
          }
        `}
        style={{ height: '500px', maxHeight: 'calc(100vh - 140px)' }}
      >
        {/* Заголовок */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-4 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">SmartCareer AI</h3>
              <p className="text-xs text-purple-100 opacity-90">Ваш карьерный консультант</p>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1.5 hover:bg-white/20 rounded-full transition-colors"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Сообщения */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ height: 'calc(100% - 140px)' }}>
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`
                  max-w-[85%] rounded-2xl px-4 py-3
                  ${message.role === 'user'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-br-md'
                    : message.isError
                      ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-bl-md'
                      : 'bg-[var(--bg-secondary)] text-[var(--text-primary)] rounded-bl-md'
                  }
                `}
              >
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
                
                {/* Рекомендуемые вакансии */}
                {message.jobs && message.jobs.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[var(--border-color)]">
                    <p className="text-xs font-medium mb-2 flex items-center gap-1.5 opacity-70">
                      <Briefcase className="w-3 h-3" />
                      Рекомендуемые вакансии:
                    </p>
                    <div className="space-y-2">
                      {message.jobs.map((job) => (
                        <div
                          key={job.id}
                          className="bg-[var(--bg-primary)] rounded-lg p-2.5 text-xs cursor-pointer hover:shadow-md transition-shadow border border-[var(--border-color)]"
                        >
                          <p className="font-medium text-[var(--text-primary)]">{job.title}</p>
                          <p className="text-[var(--text-muted)]">{job.company} • {job.salary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Индикатор загрузки */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-[var(--bg-secondary)] rounded-2xl rounded-bl-md px-4 py-3">
                <div className="flex items-center gap-2 text-[var(--text-muted)]">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Думаю...</span>
                </div>
              </div>
            </div>
          )}

          {/* Быстрые вопросы */}
          {showQuickQuestions && !isLoading && (
            <div className="pt-2">
              <p className="text-xs text-[var(--text-muted)] mb-2">Попробуйте спросить:</p>
              <div className="flex flex-wrap gap-2">
                {quickQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuickQuestion(question)}
                    className="
                      text-xs px-3 py-1.5 rounded-full
                      bg-purple-50 dark:bg-purple-900/20
                      text-purple-600 dark:text-purple-400
                      hover:bg-purple-100 dark:hover:bg-purple-900/40
                      transition-colors border border-purple-200 dark:border-purple-800
                    "
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Поле ввода */}
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-[var(--bg-primary)] border-t border-[var(--border-color)]">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Напишите сообщение..."
              disabled={isLoading}
              className="
                flex-1 px-4 py-2.5 rounded-full
                bg-[var(--bg-secondary)]
                border border-[var(--border-color)]
                text-sm text-[var(--text-primary)]
                placeholder:text-[var(--text-muted)]
                focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent
                disabled:opacity-50
              "
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={isLoading || !inputValue.trim()}
              className="
                w-10 h-10 rounded-full
                bg-gradient-to-r from-purple-600 to-indigo-600
                flex items-center justify-center
                hover:from-purple-700 hover:to-indigo-700
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-all
              "
            >
              <Send className="w-4 h-4 text-white" />
            </button>
          </div>
          
          {!isAuthenticated && (
            <p className="text-xs text-center text-[var(--text-muted)] mt-2">
              💡 Войдите, чтобы получить персональные рекомендации
            </p>
          )}
        </div>
      </div>
    </>
  )
}

export default AIChatWidget
