import Notiflix from 'notiflix';
import modalMovie from '../templates/modal_movie.hbs';
import { onAuthStateChanged } from 'firebase/auth';
import { fetchMovieById } from './api';
import { saveData, loadData} from './storage';
import { auth, writeUserData, readUserData } from './auth';
import {onWatchBtnClick, onQueueBtnClick} from "./header-buttons-handlers";
import axios from 'axios';
import { lang, t, translate } from './i18n';
import { watchModal } from './modal-fit';

Notiflix.Notify.init({
  width: '300px',
  position: 'left-top',
  distance: '40px',
  clickToClose: true,
  fontSize: '22px',
  cssAnimationStyle: 'from-left',
  fontAwesomeIconSize: '30px',
});

const refs = {
  libraryList: document.querySelector('.library__list'),
  modal: document.querySelector('[data-modal]'),
  modalContainer: document.querySelector('.card'),
  trailerVideo: document.querySelector('.trailer-video'),
};
refs.libraryList.addEventListener('click', onOpenModal);
let currentFilmId;
let currentTrailerTitle;
let filmsIds = {
  watchedFilmsIds: [],
  queueFilmsIds: [],
};

// Авторизация
onAuthStateChanged(auth, user => {
  if (user) {
    readUserData(user)
      .then(data => {
        filmsIds.watchedFilmsIds = data.val().watchedFilmsIds;
        filmsIds.queueFilmsIds = data.val().queueFilmsIds;

        saveData('filmsIds', filmsIds);
      })
      .catch(e => console.log(e));
  }
});

// Открытие модалки
function onOpenModal(e) {

  if (loadData('filmsIds')) {
    filmsIds = loadData('filmsIds');
  }
  refs.modalContainer.innerHTML = '';
  currentFilmId = e.target.closest('li').dataset.id;

  fetchMovieById(currentFilmId).then(createModal);

}
async function createModal(data) {
  // TMDB has no Ukrainian description for some films: fall back to English
  if (!data.overview && lang !== 'en') {
    try {
      const { data: en } = await axios.get(
        `https://api.themoviedb.org/3/movie/${data.id}?api_key=0a0eacc01c98f8ef04ac7ca82867ea4e&language=en-US`,
      );
      data.overview = en.overview;
    } catch (e) {
      console.log(e);
    }
  }
  // Top-billed actors for the list under the poster
  const cast = ((data.credits && data.credits.cast) || []).slice(0, 8);
  data.cast = cast.map(({ name, character, profile_path }) => ({
    name,
    character,
    photo: profile_path ? `https://image.tmdb.org/t/p/w185${profile_path}` : '',
    initials: name
      .split(' ')
      .map(part => part[0])
      .slice(0, 2)
      .join(''),
  }));
  const markup = modalMovie(data);

  refs.modalContainer.insertAdjacentHTML('beforeend', markup);
  translate(refs.modalContainer);
  refs.modal.classList.remove('is-hidden');
  document.body.style.overflow = 'hidden';

  addEventListeners();
  pushHistoryStep();
  // after the modal is visible: sizes are known
  watchModal(refs.modalContainer);
  checkHomepageForDuplicates();
  checkLibraryForDuplicates();
}


// Функция обработки события по кнопке добавления в просмотренные фильмы
function onAddWatchedBtn(e) {
  const button = e.target;

  if (filmsIds.watchedFilmsIds.some(id => id === currentFilmId)) {
	  filmsIds.watchedFilmsIds = filmsIds.watchedFilmsIds.filter(id => id !== currentFilmId);
button.classList.remove('button--warning');
button.classList.add('button--orange');
button.textContent = t('modal.addWatched');

  saveData('filmsIds', filmsIds);
    onWatchBtnClick();
    return;
  }
  
  onAuthStateChanged(auth, user => {
    if (user) {
      writeUserData(user, filmsIds);
    } else {
      console.log('вы не вошли');
    }
  });

  filmsIds.watchedFilmsIds.push(currentFilmId);
  saveData('filmsIds', filmsIds);
  changeStyleBtn(button, 'watched');
}

// Функция обработки события по кнопке добавления фильма в очередь
function onAddQueueBtn(e) {
  const button = e.target;

  if (filmsIds.queueFilmsIds.some(id => id === currentFilmId)) {
	  filmsIds.queueFilmsIds = filmsIds.queueFilmsIds.filter(id => id !== currentFilmId);
button.classList.remove('button--warning');
button.classList.add('button--orange');
button.textContent = t('modal.addQueue');
  saveData('filmsIds', filmsIds);
onQueueBtnClick();
    return;
  }

  onAuthStateChanged(auth, user => {
    if (user) {
      writeUserData(user, filmsIds);
    } else {
      console.log('вы не вошли');
    }
  });

  filmsIds.queueFilmsIds.push(currentFilmId);
  saveData('filmsIds', filmsIds);
  changeStyleBtn(button, 'queue');
}

// Функция обработки бэкдропа: a click outside the card closes everything
function backDropHandler(e) {
  if (e.currentTarget === e.target) {
    stepBack(openLevel());
  }
}

// --- What is open: 0 nothing, 1 the film card, 2 the card with its trailer ---
function isModalOpen() {
  return !refs.modal.classList.contains('is-hidden');
}
function isTrailerOpen() {
  const trailer = refs.modalContainer.querySelector('.trailer-video');
  return Boolean(trailer && trailer.classList.contains('active'));
}
function openLevel() {
  if (!isModalOpen()) return 0;
  return isTrailerOpen() ? 2 : 1;
}

// --- Browser history: every opened layer is one step, so the phone's
// Back button closes the trailer first, then the card ---
function historyDepth() {
  return (history.state && history.state.filmModalDepth) || 0;
}
function pushHistoryStep() {
  history.pushState({ filmModalDepth: historyDepth() + 1 }, '');
}
// Closes `levels` layers. The steps we pushed are taken back off the history,
// and the popstate handler below does the closing
function stepBack(levels) {
  if (levels <= 0) return;
  if (historyDepth() >= levels) {
    history.go(-levels);
    return;
  }
  closeTo(openLevel() - levels);
}
function closeTo(level) {
  if (level < 2) closeTrailer();
  if (level < 1) onCloseModal();
}
window.addEventListener('popstate', () => {
  const depth = historyDepth();
  closeTo(depth);
  // Forward button onto a step whose layer is already closed: step off it again
  const open = openLevel();
  if (depth > open) history.go(open - depth);
});

// Закрытие модалки
function onCloseModal() {
  if (!isModalOpen()) return;
  closeTrailer();
  refs.modal.classList.add('is-hidden');
  document.removeEventListener('keydown', onEscapeClick);
  refs.modal.removeEventListener('click', backDropHandler);
  document.body.style.overflow = '';
}

// Hides the trailer and stops it: a hidden iframe would keep playing sound
function closeTrailer() {
  const trailer = refs.modalContainer.querySelector('.trailer-video');
  if (!trailer) return;
  setTrailerSrc(trailer, '');
  refs.modalContainer.querySelector('.trailer-video').classList.remove('active');
  refs.modalContainer.classList.remove('card--trailer');
}

// Changing an iframe's src adds a step to the page's history, and Back would
// then go through the video instead of closing it: put in a fresh iframe instead
function setTrailerSrc(trailer, src) {
  const current = refs.modalContainer.querySelector('.trailer-video') || trailer;
  const fresh = current.cloneNode(false);
  fresh.removeAttribute('src');
  if (src) fresh.setAttribute('src', src);
  current.replaceWith(fresh);
}

// The cross and Escape close one layer: the trailer if it is open, else the card
function onCloseBtnClick() {
  stepBack(1);
}
function onEscapeClick(e) {
  if (e.code === 'Escape') {
    stepBack(1);
  }
}

// Добавление слушателей событий
function addEventListeners() {
  document.addEventListener('keydown', onEscapeClick);
  refs.modal.addEventListener('click', backDropHandler);
  const closeBtn = document.querySelector('.close-button');
  closeBtn.addEventListener('click', onCloseBtnClick);
  const addWatchedBtn = document.querySelector('[data-watched]');
  addWatchedBtn.addEventListener('click', onAddWatchedBtn);
  const addQueueBtn = document.querySelector('[data-queue]');
  addQueueBtn.addEventListener('click', onAddQueueBtn);
  const trailerBtn = document.querySelector('.trailer-btn');
  trailerBtn.addEventListener('click', onTrailerBtnClick);
}


// Запрос трейлера на апи ютуба 
//  Kак получить ключ https://www.pandoge.com/stati-i-sovety/kak-poluchit-api-key-dlya-raboty-s-servisom-youtube
async function fetch(name) {
  const API = 'AIzaSyCZe9rPo2hXxE-YtCc92VzPMTl5oX22cU8';
  const url = `https://www.googleapis.com/youtube/v3/search?q=${encodeURIComponent(`${name} ${t('modal.trailerQuery')}`)}&key=${API}`;
  const response = await axios.get(`${url}`);
  const trailerId = response.data.items[0].id.videoId;
  return trailerId;
}

// Функция обработки события на кнопку открытия трейлера
function onTrailerBtnClick() {
  if (isTrailerOpen()) return;
  const trailer = refs.modalContainer.querySelector('.trailer-video');

  currentTrailerTitle = trailer.dataset.title;
  fetch(currentTrailerTitle).then(trailerId => {
    // the trailer may have been closed while the search was running
    if (isTrailerOpen()) {
      setTrailerSrc(trailer, `https://www.youtube.com/embed/${trailerId}`);
    }
  });

  trailer.classList.add('active');
  refs.modalContainer.classList.add('card--trailer');
  // on a phone the card scrolls: the trailer sits at its top
  refs.modalContainer.scrollTop = 0;
  pushHistoryStep();
}

// Проверка на наличие фильма в библиотеке и применение соответствующих стилей на кнопки
function checkLibraryForDuplicates() {
	const currentPage = document.querySelector('[data-lib-btn]');

	if(currentPage.classList.contains('site-nav__link--current')){
	    	  if (filmsIds.queueFilmsIds.some(id => id === currentFilmId)) {
const btnQueue = document.querySelector('[data-queue]');
	  btnQueue.classList.add("button--warning");
	  btnQueue.textContent = t('modal.removeQueue');
  }

      	  if (filmsIds.watchedFilmsIds.some(id => id === currentFilmId)) {
		  const btnWatched = document.querySelector('[data-watched]');
	  btnWatched.classList.add("button--warning");
	  btnWatched.textContent = t('modal.removeWatched');
  }
	}
}

// Проверка на наличие фильма на главной и применение соответствующих стилей на кнопки
function checkHomepageForDuplicates() {
	const currentPage = document.querySelector('[data-home-btn]');

	if(currentPage.classList.contains('site-nav__link--current')){

if (filmsIds.queueFilmsIds.some(id => id === currentFilmId)) {
const btnQueue = document.querySelector('[data-queue]');
	  btnQueue.classList.add("button--warning");
	  btnQueue.textContent = t('modal.alreadyQueue');
  btnQueue.setAttribute('disabled', "disabled");
  btnQueue.classList.add('card__btn--disabled');
  }

      	  if (filmsIds.watchedFilmsIds.some(id => id === currentFilmId)) {
		  const btnWatched = document.querySelector('[data-watched]');
	  btnWatched.classList.add("button--warning");
	  btnWatched.textContent = t('modal.alreadyWatched');
    btnWatched.setAttribute('disabled', "disabled");
            btnWatched.classList.add('card__btn--disabled');

  }	} 
}

// Получение текущей страницы
function getCurrentPage() {
  // Compare by the data attribute, not by the link text (it is translated)
  const homeLink = document.querySelector('[data-home-btn]');

  if (homeLink.classList.contains('site-nav__link--current')) {
    return 'home'
  } else {
        return 'library';
  }
}

// Функция изменения стиля кнопок при добавлении фильма
function changeStyleBtn(button, name) {
    const currentPage = getCurrentPage();

          button.classList.remove('button--orange');
button.classList.add('button--warning');

          if(currentPage == 'library'){
button.textContent = t(name === 'watched' ? 'modal.removeWatched' : 'modal.removeQueue');
          } else {
            button.textContent = t(name === 'watched' ? 'modal.addedWatched' : 'modal.addedQueue');
            button.setAttribute('disabled', "disabled");
            button.classList.add('card__btn--disabled')
    }
}

// Функция удаления фильма
function removeMovieById(button, array) {
array = array.filter(id => id !== currentFilmId);
button.classList.remove('button--warning');
button.classList.add('button--orange');
button.textContent = t('modal.addWatched');
}

