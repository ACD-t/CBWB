const gallery = document.querySelector('.gallery');
const tiles = [...gallery.children];
const filters = [...document.querySelectorAll('[data-filter]')];
const views = [...document.querySelectorAll('[data-view]')];
const empty = document.querySelector('.empty');
let visible = tiles;
let view = 'feed';

function ratio(tile) {
  const [width, height] = tile.style.aspectRatio.split('/').map(Number);
  return height / width;
}

function place(tile, left, top, width) {
  tile.style.width = width + 'px';
  tile.style.left = left + 'px';
  tile.style.top = top + 'px';
}

// Assign to the shortest column first, as in the compact grid. Before a wide
// cover, solve for a common bottom edge by changing column widths, never crops.
function pack(group, top, count, width, gap, alignBottom) {
  if (!group.length) return top;
  if (alignBottom) count = Math.min(count, group.length);
  const usable = width - gap * (count - 1);
  const standard = usable / count;
  const columns = Array.from({length: count}, () => ({ tiles: [], ratio: 0, height: 0 }));
  for (const tile of group) {
    const col = columns.reduce((a, b) => a.height <= b.height ? a : b);
    col.tiles.push(tile);
    col.ratio += ratio(tile);
    col.height = col.ratio * standard + (col.tiles.length - 1) * gap;
  }

  let height = Math.max(...columns.map(col => col.height));
  if (alignBottom) {
    // A column's width is (height - its vertical gaps) / sum of height ratios.
    const gaps = columns.map(col => (col.tiles.length - 1) * gap);
    const weights = columns.map(col => 1 / col.ratio);
    const gapWidth = weights.reduce((sum, weight, i) => sum + weight * gaps[i], 0);
    height = (usable + gapWidth) / weights.reduce((sum, weight) => sum + weight, 0);
    columns.forEach((col, i) => { col.width = (height - gaps[i]) * weights[i]; });
  }

  let x = 0;
  for (const col of columns) {
    const w = col.width ?? standard;
    let y = top;
    for (const tile of col.tiles) {
      place(tile, x, y, w);
      y += w * ratio(tile) + gap;
    }
    x += w + gap;
  }
  return top + height + gap;
}

function layout() {
  const styles = getComputedStyle(gallery);
  const count = Number(styles.getPropertyValue('--columns'));
  const gap = parseFloat(styles.columnGap);
  const width = gallery.getBoundingClientRect().width;
  let top = 0;
  let group = [];
  for (const tile of visible) {
    if (view === 'feed' && tile.hasAttribute('data-wide')) {
      top = pack(group, top, count, width, gap, true);
      group = [];
      place(tile, 0, top, width);
      top += width * ratio(tile) + gap;
    } else {
      group.push(tile);
    }
  }
  top = pack(group, top, count, width, gap, false);
  gallery.style.height = Math.max(0, top - gap) + 'px';
  gallery.classList.add('packed');
}

function restore() {
  const url = new URL(location.href);
  const category = url.hash.slice(1);
  const id = filters.some(b => b.dataset.filter === category) ? category : 'all';
  view = url.searchParams.get('view') === 'grid' ? 'grid' : 'feed';
  for (const button of views) button.setAttribute('aria-pressed', String(button.dataset.view === view));
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === id));
  visible = tiles.filter(tile => {
    tile.hidden = id !== 'all' && tile.dataset.category !== id;
    return !tile.hidden;
  });
  empty.hidden = visible.length > 0;
  layout();
}

for (const button of [...filters, ...views]) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const url = new URL(location.href);
    const { filter, view } = button.dataset;
    if (filter) url.hash = filter === 'all' ? '' : filter;
    else if (view === 'grid') url.searchParams.set('view', view);
    else url.searchParams.delete('view');
    history.pushState(null, '', url);
    restore();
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
