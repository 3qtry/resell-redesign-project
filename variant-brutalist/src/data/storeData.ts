import type {
  CategoryOption,
  LegalPageData,
  NewsPost,
  PartnerProject,
  Product,
  PurchasedLicense,
  SupportTicket,
  UserOrder,
} from '../types/catalog';

export const CATEGORIES: CategoryOption[] = [
  { slug: 'all', label: 'Все категории', keyBind: '1' },
  { slug: 'cs2', label: 'CS2', keyBind: '2' },
  { slug: 'rust', label: 'Rust', keyBind: '3' },
  { slug: 'spoofer', label: 'Спуферы', keyBind: '4' },
  { slug: 'overwatch-2', label: 'OverWatch 2', keyBind: '5' },
  { slug: 'wardogs', label: 'Wardogs', keyBind: '6' },
  { slug: 'yuki-cfg', label: 'Yuki CFG', keyBind: '7' },
  { slug: 'elysiumcheats', label: 'ElysiumCheats', keyBind: '8' },
];

export const PARTNER_PROJECTS: PartnerProject[] = [
  {
    slug: 'melatonin',
    name: 'Melatonin',
    code: 'ML',
    tagline: 'Приватные External-решения с аппаратным обходом и встроенным спуфером',
    description:
      'Закрытая линейка внешнего ПО для соревновательных шутеров (CS2, OverWatch 2, Wardogs). Продукты работают без инъекции в память игры, поддерживают Stream-Proof и выдаются через защищённый Key Pool.',
    features: ['External-архитектура', 'Встроенный HWID Spoofer', 'Stream-Proof (OBS / Discord)'],
    accentHex: '#8B7FD6',
    deliverySummary: 'Key Pool · Моментально < 60 сек',
  },
  {
    slug: 'starline',
    name: 'Starline',
    code: 'ST',
    tagline: 'Премиальный приватный комплекс для Counter-Strike 2 (Legit & HvH)',
    description:
      'Starline.one — закрытый проект, специализирующийся на разработке игрового ПО для Counter-Strike 2. Гибкая система профилей, облачные конфигурации и мгновенная выдача лицензионных ключей.',
    features: ['Legit & HvH профили', 'Облачный инвентарь и конфиги', 'Приватное комьюнити'],
    accentHex: '#26A669',
    deliverySummary: 'Key Pool · В наличии',
  },
  {
    slug: 'neverlose-cs2',
    name: 'Neverlose CS2',
    code: 'NL',
    tagline: 'Флагманский софт для CS2 с прямой API-активацией подписки на форуме',
    description:
      'Официальная автоматизированная выдача подписки и VIP-группы напрямую на ваш аккаунт форума через защищённый API-шлюз без ожидания посредников.',
    features: ['Прямая привязка по API', 'Мгновенное повышение группы', '24/7 авто-продление'],
    accentHex: '#4E95B8',
    deliverySummary: 'API Auto-Role · Мгновенно',
  },
  {
    slug: 'elysiumcheats',
    name: 'ElysiumCheats',
    code: 'EL',
    tagline: 'Новое поколение HvH / Legit разработки с мгновенной API-выдачей',
    description:
      'Современный проект для соревновательной игры в CS2 с точной настройкой визуалов, предиктом и автоматическим повышением прав аккаунта через форумный API.',
    features: ['Авто-выдача по никнейму', 'Низкая нагрузка на FPS', 'Быстрые обновления под патчи'],
    accentHex: '#4E95B8',
    deliverySummary: 'API Auto-Role · Мгновенно',
  },
  {
    slug: 'yukicfg',
    name: 'YukiCFG',
    code: 'YK',
    tagline: 'Авторские турнирные HvH, Semirage и Legit конфигурации + Lua-скрипты',
    description:
      'Фирменная коллекция выверенных настроек и кастомных Lua-скриптов от Yuki для Gamesense, Neverlose и Midnight. Оптимальные сеты под любой пинг и стиль игры.',
    features: ['Готовые бинды и визуалы', 'Эксклюзивные Lua-аддоны', 'Бесплатные апдейты пака'],
    accentHex: '#C9942E',
    deliverySummary: 'Инвайт / Пакет настроек',
  },
  {
    slug: 'general',
    name: 'Общий',
    code: 'GN',
    tagline: 'Базовый резервный раздел для универсальных утилит и спуферов',
    description:
      'Системный каталог общего назначения для мультиигровых инструментов, драйверных утилит и временных релизов партнёрских команд.',
    features: ['Универсальные лицензии', 'Проверка совместимости Win 10/11'],
    accentHex: '#9CA3AF',
    deliverySummary: 'Резервный слот',
  },
];

const DEFAULT_SPECS = {
  os: 'Windows 10 / 11 (20H2–24H2)',
  cpu: 'Intel & AMD (AVX2)',
  deliverySpeed: 'Моментально < 60 сек',
  spoofer: 'Встроенный',
};

const DEFAULT_STEPS_KEY = [
  'Выберите подходящую длительность подписки на панели кейкапов и завершите оплату через СБП, карту РФ или USDT.',
  'Скопируйте выданный лицензионный ключ в разделе «Хранилище ключей» личного кабинета или в Telegram Mini App @resellltdbot.',
  'Скачайте лоадер по инструкции из карточки заказа, вставьте ключ и запустите клиент до старта игры.',
];

const DEFAULT_STEPS_API = [
  'Укажите точный никнейм вашего аккаунта на форуме разработчика в поле привязки перед оплатой.',
  'Оплатите заказ удобным методом — наш сервер автоматически отправит запрос по прямому API.',
  'В течение 15–60 секунд роль и дни подписки активируются на вашем аккаунте разработчика автоматически.',
];

const DEFAULT_STEPS_MANUAL = [
  'Выберите нужный пакет конфигурации и оплатите заказ без комиссии выдачи.',
  'Перейдите в личный кабинет либо в Telegram-бота @resellltdbot для получения ссылки на облачный пак или выдачи доступа.',
  'Импортируйте конфиг и Lua-скрипты в клиент софта по приложенному гайду с рекомендуемыми биндами.',
];

export const PRODUCTS: Product[] = [
  {
    id: 'prod-starline-one',
    slug: 'starline-one',
    title: 'Starline.one',
    shortSubtitle: 'Закрытый Legit & HvH комплекс для Counter-Strike 2 с облачными профилями',
    projectSlug: 'starline',
    projectName: 'Starline',
    category: 'cs2',
    deliveryMethod: 'key',
    status: 'undetected',
    featuredRank: 1,
    isFlagship: true,
    startingPriceRub: 700,
    rating: 5.0,
    reviewsCount: 18,
    specs: DEFAULT_SPECS,
    description:
      'Starline.one — закрытый проект, специализирующийся на разработке программного обеспечения для Counter-Strike 2. Предлагает глубокую кастомизацию как для беспалевного легитного геймплея, так и для агрессивных HvH-матчей.',
    highlights: ['Поддержка CS2', 'Legit + HvH модули', 'Stream-Proof OBS', 'Key Pool < 60 сек'],
    features: [
      {
        title: 'Авто-настройка под пинг',
        description: 'Готовые пресеты сглаживания и хитскана для легитной и соревновательной игры из коробки.',
      },
      {
        title: 'Полный Stream-Proof',
        description: 'Все визуальные слои, чамсы и радар полностью невидимы при захвате окна игры в OBS и Discord.',
      },
    ],
    activationSteps: DEFAULT_STEPS_KEY,
    developerNote: 'Перед запуском убедитесь, что отключён сторонний антивирусный оверлей FaceIT / Vanguard.',
    tariffs: [
      { id: 'sl-30d', label: '1 Month', days: 30, priceRub: 700, inStock: true, badge: 'Хит' },
      { id: 'sl-90d', label: '3 Months', days: 90, priceRub: 1800, inStock: false },
      { id: 'sl-365d', label: '1 Year', days: 365, priceRub: 7200, inStock: false },
    ],
    restockTelegramId: 'sub_starline_one',
  },
  {
    id: 'prod-neverlose-vip',
    slug: 'neverlose-cs2-vip',
    title: 'Neverlose CS2 (XenForo Авто-роль)',
    shortSubtitle: 'Мгновенная автоматическая активация подписки по API прямо на ваш аккаунт',
    projectSlug: 'neverlose-cs2',
    projectName: 'Neverlose CS2',
    category: 'cs2',
    deliveryMethod: 'api',
    status: 'undetected',
    featuredRank: 2,
    isFlagship: true,
    startingPriceRub: 10,
    rating: 5.0,
    reviewsCount: 42,
    specs: {
      os: 'Windows 10 / 11 (x64)',
      cpu: 'Intel & AMD',
      deliverySpeed: 'API Авто-выдача ~15 сек',
      spoofer: 'Не требуется / Встроен',
    },
    description:
      'Прямой шлюз автоматического повышения прав и начисления дней подписки Neverlose CS2 через интеграцию с форумным движком XenForo. Никакого ожидания ручной проверки реселлером — подписка зачисляется сразу после подтверждения транзакции.',
    highlights: ['Прямой API шлюз', 'Без передачи пароля', 'Работает 24/7', 'СБП и карты РФ'],
    features: [
      {
        title: 'Привязка только по никнейму',
        description: 'Достаточно ввести точный никнейм с форума — пароль от аккаунта никогда не запрашивается.',
      },
      {
        title: 'Круглосуточный демон выдачи',
        description: 'Активация срабатывает даже глубокой ночью за секунды после колбэка платёжного провайдера.',
      },
    ],
    activationSteps: DEFAULT_STEPS_API,
    developerNote: 'Внимательно проверяйте регистр символов в поле «Никнейм на форуме» перед переходом к оплате.',
    tariffs: [
      { id: 'nl-30d', label: '30 Дней VIP (XenForo)', days: 30, priceRub: 10, inStock: true, badge: 'API Тест' },
      { id: 'nl-90d', label: '90 Дней VIP (XenForo)', days: 90, priceRub: 2490, inStock: true },
      { id: 'nl-180d', label: '180 Дней VIP (XenForo)', days: 180, priceRub: 4690, inStock: true },
    ],
  },
  {
    id: 'prod-elysium',
    slug: 'elysiumcheats',
    title: 'ElysiumCheats',
    shortSubtitle: 'Приватный HvH / Legit софт с моментальным повышением группы по API',
    projectSlug: 'elysiumcheats',
    projectName: 'ElysiumCheats',
    category: 'elysiumcheats',
    deliveryMethod: 'api',
    status: 'undetected',
    featuredRank: 3,
    isFlagship: true,
    startingPriceRub: 1250,
    rating: 5.0,
    reviewsCount: 11,
    specs: {
      os: 'Windows 10 / 11',
      cpu: 'Intel & AMD',
      deliverySpeed: 'API Авто-выдача < 30 сек',
      spoofer: 'Опционально',
    },
    description:
      'ElysiumCheats — сбалансированный приватный софт с мощным рейджем, кастомным резольвером и мягким легит-ассистом. Подключён к нашему прямому API-контуру для мгновенной выдачи подписки на форуме автора.',
    highlights: ['API Auto-Role', 'HvH Resolver v2', 'Кастомные визуалы', 'Низкий инпут-лаг'],
    features: [
      {
        title: 'Мгновенная синхронизация с форумом',
        description: 'После оплаты ваш профиль на сайте разработчика получает активную лицензию без ввода ключей.',
      },
      {
        title: 'Оптимизация рендера',
        description: 'Многопоточный расчёт геометрии без просадок FPS на сложных картах.',
      },
    ],
    activationSteps: DEFAULT_STEPS_API,
    developerNote: 'Убедитесь, что вы уже зарегистрировали учётную запись на форуме ElysiumCheats до покупки.',
    tariffs: [
      { id: 'el-30d', label: '30 Дней Access', days: 30, priceRub: 1250, inStock: true, badge: 'Популярный' },
      { id: 'el-90d', label: '90 Дней Access', days: 90, priceRub: 3290, inStock: true },
    ],
  },
  {
    id: 'prod-melatonin-cs2',
    slug: 'melatonin-cs2-external',
    title: 'Melatonin CS2 External',
    shortSubtitle: 'Эталонный External-софт для Counter-Strike 2 с максимальной защитой аккаунта',
    projectSlug: 'melatonin',
    projectName: 'Melatonin',
    category: 'cs2',
    deliveryMethod: 'key',
    status: 'restocking',
    featuredRank: 4,
    isFlagship: true,
    startingPriceRub: 900,
    rating: 5.0,
    reviewsCount: 29,
    specs: DEFAULT_SPECS,
    description:
      'Melatonin CS2 External работает полностью поверх процесса игры без записи в память клиента, обеспечивая минимальный риск детекта на основном аккаунте с дорогим инвентарём.',
    highlights: ['100% External чтение', 'Безопасно для мейн-аккаунтов', 'Встроенный спуфер', 'OBS Bypass'],
    features: [
      {
        title: 'Нулевое вмешательство в память',
        description: 'Архитектура чтения исключает классические векторы обнаружения внутренних читов.',
      },
      {
        title: 'Естественная гуманизация доводки',
        description: 'Кривые Безье с микро-коррекцией под реальную моторику руки.',
      },
    ],
    activationSteps: DEFAULT_STEPS_KEY,
    developerNote: 'Партии ключей Melatonin разбирают быстро — подпишитесь на уведомление в боте, чтобы забрать слот первым.',
    tariffs: [
      { id: 'ml-cs2-7d', label: '7 Дней', days: 7, priceRub: 900, inStock: false },
      { id: 'ml-cs2-30d', label: '30 Дней', days: 30, priceRub: 1950, inStock: false },
      { id: 'ml-cs2-90d', label: '90 Дней', days: 90, priceRub: 4800, inStock: false },
    ],
    restockTelegramId: 'sub_melatonin_cs2',
  },
  {
    id: 'prod-ow2-external',
    slug: 'overwatch-2-external',
    title: 'OverWatch 2 External',
    shortSubtitle: 'Внешний ассист и информативный ESP для ранговых матчей OverWatch 2',
    projectSlug: 'melatonin',
    projectName: 'Melatonin',
    category: 'overwatch-2',
    deliveryMethod: 'key',
    status: 'restocking',
    featuredRank: 5,
    startingPriceRub: 2900,
    rating: 5.0,
    reviewsCount: 9,
    specs: DEFAULT_SPECS,
    description:
      'Специализированный внешний модуль от команды Melatonin для OverWatch 2 с индивидуальными профилями под хитскан и проджектайл-героев, трекингом ультимейтов и встроенным спуфером.',
    highlights: ['Предикт снарядов', 'Трекер кулдаунов', 'External защита', 'HWID Spoofer'],
    features: [
      {
        title: 'Умный расчёт баллистики',
        description: 'Индивидуальные пресеты скорости полёта снарядов для каждого героя.',
      },
      {
        title: 'Чистый минималистичный радар',
        description: 'Отображение только критически важной информации без визуального перегруза.',
      },
    ],
    activationSteps: DEFAULT_STEPS_KEY,
    developerNote: 'Требуется режим отображения «В окне без рамки» (Borderless Windowed).',
    tariffs: [
      { id: 'ow2-7d', label: '7 Дней', days: 7, priceRub: 2900, inStock: false },
      { id: 'ow2-30d', label: '30 Дней', days: 30, priceRub: 5900, inStock: false },
    ],
    restockTelegramId: 'sub_ow2_ext',
  },
  {
    id: 'prod-wardogs-external',
    slug: 'wardogs-external',
    title: 'Wardogs External',
    shortSubtitle: 'Тактический радар, лут-фильтр и баллистический калькулятор для Wardogs',
    projectSlug: 'melatonin',
    projectName: 'Melatonin',
    category: 'wardogs',
    deliveryMethod: 'key',
    status: 'restocking',
    featuredRank: 6,
    startingPriceRub: 2500,
    rating: 5.0,
    reviewsCount: 6,
    specs: DEFAULT_SPECS,
    description:
      'Приватный инструмент от Melatonin для тактических боёв в Wardogs: гибкая фильтрация ценного лута по стоимости, дистанционный 2D-радар отрядов и безопасная внешняя архитектура.',
    highlights: ['Умный фильтр лута', 'Дистанция до 600м', 'External ядро', 'Stream-Proof'],
    features: [
      {
        title: 'Цветовая градация редкости',
        description: 'Мгновенно подсвечивает только квестовые и дорогие предметы на локации.',
      },
      {
        title: 'Встроенный спуфер идентификаторов',
        description: 'Защищает серийные номера дисков и сетевого адаптера при каждой сессии.',
      },
    ],
    activationSteps: DEFAULT_STEPS_KEY,
    developerNote: 'Поставка ключей ожидается в ближайшем дропе — подключите алерт через @resellltdbot.',
    tariffs: [
      { id: 'wd-7d', label: '7 Дней', days: 7, priceRub: 2500, inStock: false },
      { id: 'wd-30d', label: '30 Дней', days: 30, priceRub: 4900, inStock: false },
    ],
    restockTelegramId: 'sub_wardogs_ext',
  },
  {
    id: 'prod-gs-exclusive',
    slug: 'gamesense-exclusive-cfg',
    title: 'Gamesense Exclusive CFG + Lua by Yuki',
    shortSubtitle: 'Премиальный турнирный HvH бандл конфигураций и закрытых Lua-скриптов',
    projectSlug: 'yukicfg',
    projectName: 'YukiCFG',
    category: 'yuki-cfg',
    deliveryMethod: 'manual',
    status: 'undetected',
    featuredRank: 7,
    startingPriceRub: 699,
    rating: 5.0,
    reviewsCount: 24,
    specs: {
      os: 'Любая с клиентом GS',
      cpu: 'Без нагрузки на FPS',
      deliverySpeed: 'Выдача пака в ЛК / TG',
      spoofer: 'Конфигурация + Lua',
    },
    description:
      'Флагманский авторский набор от Yuki для Gamesense: отточенные настройки анти-аимов, пресеты под агрессивный пик и сбалансированный набор приватных Lua-дополнений с чистыми визуалами.',
    highlights: ['Premium CFG + Lua', 'Апдейты включены', 'Гайд по биндам'],
    features: [
      {
        title: 'Выверенный баланс хитшанса и мин-дамага',
        description: 'Настроено под актуальную мету без миссов в сприд.',
      },
      {
        title: 'Стильный минималистичный HUD',
        description: 'Аккуратные индикаторы кейбиндов без захламления прицела.',
      },
    ],
    activationSteps: DEFAULT_STEPS_MANUAL,
    developerNote: 'После оплаты архив и инструкция по загрузке доступны в профиле и через @resellltdbot.',
    tariffs: [
      { id: 'gs-ex-life', label: 'Lifetime Пак + Апдейты', days: 3650, priceRub: 699, inStock: true, badge: 'Full Pack' },
    ],
  },
  {
    id: 'prod-nl-exclusive-cfg',
    slug: 'neverlose-exclusive-cfg-lua-yuki-hvh-config-official',
    title: 'Neverlose Exclusive CFG + Lua | Yuki HvH Official',
    shortSubtitle: 'Полный соревновательный HvH-комплект для актуального билда Neverlose CS2',
    projectSlug: 'yukicfg',
    projectName: 'YukiCFG',
    category: 'yuki-cfg',
    deliveryMethod: 'manual',
    status: 'undetected',
    featuredRank: 8,
    startingPriceRub: 399,
    rating: 5.0,
    reviewsCount: 31,
    specs: {
      os: 'Counter-Strike 2 (NL)',
      cpu: 'Оптимизировано 300+ FPS',
      deliverySpeed: 'Облачный инвайт-линк',
      spoofer: 'CFG + Lua Bundle',
    },
    description:
      'Официальный эксклюзивный HvH-конфиг Yuki для Neverlose CS2 с кастомным скриптом дефенсив-пика, настроенным авто-стрейфером и контрастными чамсами.',
    highlights: ['Defensive Peek Lua', '3 пресета визуалов', 'Обновления под патчи CS2'],
    features: [
      {
        title: 'Облачная выдача на маркетплейсе NL',
        description: 'Быстрое подключение к вашему аккаунту без ручного копирования сотен строк.',
      },
      {
        title: 'Полная таблица биндов',
        description: 'Понятная памятка по кнопкам Auto-Peek, Min-Damage Override и Thirdperson.',
      },
    ],
    activationSteps: DEFAULT_STEPS_MANUAL,
    developerNote: 'Для привязки облачного пака потребуется ваш никнейм на маркете Neverlose.',
    tariffs: [
      { id: 'nl-ex-pack', label: 'Official Bundle', days: 365, priceRub: 399, inStock: true },
    ],
  },
  {
    id: 'prod-gs-beta-cfg',
    slug: 'gamesense-beta-cfg-lua-by-yuki-premium-cfg-best-lua-best-setts',
    title: 'Gamesense Beta CFG + Lua by Yuki',
    shortSubtitle: 'Экспериментальная ветка настроек с ранним доступом к новым Lua-пресетам',
    projectSlug: 'yukicfg',
    projectName: 'YukiCFG',
    category: 'yuki-cfg',
    deliveryMethod: 'manual',
    status: 'undetected',
    startingPriceRub: 399,
    rating: 5.0,
    reviewsCount: 14,
    specs: {
      os: 'Gamesense Client',
      cpu: 'Без потери FPS',
      deliverySpeed: 'Выдача пака в ЛК / TG',
      spoofer: 'Beta CFG + Lua',
    },
    description:
      'Beta-редакция настроек Yuki с агрессивными пресетами скаута, авто-снайпера и свежими тестовыми билдами визуальных скриптов.',
    highlights: ['Агрессивный Scout сет', 'Частые апдейты', 'Поддержка от автора'],
    features: [
      {
        title: 'Ранние сборки пресетов',
        description: 'Получайте свежие твики под текущие паблики и анматчед раньше основного релиза.',
      },
    ],
    activationSteps: DEFAULT_STEPS_MANUAL,
    developerNote: 'Рекомендуется опытным игрокам, знакомым с базовыми кейбиндами Gamesense.',
    tariffs: [{ id: 'gs-beta-1', label: 'Beta Access Pack', days: 365, priceRub: 399, inStock: true }],
  },
  {
    id: 'prod-nl-beta-cfg',
    slug: 'neverlose-beta-cfg-lua-yuki-hvh-config-official',
    title: 'Neverlose Beta CFG + Lua | Yuki HvH Official',
    shortSubtitle: 'Облегчённая турнирная сборка для Neverlose с акцентом на стабильность и FPS',
    projectSlug: 'yukicfg',
    projectName: 'YukiCFG',
    category: 'yuki-cfg',
    deliveryMethod: 'manual',
    status: 'undetected',
    startingPriceRub: 249,
    rating: 5.0,
    reviewsCount: 19,
    specs: {
      os: 'Counter-Strike 2 (NL)',
      cpu: 'Max FPS Профиль',
      deliverySpeed: 'Выдача пака в ЛК / TG',
      spoofer: 'CFG + Lua',
    },
    description:
      'Сбалансированный HvH-пак для Neverlose CS2 с чистым экраном и выверенными настройками SSG-08, SCAR-20 и Deagle.',
    highlights: ['Высокий FPS', 'Чистые чамсы', 'Быстрый старт'],
    features: [
      {
        title: 'Оптимизировано для слабых и средних ПК',
        description: 'Отключены тяжёлые партиклы и лишние пост-эффекты при сохранении информативности ESP.',
      },
    ],
    activationSteps: DEFAULT_STEPS_MANUAL,
    developerNote: 'Выдаётся в личном кабинете и через Telegram-бота.',
    tariffs: [{ id: 'nl-beta-1', label: 'Beta HvH Pack', days: 365, priceRub: 249, inStock: true }],
  },
  {
    id: 'prod-gs-base-cfg',
    slug: 'gamesense-cfg-lua-best-lua-cfg',
    title: 'Gamesense CFG + Lua | Standard Pack by Yuki',
    shortSubtitle: 'Базовый проверенный комплект настроек и необходимых Lua для старта',
    projectSlug: 'yukicfg',
    projectName: 'YukiCFG',
    category: 'yuki-cfg',
    deliveryMethod: 'manual',
    status: 'undetected',
    startingPriceRub: 199,
    rating: 5.0,
    reviewsCount: 22,
    specs: {
      os: 'Gamesense Client',
      cpu: 'Любой ПК',
      deliverySpeed: 'Выдача пака в ЛК / TG',
      spoofer: 'Standard CFG',
    },
    description:
      'Доступный стартовый пакет настроек Yuki: все основные виды оружия, аккуратные индикаторы и подробная текстовая инструкция.',
    highlights: ['Лучшая цена старта', 'Все виды оружия', 'Инструкция в комплекте'],
    features: [
      {
        title: 'Готов к игре за 2 минуты',
        description: 'Никакой лишней мишуры — загрузите слот в буфер обмена и заходите на сервер.',
      },
    ],
    activationSteps: DEFAULT_STEPS_MANUAL,
    developerNote: 'В любой момент можно обновиться до Exclusive-версии через тикет.',
    tariffs: [{ id: 'gs-std-1', label: 'Standard Pack', days: 365, priceRub: 199, inStock: true }],
  },
  {
    id: 'prod-nl-crack-cfg',
    slug: 'cs2-neverlose-crack-cfg-lua-yuki-hvh-config',
    title: 'CS2 Neverlose Legacy CFG + Lua | Yuki HvH',
    shortSubtitle: 'Адаптированный набор настроек и визуалов под альтернативные сборки клиента',
    projectSlug: 'yukicfg',
    projectName: 'YukiCFG',
    category: 'yuki-cfg',
    deliveryMethod: 'manual',
    status: 'undetected',
    startingPriceRub: 199,
    rating: 4.9,
    reviewsCount: 15,
    specs: {
      os: 'Windows 10 / 11',
      cpu: 'Любой ПК',
      deliverySpeed: 'Выдача файла в ЛК',
      spoofer: 'CFG Archive',
    },
    description:
      'Специально откалиброванный пак настроек под особенности альтернативных билдов CS2 с рабочими локальными скриптами.',
    highlights: ['Локальный импорт файла', 'Без зависимостей от облака'],
    features: [
      {
        title: 'Полная автономность',
        description: 'Поставляется в виде готовых конфигурационных файлов для прямой распаковки в папку игры.',
      },
    ],
    activationSteps: DEFAULT_STEPS_MANUAL,
    developerNote: 'Путь распаковки файлов указан во вкладке «Инструкция» после покупки.',
    tariffs: [{ id: 'nl-leg-1', label: 'Archive Pack', days: 365, priceRub: 199, inStock: true }],
  },
  {
    id: 'prod-midnight-legit',
    slug: 'midnight-legit-cfg-yuki-config',
    title: 'Midnight LEGIT CFG | Yuki Config',
    shortSubtitle: 'Ультра-плавный беспалевный конфиг для матчмейкинга Premier и прайм-игр',
    projectSlug: 'yukicfg',
    projectName: 'YukiCFG',
    category: 'yuki-cfg',
    deliveryMethod: 'manual',
    status: 'undetected',
    startingPriceRub: 99,
    rating: 5.0,
    reviewsCount: 37,
    specs: {
      os: 'Midnight CS2',
      cpu: '0% потери FPS',
      deliverySpeed: 'Мгновенная ссылка',
      spoofer: 'Cloud Config',
    },
    description:
      'Идеально сглаженный легитный профиль под Midnight CS2: естественный фов и ркс для AK-47, M4A1-S, AWP и пистолетов, аккуратный саунд-ЕСП и скинчейнджер-сет.',
    highlights: ['Для живых дем-проверок', 'Плавный RCS', 'Всего 99 ₽'],
    features: [
      {
        title: 'Естественная картинка на записи и в патруле',
        description: 'Никаких резких рывков прицела и наводки сквозь дым или вспышки.',
      },
    ],
    activationSteps: DEFAULT_STEPS_MANUAL,
    developerNote: 'Активируется в 1 клик по облачной ссылке профиля Midnight.',
    tariffs: [{ id: 'mn-legit-1', label: 'Cloud Share Link', days: 365, priceRub: 99, inStock: true, badge: 'Бестселлер' }],
  },
  {
    id: 'prod-midnight-semirage',
    slug: 'midnight-semirage-cfg-yuki-config',
    title: 'Midnight SEMIRAGE CFG | Yuki Config',
    shortSubtitle: 'Жёсткий семираге-профиль с авто-воллом для доминации в Premier против софтеров',
    projectSlug: 'yukicfg',
    projectName: 'YukiCFG',
    category: 'yuki-cfg',
    deliveryMethod: 'manual',
    status: 'undetected',
    startingPriceRub: 99,
    rating: 5.0,
    reviewsCount: 26,
    specs: {
      os: 'Midnight CS2',
      cpu: '0% потери FPS',
      deliverySpeed: 'Мгновенная ссылка',
      spoofer: 'Cloud Config',
    },
    description:
      'Настроенный Semirage-профиль на случай, если в противоположной команде попались нечестные игроки: быстрый фов по кнопке, прострелы ключевых позиций и чёткий радар.',
    highlights: ['Кнопка переключения из Legit', 'Настроенный Autowall', 'Облачный импорт'],
    features: [
      {
        title: 'Мгновенное переключение по бинду',
        description: 'Спокойно играйте по легиту и включайте жёсткий режим одной клавишей при необходимости.',
      },
    ],
    activationSteps: DEFAULT_STEPS_MANUAL,
    developerNote: 'Рекомендуем держать оба профиля (Legit + Semirage) в быстром списке клиента.',
    tariffs: [{ id: 'mn-semi-1', label: 'Cloud Share Link', days: 365, priceRub: 99, inStock: true }],
  },
];

export const NEWS_POSTS: NewsPost[] = [
  {
    slug: 'launch-v3',
    title: 'Запуск обновленной платформы Fayzer Resell v3',
    date: '27.10.2026',
    tag: 'Релиз платформы',
    excerpt:
      'Мы рады представить единый магазин с мгновенной автоматической выдачей через защищённый Key Pool, прямой API-интеграцией с форумами разработчиков и бесшовным Telegram Mini App.',
    paragraphs: [
      'Платформа Fayzer Resell полностью перешла на архитектуру третьей версии. Главный фокус обновления — нулевое ожидание после оплаты и единая экосистема между браузером и Telegram-ботом @resellltdbot.',
      'Для продуктов с поддержкой форумного API (Neverlose CS2, ElysiumCheats) внедрён круглосуточный шлюз автоматического повышения группы. Вы просто указываете свой никнейм при оформлении заказа, оплачиваете через СБП, банковскую карту или USDT — и получаете активную подписку менее чем за 60 секунд.',
      'В личном кабинете появилось защищённое хранилище лицензионных ключей с историями транзакций, пошаговыми мануалами запуска и встроенной тикет-системой техподдержки 24/7.',
    ],
  },
  {
    slug: 'telegram-mini-app-sync',
    title: 'Единый баланс и уведомления о рестоке в Telegram Mini App',
    date: '14.11.2026',
    tag: 'Интеграция',
    excerpt:
      'Теперь подписка на дефицитные партии ключей Melatonin и Starline работает автоматически через диплинки в @resellltdbot.',
    paragraphs: [
      'Если выбранный тариф временно закончился в пуле ключей, в карточке товара автоматически активируется кнопка подписки на пополнение.',
      'Как только новая партия ключей загружается в зашифрованный Key Pool, бот мгновенно присылает персональное уведомление в Telegram, позволяя забрать подписку прямо со смартфона без ввода паролей.',
    ],
  },
  {
    slug: 'yuki-cfg-winter-pack',
    title: 'Пополнение линейки YukiCFG: обновлённые пресеты под последний патч CS2',
    date: '21.11.2026',
    tag: 'Каталог',
    excerpt:
      'Все 8 конфигураций для Gamesense, Neverlose и Midnight актуализированы под свежую физику движения и баллистику.',
    paragraphs: [
      'Команда Yuki обновила облачные ссылки и архивы для всех владельцев Exclusive, Beta и Standard пакетов.',
      'Новые пресеты уже загружены в систему выдачи — действующие покупатели могут забрать апдейт в хранилище заказов личного кабинета.',
    ],
  },
];

export const LEGAL_PAGES: Record<LegalPageData['slug'], LegalPageData> = {
  faq: {
    slug: 'faq',
    title: 'Часто задаваемые вопросы (FAQ)',
    subtitle: 'База знаний по работе Key Pool, прямой API-выдачи, способам оплаты и гарантиям',
    updatedAt: '28 октября 2026',
    sections: [
      {
        heading: '1. Чем отличается выдача Key Pool от API-активации?',
        paragraphs: [
          'Key Pool (Моментальный ключ) — после оплаты система резервирует за вами уникальный лицензионный ключ из зашифрованного хранилища и сразу показывает его в личном кабинете и в боте @resellltdbot.',
          'API Auto-Role — ключ вводить не нужно: наш сервер обращается напрямую к API форума разработчика (например, Neverlose или ElysiumCheats) и автоматически выдаёт VIP-группу/подписку на указанный вами никнейм.',
        ],
      },
      {
        heading: '2. Как быстро приходит товар после оплаты?',
        paragraphs: [
          'Для товаров с метками Key и API процесс полностью автоматизирован и занимает от 10 до 60 секунд с момента подтверждения транзакции платёжным шлюзом.',
          'Для авторских паков с меткой «Ручная» (облачные инвайты и конфиги) инструкция открывается сразу в заказе, а персональные инвайты подтверждаются оператором в кратчайший срок.',
        ],
      },
      {
        heading: '3. Какие способы оплаты поддерживаются?',
        paragraphs: [
          'На этапе оплаты доступны Система Быстрых Платежей (СБП QR), карты российских банков (МИР, Visa, MasterCard), а также криптовалютные переводы в USDT и Litecoin.',
        ],
      },
      {
        heading: '4. Что делать, если я ошибся в никнейме при API-покупке или нужна помощь со сбросом HWID?',
        paragraphs: [
          'Сразу создайте обращение в разделе «Тикеты» (/tickets) с номером заказа либо напишите дежурному оператору 24/7 в Telegram: @resethwid.',
        ],
      },
    ],
  },
  delivery: {
    slug: 'delivery',
    title: 'Оплата и доставка цифровых товаров',
    subtitle: 'Регламент приёма платежей, электронной передачи ключей и проверки статуса заказа',
    updatedAt: '28 октября 2026',
    sections: [
      {
        heading: '1. Общие условия электронной дистрибуции',
        paragraphs: [
          '1.1. Fayzer Resell реализует исключительно цифровые лицензионные ключи, подписки и доступы к ПО. Физическая доставка не требуется — передача осуществляется мгновенно в электронном виде.',
          '1.2. Полная стоимость в рублях (RUB), срок действия тарифа, системные требования (ОС, процессор) и тип активации отображаются в карточке товара до перехода к оплате.',
        ],
      },
      {
        heading: '2. Проведение и подтверждение оплаты',
        paragraphs: [
          '2.1. Платежи обрабатываются сертифицированными сторонними платёжными провайдерами. Сервис не запрашивает и не хранит полные реквизиты банковских карт покупателя.',
          '2.2. После получения криптографического вебхука об успешной оплате система автоматически запускает выдачу ключа из пула либо отправку API-запроса партнёру.',
        ],
      },
      {
        heading: '3. Где найти купленный ключ и инструкцию',
        paragraphs: [
          '3.1. Все приобретённые лицензии, статусы активации и гайды по запуску сохраняются в разделе «Профиль / Хранилище ключей» (/profile) и синхронизируются с вашим аккаунтом в Telegram-боте @resellltdbot.',
        ],
      },
    ],
  },
  tos: {
    slug: 'tos',
    title: 'Пользовательское соглашение и условия продажи',
    subtitle: 'Публичные правила использования платформы resell.ltd и приобретения цифровых лицензий',
    updatedAt: '28 октября 2026',
    sections: [
      {
        heading: '1. Стороны и предмет соглашения',
        paragraphs: [
          '1.1. Настоящее Соглашение регулирует порядок использования веб-интерфейса resell.ltd и Telegram Mini App «Fayzer Resell», а также условия покупки цифровых ключей и подписок.',
          '1.2. Подтверждение чекбокса согласия в блоке оформления заказа означает полное ознакомление покупателя с системными требованиями и характеристиками выбранного продукта.',
        ],
      },
      {
        heading: '2. Характер цифровых продуктов и лицензий сторонних авторов',
        paragraphs: [
          '2.1. Сервис выступает официальным реселлером и автоматизированным дистрибьютором партнёрских проектов. Функционал конечного ПО, расписание обновлений под патчи игр и правила внутреннего сообщества определяются соответствующим разработчиком.',
          '2.2. Покупатель обязуется хранить полученный лицензионный ключ в тайне и внимательно проверять корректность логина/никнейма при оформлении товаров с прямой API-привязкой.',
        ],
      },
      {
        heading: '3. Безопасность и ограничения',
        paragraphs: [
          '3.1. Запрещаются попытки автоматизированного перебора промокодов, вмешательства в работу API-шлюзов и использование украденных платёжных средств.',
        ],
      },
    ],
  },
  privacy: {
    slug: 'privacy',
    title: 'Политика конфиденциальности и обработки данных',
    subtitle: 'Какие технические и учётные сведения обрабатываются для выдачи заказов и защиты аккаунта',
    updatedAt: '28 октября 2026',
    sections: [
      {
        heading: '1. Состав обрабатываемых сведений',
        paragraphs: [
          '1.1. Учётные данные: идентификатор пользователя, логин или e-mail, а при входе через Telegram — публичный Telegram ID и username для синхронизации покупок с @resellltdbot.',
          '1.2. Данные заказов: состав покупки, тариф, статус выдачи ключа, указанный покупателем никнейм на форуме разработчика (только для API-товаров) и идентификатор транзакции провайдера.',
        ],
      },
      {
        heading: '2. Цели обработки и защита информации',
        paragraphs: [
          '2.1. Данные используются исключительно для автоматической доставки оплаченных лицензий, предоставления доступа к истории ключей и оказания технической поддержки в тикетах.',
          '2.2. Сессионные cookies используются только для поддержания авторизации и не передаются рекламным сетям.',
        ],
      },
    ],
  },
  returns: {
    slug: 'returns',
    title: 'Политика возвратов и прекращения доступа',
    subtitle: 'Гарантия валидности ключей, правила замены и порядок рассмотрения заявок на возврат',
    updatedAt: '28 октября 2026',
    sections: [
      {
        heading: '1. Гарантия 100% валидности при выдаче',
        paragraphs: [
          '1.1. Если выданный из пула ключ оказался невалидным, уже активированным до момента выдачи либо автоматическая API-привязка не завершилась по технической причине на стороне шлюза, покупатель имеет безусловное право на мгновенную замену ключа или полный возврат уплаченной суммы.',
        ],
      },
      {
        heading: '2. Порядок отказа от цифрового продукта',
        paragraphs: [
          '2.1. Требования потребителей о возврате средств рассматриваются в соответствии с применимыми нормами законодательства о защите прав потребителей (включая правила расчёта при отказе в течение 7 дней и при ненадлежащем качестве цифрового товара).',
          '2.2. При осуществлении возврата соответствующий лицензионный ключ или выданная по API подписка деактивируются.',
        ],
      },
      {
        heading: '3. Как подать заявку',
        paragraphs: [
          '3.1. Откройте тикет в разделе «Поддержка» (/tickets), укажите номер заказа и приложите скриншот проблемы — дежурная команда рассмотрит заявку в приоритетном порядке.',
        ],
      },
    ],
  },
};

export const DEMO_LICENSES: PurchasedLicense[] = [
  {
    id: 'lic-1',
    orderNumber: 'FZ-90482',
    productSlug: 'starline-one',
    productTitle: 'Starline.one',
    projectName: 'Starline',
    tariffLabel: '1 Month (30 дней)',
    deliveryMethod: 'key',
    licenseValue: 'STRL-8X92-K4M9-Q77P-V3F1',
    purchasedAt: '28.11.2026 · 19:42',
    expiresAt: '28.12.2026',
    isActive: true,
    priceRub: 700,
  },
  {
    id: 'lic-2',
    orderNumber: 'FZ-89914',
    productSlug: 'neverlose-cs2-vip',
    productTitle: 'Neverlose CS2 (XenForo Авто-роль)',
    projectName: 'Neverlose CS2',
    tariffLabel: '30 Дней VIP',
    deliveryMethod: 'api',
    licenseValue: 'API LINKED → forum_user: fayzer_op',
    purchasedAt: '19.11.2026 · 14:15',
    expiresAt: '19.12.2026',
    isActive: true,
    priceRub: 1890,
  },
  {
    id: 'lic-3',
    orderNumber: 'FZ-88201',
    productSlug: 'midnight-legit-cfg-yuki-config',
    productTitle: 'Midnight LEGIT CFG | Yuki Config',
    projectName: 'YukiCFG',
    tariffLabel: 'Cloud Share Link',
    deliveryMethod: 'manual',
    licenseValue: 'https://midnight.im/cloud/cfg/yuki-legit-pro-v4',
    purchasedAt: '05.11.2026 · 22:08',
    expiresAt: 'Бессрочно',
    isActive: true,
    priceRub: 149,
  },
];

export const DEMO_ORDERS: UserOrder[] = [
  {
    id: 'ord-1',
    orderNumber: 'FZ-90482',
    title: 'Starline.one',
    subtitle: '1 Month (30 дней) · Key Pool',
    date: '28.11.2026 · 19:42',
    amountRub: 700,
    status: 'issued',
    kind: 'purchase',
    productSlug: 'starline-one',
  },
  {
    id: 'ord-2',
    orderNumber: 'FZ-89914',
    title: 'Neverlose CS2 (XenForo Авто-роль)',
    subtitle: '30 Дней VIP · API Auto-Role',
    date: '19.11.2026 · 14:15',
    amountRub: 1890,
    status: 'issued',
    kind: 'purchase',
    productSlug: 'neverlose-cs2-vip',
  },
  {
    id: 'ord-3',
    orderNumber: 'FZ-88201',
    title: 'Midnight LEGIT CFG | Yuki Config',
    subtitle: 'Cloud Share Link · YukiCFG',
    date: '05.11.2026 · 22:08',
    amountRub: 149,
    status: 'issued',
    kind: 'purchase',
    productSlug: 'midnight-legit-cfg-yuki-config',
  },
];

export const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'TCK-4109',
    subject: 'Сброс привязки HWID после обновления BIOS (Starline.one)',
    category: 'hwid',
    status: 'answered',
    updatedAt: 'Сегодня, 18:20',
    orderRef: 'FZ-90482',
    messages: [
      {
        id: 'm-1',
        sender: 'user',
        authorName: 'fayzer_operator',
        timestamp: '18:14',
        text: 'Привет! Обновил прошивку материнской платы, лоадер просит сбросить HWID на ключе STRL-8X92.',
      },
      {
        id: 'm-2',
        sender: 'operator',
        authorName: 'Support @resethwid',
        timestamp: '18:20',
        text: 'Готово! Привязка по вашему ключу сброшена через панель разработчика. Можете запускать лоадер на новой конфигурации.',
      },
    ],
  },
];

export const VALID_PROMO_CODES: Record<string, { discountPercent: number; label: string }> = {
  FAYZER10: { discountPercent: 10, label: 'Скидка 10% на первый заказ в v3' },
  RESELL: { discountPercent: 15, label: 'Промокод партнёрского запуска (-15%)' },
  CYBER: { discountPercent: 5, label: 'Бонус терминала (-5%)' },
};
