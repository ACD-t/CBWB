import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { imageSizeFromFile } from 'image-size/fromFile';

export const readJSON = file => JSON.parse(readFileSync(file, 'utf8'));
const imageName = /^[a-z0-9_-]+\.(png|jpe?g|webp|avif|gif)$/i;
const slug = /^[a-z0-9-]+$/;

async function measure(directory, file) {
  if (!imageName.test(file)) throw Error(`${directory}: недопустимое имя файла ${file}`);
  const path = join(directory, file);
  const { width, height, orientation } = await imageSizeFromFile(path);
  if (!width || !height) throw Error(`Не удалось определить размер ${path}`);
  const rotated = orientation >= 5 && orientation <= 8;
  return { path, file, w: rotated ? height : width, h: rotated ? width : height };
}

export async function listCases(root, categories) {
  const cases = [];
  for (const category of Object.keys(categories)) {
    if (!slug.test(category)) throw Error(`Некорректная категория ${category}`);
    const folder = join(root, category);
    if (!existsSync(folder)) continue;
    for (const item of readdirSync(folder, { withFileTypes: true })) {
      if (!item.isDirectory() || item.name.startsWith('.')) continue;
      const id = item.name;
      const directory = join(folder, id);
      if (!slug.test(id)) throw Error(`${directory}: используйте a–z, цифры и дефис`);
      const covers = readdirSync(directory).filter(file => /^cover\./i.test(file) && imageName.test(file));
      if (covers.length !== 1) throw Error(`${directory}: нужна одна обложка cover`);
      const info = join(directory, 'case.json');
      const meta = existsSync(info) ? readJSON(info) : {};
      const cover = await measure(directory, covers[0]);
      const clip = join(directory, 'cover.mp4');
      if (existsSync(clip)) cover.video = { path: clip, file: 'cover.mp4' };
      const published = meta.published === true;
      const blocks = [];
      if (published) {
        if (!meta.title?.trim() || !Array.isArray(meta.blocks) || !meta.blocks.length) {
          throw Error(`${info}: для публикации заполните title и blocks`);
        }
        const picture = async item => ({
          image: await measure(directory, item.image),
          alt: item.alt || '',
        });
        for (const block of meta.blocks) {
          if (block.heading?.trim()) blocks.push({ heading: block.heading });
          else if (block.text?.trim()) blocks.push({ text: block.text });
          else if (block.image) blocks.push({ images: [await picture(block)], inset: block.inset === true });
          else if (Array.isArray(block.row) && block.row.length >= 2) {
            blocks.push({
              images: await Promise.all(block.row.map(picture)),
              stackOnMobile: block.stackOnMobile === true,
            });
          } else throw Error(`${info}: нужен heading, text, image или row из нескольких изображений`);
        }
      }
      cases.push({
        category, cover, published, blocks, wide: meta.wide === true,
        url: `cases/${category}/${id}`,
        title: meta.title || id.replaceAll('-', ' '),
        label: meta.label, lead: meta.lead,
        alt: meta.alt || meta.title || id.replaceAll('-', ' '),
        order: meta.order ?? 0,
      });
    }
  }
  return cases.sort((a, b) => b.order - a.order || a.url.localeCompare(b.url));
}
