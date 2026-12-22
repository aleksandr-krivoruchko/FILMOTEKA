// Keeps the film modal as tall as the poster (desktop/tablet):
// the right column gets the poster's height; if its content does not fit,
// first hide actors (down to MIN_CAST), then cut the description by lines.
const DESKTOP = window.matchMedia('(min-width: 768px)');
const MIN_CAST = 4;
const MIN_TEXT_LINES = 3;

function reset(wrapper, text, items) {
  wrapper.style.height = '';
  text.style.webkitLineClamp = '';
  text.classList.remove('card__text--clamped');
  items.forEach(item => (item.hidden = false));
}

const overflows = wrapper => wrapper.scrollHeight > wrapper.clientHeight + 1;

export function fitModal(container) {
  const wrapper = container.querySelector('.card__wrapper');
  const poster = container.querySelector('.card__poster img');
  const text = container.querySelector('.card__text');
  if (!wrapper || !poster || !text) return;
  const items = [...container.querySelectorAll('.cast-list__item')];
  const castBlock = container.querySelector('.card__cast');

  reset(wrapper, text, items);
  if (castBlock) castBlock.hidden = false;
  if (!DESKTOP.matches || !poster.offsetHeight) return;

  wrapper.style.height = `${poster.offsetHeight}px`;

  // 1) fewer actors, keeping at least MIN_CAST (two rows)
  for (let i = items.length - 1; i >= MIN_CAST && overflows(wrapper); i -= 1) {
    items[i].hidden = true;
  }
  // two columns: do not leave a half-filled last row
  const visible = items.filter(item => !item.hidden);
  if (visible.length % 2 === 1 && visible.length > MIN_CAST) visible[visible.length - 1].hidden = true;
  if (!overflows(wrapper)) return;

  // 2) shorten the description line by line
  const lineHeight = parseFloat(getComputedStyle(text).lineHeight) || 20;
  let lines = Math.round(text.scrollHeight / lineHeight);
  text.classList.add('card__text--clamped');
  while (lines > MIN_TEXT_LINES && overflows(wrapper)) {
    lines -= 1;
    text.style.webkitLineClamp = String(lines);
  }
  if (!overflows(wrapper)) return;

  // 3) still too tall (very long title): hide the remaining actors one by one
  for (let i = Math.min(items.length, MIN_CAST) - 1; i >= 0 && overflows(wrapper); i -= 1) {
    items[i].hidden = true;
  }
  if (castBlock && items.every(item => item.hidden)) castBlock.hidden = true;

  // 4) space freed by hidden actors goes back to the description
  const natural = Math.round(text.scrollHeight / lineHeight) + 1;
  while (lines < natural && !overflows(wrapper)) {
    lines += 1;
    text.style.webkitLineClamp = String(lines);
  }
  if (overflows(wrapper)) text.style.webkitLineClamp = String(lines - 1);
}

// Re-fit when the poster finishes loading and when the window is resized
export function watchModal(container) {
  const poster = container.querySelector('.card__poster img');
  const run = () => fitModal(container);
  if (poster && !poster.complete) poster.addEventListener('load', run, { once: true });
  run();
}

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const container = document.querySelector('.card.modal');
    if (container && container.querySelector('.card__wrapper')) fitModal(container);
  }, 150);
});
DESKTOP.addListener(() => {
  const container = document.querySelector('.card.modal');
  if (container && container.querySelector('.card__wrapper')) fitModal(container);
});
