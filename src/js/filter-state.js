// Current filter values and how they map to TMDB /discover parameters.
// Kept free of imports so api.js can use it without import cycles.

export const filterState = { genre: '', year: '', sort: 'popular' };

const SORTS = {
  popular: { sort_by: 'popularity.desc' },
  newest: { sort_by: 'primary_release_date.desc', 'vote_count.gte': 20 },
  oldest: { sort_by: 'primary_release_date.asc', 'vote_count.gte': 20 },
  rating: { sort_by: 'vote_average.desc', 'vote_count.gte': 300 },
  votes: { sort_by: 'vote_count.desc' },
};

export function hasActiveFilters() {
  return Boolean(filterState.genre || filterState.year || filterState.sort !== 'popular');
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

// null -> no filters: the gallery shows today's trending movies as before
export function getDiscoverParams() {
  if (!hasActiveFilters()) return null;

  const params = Object.assign({}, SORTS[filterState.sort] || SORTS.popular);
  // Only released movies
  params['primary_release_date.lte'] = today();

  if (filterState.genre) params.with_genres = filterState.genre;

  // year: "y:2024" or period "p:2010-2019" ("p:0-1979" = before the 80s)
  const [kind, value] = filterState.year.split(':');
  if (kind === 'y') params.primary_release_year = value;
  if (kind === 'p') {
    const [from, to] = value.split('-');
    if (Number(from) > 0) params['primary_release_date.gte'] = `${from}-01-01`;
    const end = `${to}-12-31`;
    if (end < params['primary_release_date.lte']) params['primary_release_date.lte'] = end;
  }
  return params;
}
