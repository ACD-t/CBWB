// These shapes are used only until the team supplies artwork.
const icons = {
  mascot: `
    <path d="M15 25C2 16 17 2 26 14Q32 12 38 14C47 2 62 16 49 25C61 49 44 54 32 54S3 49 15 25Z"/>
    <path d="M24 29v4m16-4v4" stroke-width="3.5"/>
    <path d="M27 39q5 7 10 0"/>`,
  facades: `
    <path d="M11 29v23h42V29M7 24l6-13h38l6 13M7 24h50M17 24l3-13m7 13 1-13m9 13-1-13m11 13-3-13"/>
    <path d="M7 24a5 5 0 0 0 10 0 5 5 0 0 0 10 0 5 5 0 0 0 10 0 5 5 0 0 0 10 0 5 5 0 0 0 10 0"/>
    <path d="M18 35h14v10H18zM39 52V35h8v17"/>`,
  graphics: Array.from({length: 8}, (_, i) =>
    `<ellipse cx="32" cy="19" rx="6.3" ry="13" transform="rotate(${45 * i} 32 32)"/>`).join(''),
  guide: `
    <path d="M32 18q-10-7-25-4v34q13-3 25 4 12-7 25-4V14q-15-3-25 4v34"/>
    <path d="M14 23q6-1 12 2m-12 5q6-1 12 2m12-7q6-3 12-2m-12 9q6-3 12-2m-12 9q6-3 12-2"/>`,
  merch: `
    <path d="M24 10q8 4 16 0l10 4 10 13-10 7-4-5v25H18V29l-4 5-10-7 10-13Z"/>
    <path d="M24 10c0 11 16 11 16 0M18 48h28M8 23l10 7m38-7-10 7"/>`,
  'smart-pvz': `
    <path d="M12 28l20-10 20 10v21L32 59 12 49zM12 28l20 10 20-10M32 38v21M22 23l20 10v8"/>
    <path d="M20 10q12-9 24 0m-18 4q6-5 12 0"/>`,
};

const samples = [
  ['mascot', 4, 5], ['facades', 3, 2], ['graphics', 1, 1], ['merch', 3, 4],
  ['guide', 5, 6], ['smart-pvz', 4, 3], ['graphics', 16, 9], ['facades', 1, 1],
  ['merch', 4, 5], ['mascot', 1, 1], ['guide', 3, 2], ['smart-pvz', 3, 4],
  ['graphics', 3, 4], ['facades', 16, 9], ['mascot', 4, 3], ['merch', 1, 1],
  ['guide', 4, 5], ['graphics', 3, 2], ['smart-pvz', 1, 1], ['mascot', 3, 4],
  ['facades', 4, 5], ['merch', 3, 2], ['smart-pvz', 16, 9], ['guide', 1, 1],
  ['facades', 4, 3], ['graphics', 5, 7], ['guide', 3, 4], ['merch', 4, 3],
  ['mascot', 3, 2], ['smart-pvz', 4, 5],
];

export function placeholders(categories) {
  return samples.filter(([id]) => Object.hasOwn(categories, id))
    .map(([id, w, h]) => `
      <li data-category="${id}" class="tile sample"
          style="aspect-ratio:${w}/${h}">
        <svg viewBox="0 0 64 64" aria-hidden="true">${icons[id]}</svg>
        <span>${categories[id]}</span><small>${w}:${h}</small>
      </li>`).join('');
}
