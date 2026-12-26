/*
 * Builds public/media/grill-on-the-green-menu.pdf from the live menu, as a
 * tagged PDF with real text. Run it after any menu change:
 *
 *   node --env-file=.env.local scripts/build-menu-pdf.mjs
 *
 * Needs Google Chrome. Set CHROME_PATH if it is not in the default location.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'public/media/grill-on-the-green-menu.pdf');
const chrome =
  process.env.CHROME_PATH ??
  'C:/Program Files/Google/Chrome/Application/chrome.exe';
const apiBase = process.env.WP_API_BASE_URL;

if (!apiBase) {
  throw new Error('WP_API_BASE_URL is not set. Run with --env-file=.env.local');
}

const response = await fetch(`${apiBase}/wp-json/gotg/v1/menu`);
if (!response.ok) {
  throw new Error(`Menu request failed: ${response.status}`);
}
const menu = await response.json();
const raw = new Set(
  JSON.parse(
    readFileSync(path.join(root, 'src/data/raw-or-undercooked.json'), 'utf8'),
  ),
);

const allItems = menu.sections.flatMap((section) => [
  ...section.items,
  ...(section.children ?? []).flatMap((child) => child.items),
]);
const slugs = new Set(allItems.map((item) => item.slug));
const unknown = [...raw].filter((slug) => !slugs.has(slug));
if (unknown.length > 0) {
  // A renamed dish would silently lose its food-safety marker.
  throw new Error(`Marked dishes missing from the menu: ${unknown.join(', ')}`);
}

const escape = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const price = (variants) =>
  variants
    .map(({ amount, label }) =>
      `${label ? `${escape(label)} ` : ''}$${amount.toFixed(2)}`)
    .join(' / ');

const details = (item) => {
  const parts = [];
  if (item.description) parts.push(escape(item.description));
  if (raw.has(item.slug)) {
    parts.push('<strong>*May be served raw or undercooked.</strong>');
  }
  return parts.length > 0 ? `<p>${parts.join(' ')}</p>` : '';
};

const renderItem = (item) => `
  <li>
    <h3><span>${raw.has(item.slug) ? '*' : ''}${escape(item.name)}</span> <span>${price(item.priceVariants)}</span></h3>
    ${details(item)}
  </li>`;

// Sections with no descriptions (Sides) print as one band across the page.
const isCompact = (section) => !section.items.some((item) => item.description);
const compact = menu.sections.filter(isCompact);
const full = menu.sections.filter((section) => !isCompact(section));

const renderSection = (section) => `
  <section class="${isCompact(section) ? 'compact' : ''}">
    <h2>${escape(section.title)}</h2>
    <ul>${[...section.items, ...(section.children ?? []).flatMap((c) => c.items)].map(renderItem).join('')}</ul>
  </section>`;

const asset = (file) => pathToFileURL(path.join(root, 'public', file)).href;
const { site, location } = menu._global;

const html = `<!doctype html>
<html lang="en-US"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src file:; style-src 'unsafe-inline'">
<title>${escape(site.name)} Menu</title>
<style>
  @page { size: Letter; margin: 0.3in 0.45in; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font: 8.5pt/1.25 Arial, sans-serif; color: #111; }
  header { display: flex; align-items: center; justify-content: center; gap: 16pt; margin-bottom: 4pt; }
  header img { height: 38pt; }
  h1 { font-size: 15pt; color: #1e4338; }
  main { columns: 2; column-gap: 24pt; }
  h2 { font-size: 14pt; color: #1e4338; border-bottom: 1.5pt solid #1e4338; margin-bottom: 5pt; break-after: avoid; }
  ul { list-style: none; }
  li { break-inside: avoid; margin-bottom: 3.5pt; }
  h3 { font-size: 9.5pt; display: flex; justify-content: space-between; gap: 8pt; }
  section { margin-bottom: 6pt; }
  .compact ul { columns: 5; column-gap: 14pt; }
  .compact li { margin-bottom: 2pt; }
  footer { border-top: 1pt solid #1e4338; margin-top: 4pt; padding-top: 4pt; }
</style></head><body>
<header><img src="${asset('brand/logo-horizontal.png')}" alt="${escape(site.name)}"><div><h1>Menu</h1>
<p>${escape(location.streetAddress)}, ${escape(location.city)}, ${escape(location.state)} ${escape(location.postalCode)}. Phone 805-842-2947</p></div></header>
<main>${full.map(renderSection).join('')}</main>
${compact.map(renderSection).join('')}
<footer><p>${escape(menu.disclaimer)}</p></footer>
</body></html>`;

const work = mkdtempSync(path.join(tmpdir(), 'gotg-menu-'));
try {
  const page = path.join(work, 'menu.html');
  writeFileSync(page, html);
  execFileSync(chrome, [
    '--headless',
    '--disable-gpu',
    '--no-pdf-header-footer',
    '--export-tagged-pdf',
    '--generate-pdf-document-outline',
    `--user-data-dir=${path.join(work, 'profile')}`,
    `--print-to-pdf=${output}`,
    pathToFileURL(page).href,
  ], { timeout: 45_000, stdio: 'ignore' });
} finally {
  try {
    rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  } catch {
    // Chrome can hold its profile open for a moment on Windows.
    console.warn(`Could not remove temporary folder ${work}`);
  }
}
console.log(`Wrote ${path.relative(root, output)}: ${allItems.length} dishes, ${raw.size} marked.`);
