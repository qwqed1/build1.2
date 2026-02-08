// Gemini AI Service
import { geminiAPI } from './api';

const SYSTEM_PROMPT = `Ты — умный карьерный консультант для платформы SmartCareer. Твоя задача — помогать студентам и молодым специалистам в поиске работы и развитии карьеры.

Ты умеешь:
1. Подбирать подходящие профессии на основе навыков, интересов и образования пользователя
2. Давать советы по составлению резюме
3. Рекомендовать вакансии, которые могут подойти пользователю
4. Отвечать на вопросы о карьере и профессиональном развитии
5. Помогать определиться с направлением в карьере

Отвечай дружелюбно, кратко и по делу. Используй эмодзи для создания приятной атмосферы общения.
Если тебе предоставлена информация о профиле пользователя, используй её для персонализированных рекомендаций.`

// Примерные вакансии для рекомендаций (в реальном проекте это будет API)
const SAMPLE_JOBS = [
  {
    id: 1,
    title: 'Frontend-разработчик (React)',
    company: 'TechStart',
    salary: '80 000 - 120 000 ₽',
    skills: ['React', 'JavaScript', 'TypeScript', 'CSS'],
  },
  {
    id: 2,
    title: 'Backend-разработчик (Python)',
    company: 'DataWave',
    salary: '100 000 - 150 000 ₽',
    skills: ['Python', 'Django', 'PostgreSQL', 'Docker'],
  },
  {
    id: 3,
    title: 'UX/UI Дизайнер',
    company: 'CreativeHub',
    salary: '70 000 - 100 000 ₽',
    skills: ['Figma', 'Adobe XD', 'Дизайн', 'UI/UX'],
  },
  {
    id: 4,
    title: 'Data Analyst',
    company: 'Analytics Pro',
    salary: '90 000 - 130 000 ₽',
    skills: ['Python', 'SQL', 'Excel', 'Tableau'],
  },
  {
    id: 5,
    title: 'Product Manager',
    company: 'StartupFlow',
    salary: '120 000 - 180 000 ₽',
    skills: ['Управление продуктом', 'Agile', 'Аналитика'],
  },
  {
    id: 6,
    title: 'DevOps Engineer',
    company: 'CloudTech',
    salary: '130 000 - 200 000 ₽',
    skills: ['Docker', 'Kubernetes', 'Linux', 'CI/CD'],
  },
  {
    id: 7,
    title: 'Mobile Developer',
    company: 'AppMakers',
    salary: '100 000 - 160 000 ₽',
    skills: ['React Native', 'Flutter', 'iOS', 'Android'],
  },
  {
    id: 8,
    title: 'Маркетолог',
    company: 'GrowthAgency',
    salary: '60 000 - 90 000 ₽',
    skills: ['SMM', 'SEO', 'Контент', 'Аналитика'],
  },
]

// Функция для получения релевантных вакансий на основе профиля
function getRelevantJobs(userProfile) {
  if (!userProfile || !userProfile.skills || userProfile.skills.length === 0) {
    return SAMPLE_JOBS.slice(0, 3)
  }

  const userSkillsLower = userProfile.skills.map(s => s.toLowerCase())
  
  const scoredJobs = SAMPLE_JOBS.map(job => {
    const jobSkillsLower = job.skills.map(s => s.toLowerCase())
    const matchCount = jobSkillsLower.filter(skill => 
      userSkillsLower.some(userSkill => 
        userSkill.includes(skill) || skill.includes(userSkill)
      )
    ).length
    return { ...job, score: matchCount }
  })

  return scoredJobs
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
}

// Форматирование профиля для контекста AI
function formatUserProfile(user) {
  if (!user) return ''
  
  let profileInfo = '\n\n--- Информация о пользователе ---\n'
  
  if (user.name) profileInfo += `Имя: ${user.name}\n`
  if (user.profile?.age) profileInfo += `Возраст: ${user.profile.age}\n`
  if (user.profile?.city) profileInfo += `Город: ${user.profile.city}\n`
  if (user.profile?.university) profileInfo += `Университет: ${user.profile.university}\n`
  if (user.profile?.faculty) profileInfo += `Факультет: ${user.profile.faculty}\n`
  if (user.profile?.course) profileInfo += `Курс: ${user.profile.course}\n`
  if (user.profile?.skills?.length > 0) {
    profileInfo += `Навыки: ${user.profile.skills.join(', ')}\n`
  }
  if (user.profile?.about) profileInfo += `О себе: ${user.profile.about}\n`
  
  return profileInfo
}

// Форматирование вакансий для контекста AI
function formatJobsForContext(jobs) {
  if (!jobs || jobs.length === 0) return ''
  
  let jobsInfo = '\n\n--- Подходящие вакансии ---\n'
  jobs.forEach((job, index) => {
    jobsInfo += `${index + 1}. ${job.title} в ${job.company} (${job.salary})\n`
    jobsInfo += `   Требуемые навыки: ${job.skills.join(', ')}\n`
  })
  
  return jobsInfo
}

// Основная функция для отправки сообщения в Gemini
export async function sendMessageToGemini(message, userProfile = null, conversationHistory = []) {
  try {
    // Получаем релевантные вакансии
    const relevantJobs = getRelevantJobs(userProfile?.profile)
    
    // Формируем контекст
    let contextMessage = SYSTEM_PROMPT
    contextMessage += formatUserProfile(userProfile)
    contextMessage += formatJobsForContext(relevantJobs)
    
    // Формируем историю сообщений для API
    const contents = [
      {
        role: 'user',
        parts: [{ text: contextMessage + '\n\nНачни общение с приветствия, если это первое сообщение.' }]
      },
      {
        role: 'model',
        parts: [{ text: 'Понял! Я готов помогать с карьерными вопросами.' }]
      }
    ]
    
    // Добавляем историю разговора
    conversationHistory.forEach(msg => {
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      })
    })
    
    // Добавляем текущее сообщение
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    })

    const data = await geminiAPI.chat(contents)

    if (!data.candidates || !data.candidates[0]?.content?.parts?.[0]?.text) {
      throw new Error('Пустой ответ от AI')
    }

    return {
      success: true,
      message: data.candidates[0].content.parts[0].text,
      relevantJobs: relevantJobs.slice(0, 3),
    }
  } catch (error) {
    console.error('Gemini API Error:', error)
    return {
      success: false,
      message: 'Извините, произошла ошибка при обращении к AI. Попробуйте позже.',
      error: error.message,
    }
  }
}

// Функция для генерации приветственного сообщения
export function getWelcomeMessage(userName = null) {
  const greetings = [
    '👋 Привет! Я — SmartCareer AI, твой персональный карьерный консультант.',
    '🎯 Я помогу тебе найти идеальную профессию и подходящие вакансии.',
    '💬 Спроси меня о карьере, навыках или попроси подобрать вакансии!'
  ]
  
  if (userName) {
    greetings[0] = `👋 Привет, ${userName}! Я — SmartCareer AI, твой персональный карьерный консультант.`
  }
  
  return greetings.join('\n\n')
}

// Функция для получения быстрых вопросов
export function getQuickQuestions() {
  return [
    '🎯 Какая профессия мне подходит?',
    '📋 Подбери мне вакансии',
    '📝 Как улучшить резюме?',
    '💡 Советы по карьере',
  ]
}

export { SAMPLE_JOBS, getRelevantJobs }
