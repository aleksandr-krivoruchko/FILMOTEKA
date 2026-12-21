import axios from 'axios';
import { startPreloader, stopPreloader } from './preloader';
import { getDiscoverParams } from './filter-state';
// Поиск фильма по номеру id.
export async function fetchMovieById(id) {
  startPreloader();
  const url = `https://api.themoviedb.org/3/movie/${id}`;
  const parmams = {
    api_key: '0a0eacc01c98f8ef04ac7ca82867ea4e',
  };
  // credits: cast list for the film modal
  const response = await axios.get(`${url}?api_key=${parmams.api_key}&append_to_response=credits`);
  stopPreloader();
  return response.data;
}

// Список фильмов для галереи: тренды дня или результат фильтров (discover)
export async function fetchMovies(page = 1) {
  startPreloader();
  const discover = getDiscoverParams();
  const url = discover
    ? 'https://api.themoviedb.org/3/discover/movie'
    : 'https://api.themoviedb.org/3/trending/movie/day';
  const params = Object.assign(
    { api_key: '0a0eacc01c98f8ef04ac7ca82867ea4e', page },
    discover || {},
  );
  try {
    const response = await axios.get(url, { params });
    // TMDB serves at most 500 pages
    response.data.total_results = Math.min(response.data.total_results, 500 * 20);
    return response.data;
  } finally {
    stopPreloader();
  }
}
