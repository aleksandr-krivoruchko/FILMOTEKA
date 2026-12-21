import Notiflix from 'notiflix';
import { t } from './i18n';


export function loadData(key) {
   
  try {
     return JSON.parse(localStorage.getItem(key))

  } catch (error) {

     Notiflix.Notify.warning(t('error.generic'));
     return {};
  }
}

export function saveData(key, payload) {
    localStorage.setItem(key, JSON.stringify(payload));
}
