import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { listCases, readJSON } from './content.js';
import { gallery, about, detail } from '../src/templates.js';

const site = readJSON('content/site.json');
site.logo = existsSync('content/logo.svg');
const cases = await listCases('content/cases', site.categories);

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
for (const file of ['style.css', 'gallery.js']) copyFileSync('src/' + file, 'dist/' + file);
if (site.logo) copyFileSync('content/logo.svg', 'dist/logo.svg');
writeFileSync('dist/index.html', gallery(site, cases));
writeFileSync('dist/about.html', about(site));

for (const project of cases) {
  const dir = 'dist/' + project.url;
  mkdirSync(dir, {recursive: true});
  const copy = image => copyFileSync(image.path, dir + '/' + image.file);
  copy(project.cover);
  if (project.cover.video) copy(project.cover.video);
  if (!project.published) continue;
  for (const block of project.blocks) {
    for (const item of block.images ?? []) copy(item.image);
  }
  writeFileSync(dir + '/index.html', detail(site, project));
}
console.log(`Галерея → dist/index.html · Обложек: ${cases.length} · Страниц кейсов: ${cases.filter(c => c.published).length}`);
