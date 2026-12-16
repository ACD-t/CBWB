const gallery = document.querySelector('.gallery');
const tiles = [...gallery.children];
const buttons = [...document.querySelectorAll('[data-filter]')];
const empty = document.querySelector('.empty');
let visible = tiles;

// The build writes the real image ratios. Layout never waits for an image download.
function layout() {
  const styles = getComputedStyle(gallery);
  const count = Number(styles.getPropertyValue('--columns'));
  const gap = parseFloat(styles.columnGap);
  const width = (gallery.clientWidth - (count - 1) * gap) / count;
  const heights = Array(count).fill(0);

  for (const tile of visible) {
    const column = heights.indexOf(Math.min(...heights));
    const [w, h] = tile.style.aspectRatio.split('/').map(Number);
    tile.style.width = width + 'px';
    tile.style.left = column * (width + gap) + 'px';
    tile.style.top = heights[column] + 'px';
    heights[column] += width * h / w + gap;
  }
  gallery.style.height = Math.max(0, ...heights.map(height => height - gap)) + 'px';
  gallery.classList.add('packed');
}

function select(id) {
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === id));
  }
  visible = tiles.filter(tile => {
    tile.hidden = id !== 'all' && tile.dataset.category !== id;
    return !tile.hidden;
  });
  empty.hidden = visible.length > 0;
  layout();
}

function restore() {
  const id = location.hash.slice(1);
  select(buttons.some(button => button.dataset.filter === id) ? id : 'all');
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    const id = button.dataset.filter;
    if (button.getAttribute('aria-pressed') === 'true') return;
    history.pushState(null, '', id === 'all' ? location.pathname + location.search : '#' + id);
    select(id);
  });
}
window.addEventListener('popstate', restore);
window.addEventListener('resize', layout);
restore();

// Stop decoding off-screen and filtered clips. Resume when the tile returns.
const clips = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) {
      target.muted = true;
      target.play().catch(() => { /* The browser can restrict autoplay. */ });
    } else {
      target.pause();
    }
  }
});
gallery.querySelectorAll('video').forEach(video => clips.observe(video));
