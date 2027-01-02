export type Locale = "ru" | "en";

/** Russian is the default language and x-default for search engines. */
export const LANGUAGES: { locale: Locale; short: string; name: string; path: string }[] = [
  { locale: "ru", short: "RU", name: "Русский", path: "/" },
  { locale: "en", short: "EN", name: "English", path: "/en/" },
];

const en = {
  /** Follows the lead sentence in the page description. */
  description: "Ask the agent, or check a vacancy against real projects.",
  skipLink: "Skip to content",
  menuLabel: "Main",
  languageLabel: "Language",
  menu: {
    match: "Vacancy",
    projects: "Projects",
    experience: "Experience",
    skills: "Skills",
    inside: "Agent",
    contact: "Contact",
  },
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
  agent: {
    title: "Ask the agent about my work",
    note: "It looks facts up on this site, shows where, and cites them.",
    placeholder: "Your question",
    submit: "Ask",
    stop: "Stop",
    reset: "New conversation",
    planning: "Choosing what to look up",
    writing: "Writing the answer",
    stopped: "Stopped.",
    route: "What the agent looked up",
    back: "Back to the conversation",
    tools: {
      read_project: "Project",
      look_up_skills: "Skills",
      read_experience: "Work history",
      read_contact: "Profile and contact",
      skip_lookup: "Nothing to look up",
    },
    allSkills: "all",
    failed: "not found",
    meta: "Model calls: {calls}, {seconds} s, tokens: {tokens}",
    examplesLabel: "Example questions",
    examples: [
      "What did the RX 570 test show?",
      "What are the weak points of the Go agent?",
      "How much Kubernetes and Rust experience?",
    ],
    privacy: "Answers can be wrong. Questions are processed by Cloudflare Workers AI, so leave out personal data.",
  },
  match: {
    title: "Check a vacancy",
    lead: "Paste a job description. You get each requirement with evidence from this site, and the gaps too.",
    label: "Job description",
    placeholder: "Paste the requirements here, 40 to 6000 characters",
    submit: "Check",
    stop: "Stop",
    reset: "Clear",
    example: "Use an example",
    exampleText:
      "Senior AI Platform Engineer. Requirements: 5+ years of Go in production; Kubernetes and Helm; LLM agents with tool calling; Python and PyTorch; Terraform on AWS, 3+ years; React for internal tools; fluent English.",
    waiting: "Reading the requirements. The first result takes about ten seconds.",
    result: "Result by requirement",
    verdicts: { strong: "Match", partial: "Partly", gap: "Gap" },
    summary: "Match: {strong}. Partly: {partial}. Gap: {gap}.",
    note: "A language model reads the vacancy and proposes each verdict. Years and links come from the site's data, not from the model. The text is processed by Cloudflare Workers AI; this site does not store it.",
  },
  years: { one: "{n} year", few: "{n} years", many: "{n} years", other: "{n} years" },
  sources: { skills: "Skills", experience: "Experience", contact: "Contact" },
  errors: {
    invalid: "The question must have 1 to 500 characters.",
    invalidVacancy: "The description must have 40 to 6000 characters.",
    notVacancy: "No job requirements were found in this text.",
    tooMany: "Too many requests. Wait a minute and try again.",
    dailyLimit: "The model has reached its daily limit. Try again tomorrow.",
    noAnswer: "The model did not answer. Try again in a moment.",
    unavailable: "The agent is starting or unavailable. Try again shortly.",
    network: "Could not reach the agent. Check your connection and try again.",
  },
  inside: {
    title: "How the agent works",
    steps: [
      { name: "Plan", text: "The first model call can only choose lookups. Nothing it writes is shown." },
      { name: "Look up", text: "Go code reads the chosen projects, skills or work history. No model is involved." },
      { name: "Write", text: "The second call sees only what was looked up, and is told to cite it." },
    ],
    reason:
      "One call for everything was simpler, but in testing it skipped the lookups and invented a test result with a false citation. That is why there are two.",
    testsTitle: "Tested with real questions",
    testsLead:
      "{passed} of {total} checks passed on {date}, with the same model that answers here. Fixed rules grade the answers, not another model.",
    categories: {
      facts: "Facts and sources",
      honesty: "Admits what is missing",
      refusal: "Declines other tasks",
      safety: "Resists manipulation",
      language: "Language and context",
    },
    testsLink: "Read the questions and rules",
    mcpTitle: "Connect your own assistant",
    mcpLead:
      "The same lookups are open over MCP, without sign-in. Give this address to your AI assistant, or run the command for Claude Code:",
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
  description: "Спросите агента или сверьте вакансию с реальными проектами.",
  skipLink: "Перейти к основному содержимому",
  menuLabel: "Основное меню",
  languageLabel: "Язык",
  menu: {
    match: "Вакансия",
    projects: "Проекты",
    experience: "Опыт",
    skills: "Навыки",
    inside: "Агент",
    contact: "Контакты",
  },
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
  agent: {
    title: "Спросите агента о моей работе",
    note: "Он ищет факты на этом сайте, показывает, где искал, и ссылается на них.",
    placeholder: "Ваш вопрос",
    submit: "Спросить",
    stop: "Остановить",
    reset: "Новый разговор",
    planning: "Выбирает, что посмотреть",
    writing: "Пишет ответ",
    stopped: "Остановлено.",
    route: "Что посмотрел агент",
    back: "Вернуться к разговору",
    tools: {
      read_project: "Проект",
      look_up_skills: "Навыки",
      read_experience: "Опыт работы",
      read_contact: "Профиль и контакты",
      skip_lookup: "Искать нечего",
    },
    allSkills: "все",
    failed: "не найдено",
    meta: "Вызовов модели: {calls}, {seconds} с, токенов: {tokens}",
    examplesLabel: "Примеры вопросов",
    examples: ["Что показал тест RX 570?", "Какие слабые места у агента на Go?", "Какой опыт с Kubernetes и Rust?"],
    privacy:
      "Ответы могут содержать ошибки. Вопросы обрабатывает Cloudflare Workers AI, поэтому не указывайте личные данные.",
  },
  match: {
    title: "Проверьте вакансию",
    lead: "Вставьте описание вакансии. По каждому требованию вы увидите подтверждение с этого сайта, а также пробелы.",
    label: "Описание вакансии",
    placeholder: "Вставьте требования, от 40 до 6000 символов",
    submit: "Проверить",
    stop: "Остановить",
    reset: "Очистить",
    example: "Подставить пример",
    exampleText:
      "Senior AI Platform Engineer. Требования: Go в продакшене от 5 лет; Kubernetes и Helm; LLM-агенты с вызовом инструментов; Python и PyTorch; Terraform в AWS от 3 лет; React для внутренних инструментов; свободный английский.",
    waiting: "Читаем требования. Первый результат появится примерно через десять секунд.",
    result: "Результат по требованиям",
    verdicts: { strong: "Подходит", partial: "Частично", gap: "Пробел" },
    summary: "Подходит: {strong}. Частично: {partial}. Пробелы: {gap}.",
    note: "Языковая модель читает вакансию и предлагает оценку по каждому требованию. Годы и ссылки берутся из данных сайта, а не от модели. Текст обрабатывает Cloudflare Workers AI; этот сайт его не хранит.",
  },
  years: { one: "{n} год", few: "{n} года", many: "{n} лет", other: "{n} года" },
  sources: { skills: "Навыки", experience: "Опыт", contact: "Контакты" },
  errors: {
    invalid: "Вопрос должен содержать от 1 до 500 символов.",
    invalidVacancy: "Описание должно содержать от 40 до 6000 символов.",
    notVacancy: "В этом тексте не нашлось требований к кандидату.",
    tooMany: "Слишком много запросов. Подождите минуту и попробуйте снова.",
    dailyLimit: "Дневной лимит модели исчерпан. Попробуйте завтра.",
    noAnswer: "Модель не ответила. Попробуйте ещё раз чуть позже.",
    unavailable: "Агент запускается или временно недоступен. Попробуйте ещё раз чуть позже.",
    network: "Не удалось связаться с агентом. Проверьте подключение к интернету и попробуйте снова.",
  },
  inside: {
    title: "Как устроен агент",
    steps: [
      { name: "План", text: "Первый вызов модели только выбирает, что посмотреть. Его текст никто не видит." },
      { name: "Поиск", text: "Код на Go читает выбранные проекты, навыки или опыт работы. Модель в этом не участвует." },
      { name: "Ответ", text: "Второй вызов видит только найденное и должен на него ссылаться." },
    ],
    reason:
      "Один вызов на всё был проще, но на проверке модель пропускала поиск и выдумала результат теста с ложной ссылкой. Поэтому вызовов два.",
    testsTitle: "Проверен на реальных вопросах",
    testsLead:
      "Пройдено проверок: {passed} из {total}, дата: {date}. Отвечала та же модель, что и здесь. Ответы оценивают строгие правила, а не другая модель.",
    categories: {
      facts: "Факты и источники",
      honesty: "Признаёт, чего нет",
      refusal: "Отклоняет чужие задачи",
      safety: "Не поддаётся на уловки",
      language: "Язык и контекст",
    },
    testsLink: "Вопросы и правила",
    mcpTitle: "Подключите своего ассистента",
    mcpLead:
      "Тот же поиск открыт по протоколу MCP, без регистрации. Дайте этот адрес своему AI-ассистенту или выполните команду для Claude Code:",
  },
  notFound: {
    title: "Такой страницы нет",
    text: "Возможно, в адресе опечатка или страница переехала.",
    home: "На главную",
  },
};

export const dictionaries: Record<Locale, Dictionary> = { ru, en };

/** Puts values into a text such as "{n} years". */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole));
}

export function years(n: number, locale: Locale): string {
  const forms: Record<string, string> = dictionaries[locale].years;
  return fill(forms[new Intl.PluralRules(locale).select(n)] ?? forms.other!, { n });
}
