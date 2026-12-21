// Filter row under the search: genre, year / period, sorting, clear.
import { filterState } from './filter-state';
import { namesOfGenres } from './galery';
import { fetch as reloadGallery } from './pagination';
import { t } from './i18n';

const form = document.querySelector('[data-filters]');
const genreSelect = form.querySelector('[data-filter-genre]');
const yearSelect = form.querySelector('[data-filter-year]');
const sortSelect = form.querySelector('[data-filter-sort]');

const option = (value, label) => `<option value="${value}">${label}</option>`;

function fillGenres() {
  const genres = [...namesOfGenres.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  genreSelect.innerHTML =
    option('', t('filters.allGenres')) + genres.map(([id, name]) => option(id, name)).join('');
}

function fillYears() {
  const current = new Date().getFullYear();
  const years = [];
  for (let y = current; y > current - 10; y -= 1) years.push(option(`y:${y}`, y));
  const periods = [
    option(`p:2020-${current}`, `2020 – ${current}`),
    option('p:2010-2019', '2010 – 2019'),
    option('p:2000-2009', '2000 – 2009'),
    option('p:1990-1999', '1990 – 1999'),
    option('p:1980-1989', '1980 – 1989'),
    option('p:0-1979', t('filters.before80')),
  ];
  yearSelect.innerHTML =
    option('', t('filters.allYears')) +
    `<optgroup label="${t('filters.years')}">${years.join('')}</optgroup>` +
    `<optgroup label="${t('filters.periods')}">${periods.join('')}</optgroup>`;
}

function fillSort() {
  sortSelect.innerHTML = [
    option('popular', t('filters.sortPopular')),
    option('newest', t('filters.sortNewest')),
    option('oldest', t('filters.sortOldest')),
    option('rating', t('filters.sortRating')),
    option('votes', t('filters.sortVotes')),
  ].join('');
}

function apply() {
  filterState.genre = genreSelect.value;
  filterState.year = yearSelect.value;
  filterState.sort = sortSelect.value;
  form.classList.toggle('filters--active', Boolean(filterState.genre || filterState.year || filterState.sort !== 'popular'));
  reloadGallery();
}

fillGenres();
fillYears();
fillSort();

form.addEventListener('change', apply);
// "reset" restores the first option of every select, then reload
form.addEventListener('reset', () => setTimeout(apply, 0));
form.addEventListener('submit', e => e.preventDefault());
