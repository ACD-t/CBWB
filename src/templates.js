import { placeholders } from './placeholder.js';

const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function page(site, section, body, title, base = './') {
  const brand = site.logo
    ? `<img src="${base}logo.svg" alt="${escape(site.name)}">`
    : `<svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
         <path d="M16 0v32M0 16h32M4.7 4.7l22.6 22.6m0-22.6L4.7 27.3" stroke="currentColor" stroke-width="5.5"/>
       </svg>${escape(site.name)}`;
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escape(title)} — ${escape(site.name)}</title>
  ${site.logo ? `<link rel="icon" type="image/svg+xml" href="${base}logo.svg">` : ''}
  <link rel="stylesheet" href="${base}style.css">
</head>
<body>
  <header>
    <a class="brand" href="${base}index.html">${brand}</a>
    <nav aria-label="Разделы">
      <a href="${base}index.html" ${section === 'gallery' ? 'aria-current="page"' : ''}>Галерея</a>
      <a href="${base}about.html" ${section === 'about' ? 'aria-current="page"' : ''}>О нас</a>
    </nav>
  </header>
  <main>${body}</main>
</body>
</html>`;
}

function image(source, alt, prefix, lazy = true) {
  if (source.video) {
    return `<video autoplay muted loop playsinline preload="metadata"
      width="${source.w}" height="${source.h}" aria-label="${escape(alt)}"
      poster="${prefix}${source.file}" src="${prefix}${source.video.file}"></video>`;
  }
  return `<img src="${prefix}${source.file}" width="${source.w}" height="${source.h}"
    alt="${escape(alt)}" decoding="async" loading="${lazy ? 'lazy' : 'eager'}">`;
}

function tile(project, index) {
  const {category, cover, url, alt, published} = project;
  const img = image(cover, alt, url + '/', index >= 6);
  return `<li class="tile" data-category="${category}"${project.wide ? ' data-wide' : ''} style="aspect-ratio:${cover.w}/${cover.h}">
    ${published ? `<a href="${url}/index.html">${img}</a>` : img}
  </li>`;
}

export function gallery(site, cases) {
  const categories = Object.fromEntries(Object.entries(site.categories).map(([id, name]) => [id, escape(name)]));
  const filters = Object.entries({ all: 'Всё', ...categories }).map(([id, name]) =>
    `<button type="button" data-filter="${id}" aria-pressed="${id === 'all'}">${name}</button>`);
  return page(site, 'gallery', `
    <h1 class="sr-only">Галерея</h1>
    <div class="toolbar">
      <div class="filters" role="group" aria-label="Категории">${filters.join('')}</div>
      <div class="views" role="group" aria-label="Вид галереи">
        <button type="button" data-view="feed" aria-pressed="true" aria-label="Лента" title="Лента">
          <svg viewBox="0 0 18 18" aria-hidden="true"><rect x="1" y="1" width="7" height="7" rx="1.5"/><rect x="10" y="1" width="7" height="7" rx="1.5"/><rect x="1" y="10" width="16" height="7" rx="1.5"/></svg>
          <span>Лента</span>
        </button>
        <button type="button" data-view="grid" aria-pressed="false" aria-label="Сетка" title="Сетка">
          <svg viewBox="0 0 18 18" aria-hidden="true"><rect x="1" y="1" width="7" height="7" rx="1.5"/><rect x="10" y="1" width="7" height="7" rx="1.5"/><rect x="1" y="10" width="7" height="7" rx="1.5"/><rect x="10" y="10" width="7" height="7" rx="1.5"/></svg>
          <span>Сетка</span>
        </button>
      </div>
    </div>
    <ul class="gallery">
      ${cases.map(tile).join('')}
      ${site.showPlaceholders ? placeholders(categories) : ''}
    </ul>
    <p class="empty" hidden>Здесь пока нет работ</p>
    <script src="./gallery.js"></script>`, 'Галерея');
}

export function about(site) {
  return page(site, 'about', `
    <article><h1>О нас</h1><p>${escape(site.about)}</p></article>`, 'О нас');
}

export function detail(site, project) {
  const body = project.blocks.map(block => block.image
    ? image(block.image, block.alt, './')
    : `<p>${escape(block.text)}</p>`).join('\n');
  return page(site, 'case', `
    <article>
      <h1>${escape(project.title)}</h1>
      ${image(project.cover, project.alt, './', false)}
      ${body}
    </article>`, project.title, '../../../');
}
