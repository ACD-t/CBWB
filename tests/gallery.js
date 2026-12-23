import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';

const portrait = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAQAAAAFCAAAAABHxhIHAAAAC0lEQVR4nGNgwAEAABkAASXrHA4AAAAASUVORK5CYII=', 'base64');
const landscape = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAMAAAACCAAAAAC4HznGAAAAC0lEQVR4nGNggAAAAAgAAbdYc5UAAAAASUVORK5CYII=', 'base64');

test('Обложки, публикация и снятие кейса с публикации', t => {
  const root = mkdtempSync(join(tmpdir(), 'portfolio-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  symlinkSync(resolve('src'), join(root, 'src'), 'dir');
  const build = () => execFileSync(process.execPath, [resolve('scripts/build.js')], {cwd: root});
  const one = join(root, 'content/cases/mascot/test');
  const two = join(root, 'content/cases/facades/test');
  const dist = join(root, 'dist');
  const index = () => readFileSync(join(dist, 'index.html'), 'utf8');
  const detail = join(dist, 'cases/mascot/test/index.html');
  const extra = join(dist, 'cases/mascot/test/extra.png');
  for (const dir of [one, two]) mkdirSync(dir, {recursive:true});
  writeFileSync(join(root, 'content/site.json'), JSON.stringify({
    name: 'Тест', about: 'Команда', categories: {mascot:'Маскот',facades:'Фасады'}, showPlaceholders:false
  }));
  writeFileSync(join(one, 'cover.png'), portrait);
  writeFileSync(join(two, 'cover.png'), landscape);
  writeFileSync(join(one, 'extra.png'), landscape);
  build();
  assert.match(index(), /aspect-ratio:4\/5/);
  assert.match(index(), /aspect-ratio:3\/2/);
  assert.match(index(), /data-view="feed" aria-pressed="true"/);
  assert.match(index(), /data-view="grid" aria-pressed="false"/);
  assert.doesNotMatch(index(), /data-wide/);
  assert.doesNotMatch(index(), /href="cases|tile sample/);
  assert(!existsSync(detail) && !existsSync(extra));

  writeFileSync(join(one, 'pattern.png'), portrait);
  const meta = {
    title:'A & B', order: 10, label:'Маскот', lead:'Вступление & детали',
    blocks:[{heading:'Форма & цвет'}, {text:'<текст>'}, {image:'extra.png'}, {
      row:[{image:'pattern.png', alt:'Узор'}, {image:'extra.png', alt:'Пример'}]
    }, {
      stackOnMobile:true, row:[{image:'extra.png'}, {image:'pattern.png'}]
    }]
  };
  const update = published => {
    writeFileSync(join(one, 'case.json'), JSON.stringify({...meta, published}));
    build();
  };
  update(true);
  assert.match(index(), /href="cases\/mascot\/test\/index.html"/);
  assert(index().indexOf('mascot/test') < index().indexOf('facades/test'));
  assert(existsSync(extra));
  const page = readFileSync(detail, 'utf8');
  assert.match(page, /A &amp; B/);
  assert.match(page, /&lt;текст&gt;/);
  assert.match(page, /src=".\/extra.png"/);
  assert.match(page, /Вступление &amp; детали[\s\S]+cover.png[\s\S]+&lt;текст/);
  assert.match(page, /<h2>Форма &amp; цвет<\/h2>/);
  assert.match(page, /class="story-row" style="--tracks:0.8fr 1.5fr"/);
  assert.match(page, /class="story-row story-boards" style="--tracks:1.5fr 0.8fr"/);
  assert.match(page, /alt="Узор"[\s\S]+alt="Пример"/);
  const arrow = index().match(/<svg class="case-arrow".*?<\/svg>/)?.[0];
  assert(arrow);
  const back = `<a class="story-back" href="../../../index.html">${arrow}Галерея</a>`;
  assert.equal(page.split(back).length - 1, 2);
  const pattern = join(dist, 'cases/mascot/test/pattern.png');
  assert(existsSync(pattern));

  update(false);
  assert(!existsSync(pattern));
  assert(!existsSync(detail) && !existsSync(extra));
  assert.doesNotMatch(index(), /href="cases/);

  // A clip uses the still's dimensions and stays visible even without a case page.
  const clip = Buffer.from('test-video');
  writeFileSync(join(one, 'cover.mp4'), clip);
  writeFileSync(join(two, 'case.json'), JSON.stringify({ wide: true }));
  build();
  assert.match(index(), /data-category="facades" data-wide/);
  assert.equal(index().match(/facades\/test\/cover.png/g).length, 1);
  assert.match(index(), /<video autoplay muted loop playsinline/);
  assert.match(index(), /poster="cases\/mascot\/test\/cover.png" src="cases\/mascot\/test\/cover.mp4"/);
  assert.deepEqual(readFileSync(join(dist, 'cases/mascot/test/cover.mp4')), clip);
  assert.doesNotMatch(index(), /href="cases/);
});
