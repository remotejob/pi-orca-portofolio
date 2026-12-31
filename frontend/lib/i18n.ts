export type Locale = "ru" | "en";

/** Russian is the default language and x-default for search engines. */
export const LANGUAGES: { locale: Locale; short: string; name: string; path: string }[] = [
  { locale: "ru", short: "RU", name: "Русский", path: "/" },
  { locale: "en", short: "EN", name: "English", path: "/en/" },
];

const en = {
  /** Follows the lead sentence in the page description. */
  description: "Projects, experience and a live AI demo.",
  skipLink: "Skip to content",
  menuLabel: "Main",
  languageLabel: "Language",
  menu: { projects: "Projects", experience: "Experience", skills: "Skills", contact: "Contact" },
  portraitAlt: "Portrait in a navy shirt on a tree-lined city path",
  getInTouch: "Get in touch",
  cv: "CV",
  results: "Results",
  limitations: "Limitations",
  skillsTitle: "Skills, in years",
  languages: "Languages:",
  writeIn: "Write in Russian or English.",
  about: "This site is a Next.js page, a Cloudflare Worker and a Go API in a container.",
  source: "Read the source",
  ask: {
    title: "Ask about my work",
    note: "A language model answers from the facts on this page.",
    placeholder: "Your question",
    submit: "Ask",
    waiting: "Waiting for the answer",
    slowStart: "The first question can take several seconds while the server starts.",
    examplesLabel: "Example questions",
    examples: [
      "What did the RX 570 test show?",
      "How much Kubernetes experience?",
      "What are the weak points of the Go agent?",
    ],
    privacy: "Answers can be wrong. Questions are processed by Cloudflare Workers AI, so leave out personal data.",
    errors: {
      invalid: "The question must have 1 to 500 characters.",
      tooMany: "Too many questions. Wait a minute and try again.",
      dailyLimit: "The demo has reached its daily limit. Try again tomorrow.",
      noAnswer: "The model did not answer. Try again in a moment.",
      unavailable: "The demo is starting or unavailable. Try again shortly.",
      network: "Could not reach the demo. Check your connection and try again.",
    },
  },
  notFound: {
    title: "This page does not exist",
    text: "The address may be mistyped, or the page has moved.",
    home: "Go to the home page",
  },
};

/** The English text sets the shape, so a key missing from either language is a type error. */
export type Dictionary = typeof en;

const ru: Dictionary = {
  description: "Проекты, опыт и интерактивное AI-демо.",
  skipLink: "Перейти к основному содержимому",
  menuLabel: "Основное меню",
  languageLabel: "Язык",
  menu: { projects: "Проекты", experience: "Опыт", skills: "Навыки", contact: "Контакты" },
  portraitAlt: "Портрет в тёмно-синей рубашке на городской аллее",
  getInTouch: "Связаться со мной",
  cv: "Резюме",
  results: "Результаты",
  limitations: "Ограничения",
  skillsTitle: "Навыки и опыт в годах",
  languages: "Языки:",
  writeIn: "Пишите на русском или английском.",
  about: "Этот сайт состоит из страницы на Next.js, Cloudflare Worker и API на Go в контейнере.",
  source: "Посмотреть исходный код",
  ask: {
    title: "Спросите о\u00a0моей работе",
    note: "Языковая модель отвечает по фактам с\u00a0этой страницы.",
    placeholder: "Ваш вопрос",
    submit: "Спросить",
    waiting: "Ждём ответа",
    slowStart: "Ответ на первый вопрос может занять несколько секунд, пока запускается сервер.",
    examplesLabel: "Примеры вопросов",
    examples: [
      "Что показал тест RX 570?",
      "Какой у вас опыт работы с Kubernetes?",
      "Какие слабые места у агента на Go?",
    ],
    privacy:
      "Ответы могут содержать ошибки. Вопросы обрабатывает Cloudflare Workers AI, поэтому не указывайте личные данные.",
    errors: {
      invalid: "Вопрос должен содержать от 1 до 500 символов.",
      tooMany: "Слишком много вопросов. Подождите минуту и попробуйте снова.",
      dailyLimit: "Дневной лимит демо исчерпан. Попробуйте завтра.",
      noAnswer: "Модель не ответила. Попробуйте ещё раз чуть позже.",
      unavailable: "Демо запускается или временно недоступно. Попробуйте ещё раз чуть позже.",
      network: "Не удалось связаться с демо. Проверьте подключение к интернету и попробуйте снова.",
    },
  },
  notFound: {
    title: "Такой страницы нет",
    text: "Возможно, в адресе опечатка или страница переехала.",
    home: "На главную",
  },
};

export const dictionaries: Record<Locale, Dictionary> = { ru, en };
