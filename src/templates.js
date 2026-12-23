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
      <a href="${base}index.html" ${section === 'gallery' ? 'aria-current="page"' : section === 'case' ? 'aria-current="true"' : ''}>Галерея</a>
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

const caseArrow = '<svg class="case-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';

function tile(project, index) {
  const {category, cover, url, alt, published} = project;
  const img = image(cover, alt, url + '/', index >= 6);
  return `<li class="tile" data-category="${category}"${project.wide ? ' data-wide' : ''} style="aspect-ratio:${cover.w}/${cover.h}">
    ${published ? `<a href="${url}/index.html" aria-label="Открыть кейс «${escape(project.title)}»">${img}${caseArrow}</a>` : img}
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

function storyBlock({ heading, text, images, inset, stackOnMobile }) {
  if (heading) return `<h2>${escape(heading)}</h2>`;
  if (text) return `<p>${escape(text)}</p>`;
  const pictures = images.map(item => image(item.image, item.alt, './')).join('');
  if (images.length === 1) return inset ? `<div class="story-inset">${pictures}</div>` : pictures;
  // Proportional widths give all pictures the same height without cropping.
  const columns = images.map(({ image }) => `${image.w / image.h}fr`).join(' ');
  const stack = stackOnMobile || (images.length === 2 && images.every(({ image }) => image.w / image.h >= 1.5));
  return `<div class="story-row${stack ? ' story-boards' : ''}" style="--tracks:${columns}">${pictures}</div>`;
}

export function detail(site, project) {
  const back = `<a class="story-back" href="../../../index.html">${caseArrow}Галерея</a>`;
  return page(site, 'case', `
    <article class="story${project.cover.w > project.cover.h ? ' story-landscape' : ''}">
      <div class="story-meta">${back}${project.label ? `<span>${escape(project.label)}</span>` : ''}</div>
      <h1>${escape(project.title)}</h1>
      ${project.lead ? `<p class="story-lead">${escape(project.lead)}</p>` : ''}
      ${image(project.cover, project.alt, './', false)}
      ${project.blocks.map(storyBlock).join('\n')}
      <footer>${back}</footer>
    </article>`, project.title, '../../../');
}
