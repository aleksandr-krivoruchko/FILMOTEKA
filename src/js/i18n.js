// Interface language: English / Ukrainian.
// Static texts are marked in HTML with data-i18n attributes,
// dynamic ones use t('key'). The choice is kept in localStorage.
import axios from 'axios';

const STORAGE_KEY = 'lang';
export const LANGS = ['en', 'uk'];

const dictionaries = {
  en: {
    'nav.home': 'home',
    'nav.library': 'my library',
    'nav.login': 'Log in',
    'nav.logout': 'Log out',
    'nav.darkMode': 'Dark mode toggle',
    'lang.switch': 'Language',
    'search.placeholder': 'Search movies',
    'search.error': 'Search result not successful. Enter the correct movie name and try again.',
    'library.watched': 'watched',
    'library.queue': 'queue',
    'library.emptyAccent': 'Whooops!',
    'library.emptyTitle': 'No films added yet!',
    'library.emptyText': 'Check back after adding a few films in your library.',
    'auth.title': 'Sign in',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.signIn': 'Sign in',
    'auth.create': 'Create account',
    'modal.trailer': 'TRAILER',
    'modal.votes': 'Vote / Votes',
    'modal.popularity': 'Popularity',
    'modal.originalTitle': 'Original Title',
    'modal.genre': 'Genre',
    'modal.about': 'About',
    'modal.cast': 'Cast',
    'modal.addWatched': 'add to watched',
    'modal.addQueue': 'add to queue',
    'modal.removeWatched': 'remove from watched',
    'modal.removeQueue': 'remove from queue',
    'modal.addedWatched': 'added to watched',
    'modal.addedQueue': 'added to queue',
    'modal.alreadyWatched': 'already added to watched',
    'modal.alreadyQueue': 'already added to queue',
    'modal.trailerQuery': 'official trailer',
    'card.posterAlt': 'Film poster',
    'genre.other': 'Other',
    'footer.rights': '© 2022 | All Rights Reserved |',
    'footer.developed': 'Developed with',
    'footer.by': 'by',
    'footer.students': 'GoIT Students',
    'team.title': 'team "Good Evening"',
    'team.andriydzyunyak': 'Andrii Dziuniak',
    'team.krivoruchko': 'Oleksandr Kryvoruchko',
    'team.alexlex7': 'Oleksii Losiev',
    'team.shevchenkolga': 'Olha Shevchenko',
    'team.kostusta': 'Stanislav Kostiuchenko',
    'team.sokyrko': 'Mykhailo Sokyrko',
    'team.vovafil': 'Volodymyr Filatov',
    'team.bielich': 'Yevhen Bielich',
    'error.generic': 'Something went wrong. Sorry for the inconvenience',
    'filters.genre': 'Genre',
    'filters.year': 'Year',
    'filters.sort': 'Sort',
    'filters.allGenres': 'All genres',
    'filters.allYears': 'All years',
    'filters.years': 'Years',
    'filters.periods': 'Periods',
    'filters.before80': 'Before 1980',
    'filters.sortPopular': 'Popular now',
    'filters.sortNewest': 'Newest first',
    'filters.sortOldest': 'Oldest first',
    'filters.sortRating': 'Top rated',
    'filters.sortVotes': 'Most voted',
    'filters.reset': 'Clear',
    'filters.empty': 'No movies match these filters. Try changing them.',
  },
  uk: {
    'nav.home': 'головна',
    'nav.library': 'моя бібліотека',
    'nav.login': 'Увійти',
    'nav.logout': 'Вийти',
    'nav.darkMode': 'Перемкнути темну тему',
    'lang.switch': 'Мова',
    'search.placeholder': 'Пошук фільмів',
    'search.error': 'Нічого не знайдено. Введіть правильну назву фільму і спробуйте ще раз.',
    'library.watched': 'переглянуті',
    'library.queue': 'черга',
    'library.emptyAccent': 'Ой!',
    'library.emptyTitle': 'Тут ще немає фільмів!',
    'library.emptyText': 'Додайте кілька фільмів до бібліотеки, і вони з’являться тут.',
    'auth.title': 'Вхід',
    'auth.email': 'Пошта',
    'auth.password': 'Пароль',
    'auth.signIn': 'Увійти',
    'auth.create': 'Створити акаунт',
    'modal.trailer': 'ТРЕЙЛЕР',
    'modal.votes': 'Оцінка / Голоси',
    'modal.popularity': 'Популярність',
    'modal.originalTitle': 'Оригінальна назва',
    'modal.genre': 'Жанр',
    'modal.about': 'Опис',
    'modal.cast': 'Актори',
    'modal.addWatched': 'до переглянутих',
    'modal.addQueue': 'у чергу',
    'modal.removeWatched': 'прибрати з переглянутих',
    'modal.removeQueue': 'прибрати з черги',
    'modal.addedWatched': 'додано до переглянутих',
    'modal.addedQueue': 'додано в чергу',
    'modal.alreadyWatched': 'вже у переглянутих',
    'modal.alreadyQueue': 'вже в черзі',
    'modal.trailerQuery': 'трейлер українською',
    'card.posterAlt': 'Постер фільму',
    'genre.other': 'Інше',
    'footer.rights': '© 2022 | Усі права захищено |',
    'footer.developed': 'Зроблено з',
    'footer.by': '',
    'footer.students': 'студентами GoIT',
    'team.title': 'команда «Добрий вечір»',
    'team.andriydzyunyak': 'Андрій Дзюняк',
    'team.krivoruchko': 'Олександр Криворучко',
    'team.alexlex7': 'Олексій Лосєв',
    'team.shevchenkolga': 'Ольга Шевченко',
    'team.kostusta': 'Станіслав Костюченко',
    'team.sokyrko': 'Михайло Сокирко',
    'team.vovafil': 'Володимир Філатов',
    'team.bielich': 'Євген Бєліч',
    'error.generic': 'Щось пішло не так. Вибачте за незручності',
    'filters.genre': 'Жанр',
    'filters.year': 'Рік',
    'filters.sort': 'Сортування',
    'filters.allGenres': 'Усі жанри',
    'filters.allYears': 'Усі роки',
    'filters.years': 'Роки',
    'filters.periods': 'Періоди',
    'filters.before80': 'До 1980',
    'filters.sortPopular': 'Популярні зараз',
    'filters.sortNewest': 'Від новинок до старих',
    'filters.sortOldest': 'Від старих до новинок',
    'filters.sortRating': 'За рейтингом',
    'filters.sortVotes': 'За кількістю голосів',
    'filters.reset': 'Очистити',
    'filters.empty': 'Немає фільмів за цими фільтрами. Спробуйте змінити їх.',
  },
};

function detectLang() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (LANGS.includes(saved)) return saved;
  return (navigator.language || '').toLowerCase().startsWith('uk') ? 'uk' : 'en';
}

export const lang = detectLang();
export const tmdbLanguage = lang === 'uk' ? 'uk-UA' : 'en-US';

export function t(key) {
  if (key in dictionaries[lang]) return dictionaries[lang][key];
  if (key in dictionaries.en) return dictionaries.en[key];
  return key;
}

// Applies translations to elements inside root:
// data-i18n -> text, data-i18n-placeholder, data-i18n-aria-label, data-i18n-alt
export function translate(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  root.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
    el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
  });
  root.querySelectorAll('[data-i18n-alt]').forEach(el => {
    el.alt = t(el.dataset.i18nAlt);
  });
}

// Reloading re-requests all movies, genres and texts in the new language
export function setLang(newLang) {
  if (!LANGS.includes(newLang) || newLang === lang) return;
  localStorage.setItem(STORAGE_KEY, newLang);
  window.location.reload();
}

// Every TMDB request gets the current language
axios.interceptors.request.use(config => {
  const url = config.url || '';
  if (url.includes('api.themoviedb.org') && !/[?&]language=/.test(url)) {
    config.params = Object.assign({}, config.params, { language: tmdbLanguage });
  }
  return config;
});

function initSwitcher() {
  document.querySelectorAll('[data-lang]').forEach(btn => {
    const isActive = btn.dataset.lang === lang;
    btn.classList.toggle('lang-switch__btn--active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });
}

document.documentElement.lang = lang;
translate();
initSwitcher();
