import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  Accessibility,
  CalendarDays,
  CakeSlice,
  Clock,
  DoorOpen,
  Ear,
  Eye,
  Footprints,
  Info,
  Mail,
  MapPin,
  Menu,
  Milk,
  RotateCcw,
  Send,
  TrainFront,
  TreePine,
  Users,
  X,
} from 'lucide-react';

import forestSmall from './assets/forest-720.webp';
import forestLarge from './assets/forest-1440.webp';

type ColorTheme = 'system' | 'light' | 'dark' | 'contrast';

type AccessibilitySettings = {
  theme: ColorTheme;
  fontSize: 0 | 1 | 2 | 3;
  underlineLinks: boolean;
  textSpacing: boolean;
  reduceMotion: boolean;
};

const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  theme: 'system',
  fontSize: 0,
  underlineLinks: false,
  textSpacing: false,
  reduceMotion: false,
};

const SETTINGS_STORAGE_KEY = 'losevo-accessibility-settings';
const BOOKING_EMAIL = 'nnaarraa@mail.ru';
const TELEGRAM_URL = 'https://t.me/jes0809';
const MAP_URL =
  'https://yandex.ru/maps/?text=станция%20Лосево%2C%20Ленинградская%20область';

const nav = [
  ['about', 'О кафе'],
  ['access', 'Доступность'],
  ['menu', 'Меню'],
  ['route', 'Как добраться'],
  ['booking', 'Бронирование'],
  ['contacts', 'Контакты'],
];

const access = [
  {
    Icon: DoorOpen,
    title: 'Вход без ступеней',
    text: 'В проекте предусмотрены вход без порога, ровный путь до столика и удобная ширина проходов.',
  },
  {
    Icon: Accessibility,
    title: 'Пространство для коляски',
    text: 'Свободные проходы, столы с местом для подъезда и доступный санузел заложены в концепцию.',
  },
  {
    Icon: Eye,
    title: 'Для незрячих и слабовидящих',
    text: 'Текстовое меню на сайте, крупная печать в кафе и возможность получить меню в формате Брайля.',
  },
  {
    Icon: Ear,
    title: 'Спокойная атмосфера',
    text: 'Тихая зона без фоновой музыки, мягкий свет и возможность сделать заказ письменно.',
  },
];

const menu = [
  {
    Icon: Milk,
    title: 'Вкусное молоко',
    text: 'Стакан свежего охлаждённого молока.',
    allergens: 'Молоко',
    price: '100 ₽',
  },
  {
    Icon: CakeSlice,
    title: 'Домашняя запеканка',
    text: 'Нежная творожная запеканка прямо из печи.',
    allergens: 'Молоко, изюм',
    price: '450 ₽',
  },
];

const route = [
  {
    Icon: MapPin,
    title: 'Начните в Петербурге',
    text: 'В качестве ориентира можно использовать Финляндский вокзал или станцию Девяткино.',
  },
  {
    Icon: TrainFront,
    title: 'Электричка до Лосево',
    text: 'Проверьте актуальное направление и расписание перед поездкой. Доступность конкретного состава нужно уточнять у перевозчика.',
  },
  {
    Icon: Footprints,
    title: 'От платформы до кафе',
    text: 'В концепции кафе находится рядом со станцией Лосево. Точный адрес и реальный пешеходный маршрут не заданы.',
  },
];

function readAccessibilitySettings(): AccessibilitySettings {
  if (typeof window === 'undefined') {
    return DEFAULT_ACCESSIBILITY_SETTINGS;
  }

  try {
    const stored = window.localStorage.getItem(SETTINGS_STORAGE_KEY);

    if (!stored) {
      return DEFAULT_ACCESSIBILITY_SETTINGS;
    }

    const parsed: unknown = JSON.parse(stored);

    if (typeof parsed !== 'object' || parsed === null) {
      return DEFAULT_ACCESSIBILITY_SETTINGS;
    }

    const value = parsed as Partial<AccessibilitySettings>;
    const validTheme: ColorTheme[] = ['system', 'light', 'dark', 'contrast'];
    const validFontSizes = [0, 1, 2, 3] as const;

    return {
      theme: validTheme.includes(value.theme as ColorTheme)
        ? (value.theme as ColorTheme)
        : DEFAULT_ACCESSIBILITY_SETTINGS.theme,
      fontSize: validFontSizes.includes(
        value.fontSize as (typeof validFontSizes)[number],
      )
        ? (value.fontSize as 0 | 1 | 2 | 3)
        : DEFAULT_ACCESSIBILITY_SETTINGS.fontSize,
      underlineLinks:
        typeof value.underlineLinks === 'boolean'
          ? value.underlineLinks
          : DEFAULT_ACCESSIBILITY_SETTINGS.underlineLinks,
      textSpacing:
        typeof value.textSpacing === 'boolean'
          ? value.textSpacing
          : DEFAULT_ACCESSIBILITY_SETTINGS.textSpacing,
      reduceMotion:
        typeof value.reduceMotion === 'boolean'
          ? value.reduceMotion
          : DEFAULT_ACCESSIBILITY_SETTINGS.reduceMotion,
    };
  } catch {
    return DEFAULT_ACCESSIBILITY_SETTINGS;
  }
}

function Section({
  id,
  title,
  eyebrow,
  description,
  mod,
  children,
}: {
  id: string;
  title: string;
  eyebrow?: string;
  description?: string;
  mod?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`section ${mod ? `section--${mod}` : ''}`}
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      data-reveal
    >
      <div className="container">
        <div className="section__heading">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}

          <h2 id={`${id}-title`}>{title}</h2>

          {description && (
            <p className="section__description">{description}</p>
          )}
        </div>

        {children}
      </div>
    </section>
  );
}

export function App() {
  const [settings, setSettings] = useState<AccessibilitySettings>(
    readAccessibilitySettings,
  );
  const [accessOpen, setAccessOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bookingStatus, setBookingStatus] = useState('');
  const today = new Date();
  const minBookingDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const accessTriggerRef = useRef<HTMLButtonElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = document.documentElement;

    if (settings.theme === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.dataset.theme = settings.theme;
    }

    root.dataset.textSize = String(settings.fontSize);
    root.dataset.underlineLinks = String(settings.underlineLinks);
    root.dataset.textSpacing = String(settings.textSpacing);
    root.dataset.reduceMotion = String(settings.reduceMotion);

    try {
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(settings),
      );
    } catch {
      // The controls continue to work when browser storage is unavailable.
    }
  }, [settings]);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    function handleMenuKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuTriggerRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleMenuKeyDown);
    return () => document.removeEventListener('keydown', handleMenuKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!accessOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setAccessOpen(false);
        accessTriggerRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [accessOpen]);

  useEffect(() => {
    const reduceMotionPreference = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    );

    if (
      settings.reduceMotion ||
      reduceMotionPreference?.matches ||
      !('IntersectionObserver' in window)
    ) {
      document.documentElement.classList.remove('has-scroll-reveal');
      return;
    }

    const revealItems = document.querySelectorAll<HTMLElement>(
      '[data-reveal], [data-reveal-item]',
    );

    if (revealItems.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries, activeObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', 'true');
            activeObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -36px 0px',
      },
    );

    document.documentElement.classList.add('has-scroll-reveal');
    revealItems.forEach((item) => observer.observe(item));

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('has-scroll-reveal');
    };
  }, [settings.reduceMotion]);

  function updateSetting<Key extends keyof AccessibilitySettings>(
    key: Key,
    value: AccessibilitySettings[Key],
  ) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  function resetSettings() {
    setSettings(DEFAULT_ACCESSIBILITY_SETTINGS);
  }

  function handleBookingSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const bookingDetails = [
      `Имя: ${String(formData.get('name') ?? '')}`,
      `Дата: ${String(formData.get('date') ?? '')}`,
      `Время: ${String(formData.get('time') ?? '')}`,
      `Количество гостей: ${String(formData.get('guests') ?? '')}`,
      `Пожелания: ${String(formData.get('message') ?? '').trim() || 'Не указаны'}`,
    ].join('\n');

    const subject = encodeURIComponent('Запрос на бронирование в кафе «Лосево»');
    const body = encodeURIComponent(bookingDetails);

    window.location.href = `mailto:${BOOKING_EMAIL}?subject=${subject}&body=${body}`;

    setBookingStatus(
      'Почтовое приложение должно открыться с подготовленным письмом. Отправьте его, чтобы передать заявку; само бронирование ещё не подтверждено.',
    );
  }

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        Перейти к основному содержимому
      </a>

      <header className="header">
        <div className="container header__inner">
          <a className="brand" href="#top" aria-label="Кафе Лосево — главная">
            <span className="brand__icon">
              <TreePine aria-hidden="true" />
            </span>

            <span className="brand__text">
              <strong>Лосево</strong>
              <small>Кафе у соснового леса</small>
            </span>
          </a>

          <button
            ref={menuTriggerRef}
            className="menu-toggle"
            type="button"
            aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={mobileMenuOpen}
            aria-controls="site-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? (
              <X aria-hidden="true" />
            ) : (
              <Menu aria-hidden="true" />
            )}
          </button>

          <nav
            id="site-navigation"
            className={`header__nav${mobileMenuOpen ? ' header__nav--open' : ''}`}
            aria-label="Основная навигация"
          >
            <ul className="header__list">
              {nav.map(([id, title]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={(event) => {
                      setMobileMenuOpen(false);

                      const isCompactNavigation =
                        window.matchMedia?.('(max-width: 1024px)').matches ??
                        window.innerWidth <= 1024;

                      if (isCompactNavigation) {
                        const targetId = event.currentTarget.hash.slice(1);
                        const destination = document.getElementById(targetId);

                        if (destination) {
                          const focusDestination = () =>
                            destination.focus({ preventScroll: true });

                          if (window.requestAnimationFrame) {
                            window.requestAnimationFrame(focusDestination);
                          } else {
                            focusDestination();
                          }
                        }
                      }
                    }}
                  >
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero container" id="top" tabIndex={-1}>
          <div className="hero__content" data-reveal>
            <p className="hero__badge">
              <Accessibility aria-hidden="true" />
              Доступное пространство для каждого
            </p>

            <p className="eyebrow">Ленинградская область · Лосево</p>

            <h1>
              Кафе
              <br />
              <span>«Лосево»</span>
            </h1>

            <p className="hero__lead">
              Вкусное молоко, домашняя запеканка и атмосфера настоящего
              загородного отдыха среди сосен Карельского перешейка.
            </p>

            <div className="hero__actions">
              <a className="button button--primary" href="#booking">
                Забронировать стол
              </a>

              <a className="button button--outline" href="#route">
                Как добраться
              </a>
            </div>

            <div className="hero__footnote">
              <TreePine aria-hidden="true" />
              <span>Место, где можно отдохнуть и не спешить</span>
            </div>
          </div>

          <div className="hero__image-wrap" data-reveal>
            <img
              className="hero__photo"
              src={forestSmall}
              srcSet={`${forestSmall} 720w, ${forestLarge} 1440w`}
              sizes="(min-width: 48rem) 50vw, 100vw"
              width={720}
              height={960}
              alt="Высокие сосны, лесная тропа и земля, усыпанная рыжей хвоей."
            />

            <div className="hero__image-label">
              <span className="hero__image-icon">
                <TreePine aria-hidden="true" />
              </span>
              <span>
                <strong>Ближе к природе</strong>
                <small>Уютная атмосфера Лосево</small>
              </span>
            </div>
          </div>
        </section>

        <Section
          id="about"
          eyebrow="Добро пожаловать"
          title="О кафе"
          description="Небольшое место для отдыха, вкусной еды и спокойных встреч."
        >
          <div className="about-panel">
            <div className="about-panel__main">
              <p>
                Кафе «Лосево» — это концепция уютного пространства в посёлке при
                станции Лосево, популярном месте активного отдыха.
              </p>

              <p>
                Здесь можно ненадолго забыть о повседневной суете, насладиться
                домашней едой и провести время в приятной атмосфере.
              </p>

              <p>
                Персонал готов помочь с выбором блюд, прочитать меню вслух или
                принять заказ в письменном виде.
              </p>
            </div>

            <div className="about-panel__note">
              <TreePine aria-hidden="true" />
              <strong>Простота, уют и внимание к каждому гостю.</strong>
            </div>
          </div>
        </Section>

        <Section
          id="access"
          eyebrow="Внимание к каждому"
          title="Доступность"
          description="В проектной концепции предусмотрены решения для гостей с разными потребностями."
          mod="brand"
        >
          <aside className="concept-note" aria-label="Важно об учебном проекте">
            <Info aria-hidden="true" />
            <p>
              «Лосево» — вымышленное кафе. Описанные ниже условия доступности —
              проектные решения, а не подтверждённые характеристики реального
              заведения.
            </p>
          </aside>

          <ul className="grid grid--access">
            {access.map(({ Icon, title, text }) => (
              <li className="card access-card" key={title} data-reveal-item>
                <span className="card__icon">
                  <Icon aria-hidden="true" />
                </span>

                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="menu"
          eyebrow="Домашний вкус"
          title="Наше меню"
          description="Небольшое условное меню. Состав и возможные следы аллергенов нужно уточнять перед реальным заказом."
        >
          <ul className="grid grid--menu">
            {menu.map(({ Icon, title, text, allergens, price }) => (
              <li className="card menu-card" key={title} data-reveal-item>
                <span className="card__icon">
                  <Icon aria-hidden="true" />
                </span>

                <h3>{title}</h3>
                <p>{text}</p>

                <div className="menu-card__bottom">
                  <p>
                    <span>Аллергены:</span> {allergens}
                  </p>

                  <strong className="menu-card__price">{price}</strong>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="route"
          eyebrow="Планируйте поездку"
          title="Как добраться"
          description="Текстовый маршрут — основной способ понять путь; карта и расписание доступны как дополнительные инструменты."
          mod="surface"
        >
          <ol className="trail">
            {route.map(({ Icon, title, text }, index) => (
              <li className="trail__item" key={title} data-reveal-item>
                <span className="trail__number" aria-hidden="true">
                  {index + 1}
                </span>

                <div>
                  <h3>
                    <Icon aria-hidden="true" />
                    {title}
                  </h3>

                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="route-info">
            <div>
              <h3>На автомобиле</h3>
              <p>
                По Приозерскому шоссе (А-121) в сторону Приозерска до Лосево.
                Конкретный подъезд к вымышленному кафе не задан.
              </p>
            </div>

            <div>
              <h3>На электричке</h3>
              <p>
                Расписание и условия посадки лучше уточнить перед поездкой. При
                необходимости заранее узнайте у перевозчика о доступной помощи.
              </p>
            </div>
          </div>

          <div className="route-links">
            <a
              className="button button--primary"
              href={MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MapPin aria-hidden="true" />
              Станция Лосево на карте
            </a>

            <a
              className="button button--outline"
              href="https://rasp.yandex.ru/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <TrainFront aria-hidden="true" />
              Яндекс Расписания
            </a>
          </div>
        </Section>

        <Section
          id="booking"
          eyebrow="Будем рады вас видеть"
          title="Бронирование"
          description="Заполните форму: укажите дату и время визита, количество гостей и пожелания, которые помогут подготовить комфортное посещение."
        >
          <div className="booking-panel">
            <div className="booking-panel__text">
              <h3 id="booking-form-title">Запланируем ваш отдых?</h3>
              <p>
                После отправки откроется почтовое приложение с готовым письмом.
                Проверьте его и нажмите «Отправить».
              </p>
            </div>

            <form
              className="booking-form"
              aria-labelledby="booking-form-title"
              onSubmit={handleBookingSubmit}
            >
              <div className="booking-form__fields">
                <div className="form-field">
                  <label htmlFor="booking-name">Ваше имя</label>
                  <input
                    id="booking-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Как к вам обращаться?"
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="booking-date">
                    <CalendarDays aria-hidden="true" />
                    Дата посещения
                  </label>
                  <input
                    id="booking-date"
                    name="date"
                    type="date"
                    min={minBookingDate}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="booking-time">
                    <Clock aria-hidden="true" />
                    Время
                  </label>
                  <input id="booking-time" name="time" type="time" required />
                </div>

                <div className="form-field">
                  <label htmlFor="booking-guests">
                    <Users aria-hidden="true" />
                    Количество гостей
                  </label>
                  <select id="booking-guests" name="guests" defaultValue="2">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((count) => (
                      <option value={count} key={count}>
                        {count}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-field form-field--full">
                <label htmlFor="booking-message">
                  Пожелания к посещению (необязательно)
                </label>
                <textarea
                  id="booking-message"
                  name="message"
                  rows={4}
                  placeholder="Например: тихая зона, место для коляски или меню крупным шрифтом."
                />
                <p className="form-field__hint">
                  Не нужно указывать диагнозы или другие личные медицинские
                  сведения. Напишите только то, что поможет организовать визит.
                </p>
              </div>

              <div className="booking-form__footer">
                <button className="button button--primary" type="submit">
                  <Mail aria-hidden="true" />
                  Подготовить письмо
                </button>

                <p className="booking-form__note">
                  Форма использует почтовое приложение на вашем устройстве; на
                  сервер кафе данные не отправляются. Не открылось письмо? Напишите
                  напрямую на <a href={`mailto:${BOOKING_EMAIL}`}>{BOOKING_EMAIL}</a>.
                </p>
              </div>

              <p className="booking-form__status" role="status" aria-live="polite">
                {bookingStatus}
              </p>
            </form>
          </div>
        </Section>

        <Section
          id="contacts"
          eyebrow="Мы на связи"
          title="Контакты"
          mod="surface"
        >
          <address className="contacts">
            <a className="contact-card" href={`mailto:${BOOKING_EMAIL}`}>
              <span className="card__icon">
                <Mail aria-hidden="true" />
              </span>

              <span>
                <small>Электронная почта</small>
                <strong>{BOOKING_EMAIL}</strong>
              </span>
            </a>

            <a
              className="contact-card"
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="card__icon">
                <Send aria-hidden="true" />
              </span>

              <span>
                <small>Telegram</small>
                <strong>@jes0809</strong>
              </span>
            </a>

            <a
              className="contact-card"
              href={MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="card__icon">
                <MapPin aria-hidden="true" />
              </span>

              <span>
                <small>Ориентир</small>
                <strong>Посёлок при станции Лосево</strong>
              </span>
            </a>
          </address>
        </Section>
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <a className="brand brand--footer" href="#top">
            <TreePine aria-hidden="true" />
            <strong>Лосево</strong>
          </a>

          <p>
            <Accessibility aria-hidden="true" />
            Учебный проект. Кафе вымышленное.
          </p>

          <a href="#top" className="footer__top">
            Наверх ↑
          </a>
        </div>
      </footer>

      <div className="access-widget">
        <button
          ref={accessTriggerRef}
          type="button"
          className="access-widget__trigger"
          onClick={() => setAccessOpen((open) => !open)}
          aria-expanded={accessOpen}
          aria-controls="accessibility-panel"
        >
          <Accessibility aria-hidden="true" />
          <span>Версия сайта для слабовидящих</span>
        </button>

        <section
          className="access-widget__panel"
          id="accessibility-panel"
          aria-labelledby="accessibility-title"
          aria-describedby="accessibility-description"
          aria-hidden={!accessOpen}
          hidden={!accessOpen}
        >
          <div className="access-widget__heading">
            <div>
              <p className="eyebrow">Настройте отображение</p>
              <h2 id="accessibility-title">Настройки доступности</h2>
            </div>

            <button
              type="button"
              className="access-widget__close"
              onClick={() => {
                setAccessOpen(false);
                accessTriggerRef.current?.focus();
              }}
              aria-label="Закрыть настройки доступности"
            >
              <X aria-hidden="true" />
            </button>
          </div>

          <p className="access-widget__description" id="accessibility-description">
            Изменения сохраняются на этом устройстве. Настройки не заменяют
            экранный диктор и масштабирование браузера.
          </p>

          <div className="access-widget__settings">
            <div className="access-widget__field">
              <label htmlFor="access-theme">Цветовая схема</label>
              <select
                id="access-theme"
                value={settings.theme}
                onChange={(event) =>
                  updateSetting('theme', event.currentTarget.value as ColorTheme)
                }
              >
                <option value="system">Как в системе</option>
                <option value="light">Светлая</option>
                <option value="dark">Тёмная</option>
                <option value="contrast">Высокая контрастность</option>
              </select>
            </div>

            <div className="access-widget__field">
              <label htmlFor="access-font-size">Размер текста</label>
              <select
                id="access-font-size"
                value={settings.fontSize}
                onChange={(event) =>
                  updateSetting(
                    'fontSize',
                    Number(event.currentTarget.value) as 0 | 1 | 2 | 3,
                  )
                }
              >
                <option value="0">Стандартный — 100%</option>
                <option value="1">Увеличенный — 115%</option>
                <option value="2">Крупный — 130%</option>
                <option value="3">Очень крупный — 150%</option>
              </select>
            </div>

            <label className="access-widget__option">
              <input
                type="checkbox"
                checked={settings.underlineLinks}
                onChange={(event) =>
                  updateSetting('underlineLinks', event.currentTarget.checked)
                }
              />
              <span>Всегда подчёркивать ссылки</span>
            </label>

            <label className="access-widget__option">
              <input
                type="checkbox"
                checked={settings.textSpacing}
                onChange={(event) =>
                  updateSetting('textSpacing', event.currentTarget.checked)
                }
              />
              <span>Увеличить интервалы между строками и буквами</span>
            </label>

            <label className="access-widget__option">
              <input
                type="checkbox"
                checked={settings.reduceMotion}
                onChange={(event) =>
                  updateSetting('reduceMotion', event.currentTarget.checked)
                }
              />
              <span>Отключить анимации</span>
            </label>
          </div>

          <button
            type="button"
            className="access-widget__reset"
            onClick={resetSettings}
          >
            <RotateCcw aria-hidden="true" />
            Вернуть стандартные настройки
          </button>
        </section>
      </div>
    </div>
  );
}
