import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { parseHTML } from 'linkedom';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'dist');
try { await access(path.join(output, 'index.html')); }
catch { throw new Error('Build artifacts are missing. Run npm run build before npm test.'); }
const html = await readFile(path.join(output, 'index.html'), 'utf8');
const { document } = parseHTML(html);
async function listFiles(directory, prefix = '') {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const name = prefix + entry.name;
    if (entry.isDirectory()) files.push(...await listFiles(path.join(directory, entry.name), name + '/'));
    else files.push(name);
  }
  return files;
}
const files = await listFiles(output);
const localResource = value => value && !/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(value);


test('deployment contains only public assets and excludes source, tooling and private files', () => {
  const allowedRoot = new Set(['index.html', '404.html', 'sw.js', 'manifest.json', 'robots.txt', 'sitemap.xml', '_headers', 'Logo.png', 'banner-480.png', 'qr-donate.png', 'party.html', 'tts.html', 'spookydance.mp4']);
  for (const filename of files) {
    assert.ok(allowedRoot.has(filename)
      || /^google[a-zA-Z0-9]+\.html$/.test(filename)
      || /^assets\/[a-z0-9-]+\.[a-f0-9]{12}\.(?:js|css|webp)$/.test(filename)
      || /^icons\/icon-(?:32|180|192|512|maskable-512)\.png$/.test(filename)
      || /^story\/(?:[^/]+\/)*[^/]+\.html$/.test(filename)
      || filename === 'sens-lab/index.html'
      || /^recap\/(?:index\.html|jxoexe\.html|story-card-chibi\.png|story-card-jxoexe\.png|chibi-hush-sova\.jpg|chibi-jxoexe\.jpg|chibi-agents\.js|recap-maker\.js)$/.test(filename)
      || /^dance\/(?:index\.html|Logo\.png|assets\/[^/]+\.(?:js|css|png|webp|jpg|svg|woff2?))$/.test(filename)
      || /^showcase(?:-v2)?\/(?:index\.html|[^/]+\.(?:mp4|wav))$/.test(filename),
    `Unexpected file in deployment: ${filename}`);
  }
  assert.ok(!files.some(filename => /(?:^|\/)(?:node_modules|tests|scripts|\.git|\.env)(?:\/|$)|\.(?:ps1|bat|mjs|map)$|package(?:-lock)?\.json$|README/i.test(filename)));
});

test('every local page resource exists and fingerprinted assets match their content', async () => {
  const references = [
    ...[...document.querySelectorAll('[src]')].map(element => element.getAttribute('src')),
    ...[...document.querySelectorAll('link[href], a[download]')].map(element => element.getAttribute('href'))
  ].filter(localResource);
  assert.ok(references.length > 5);
  for (const reference of references) {
    const filename = decodeURIComponent(reference.split(/[?#]/)[0]).replace(/^\//, '');
    const resolved = path.resolve(output, filename);
    assert.ok(resolved.startsWith(output + path.sep), `Resource escapes deployment: ${reference}`);
    await assert.doesNotReject(access(resolved), `Missing local resource: ${reference}`);
  }
  for (const filename of files.filter(name => name.startsWith('assets/'))) {
    const hash = createHash('sha256').update(await readFile(path.join(output, filename))).digest('hex').slice(0, 12);
    assert.equal(filename.split('.')[1], hash, `Stale fingerprint: ${filename}`);
  }
});

test('production JavaScript is local and deferred, parses, and retains inline event handlers', async () => {
  const scripts = [...document.querySelectorAll('script[src]')];
  assert.equal(scripts.length, 3);
  const definedFunctions = new Set();
  for (const script of scripts) {
    assert.ok(localResource(script.getAttribute('src')), 'Third-party JavaScript must load on demand');
    assert.ok(script.hasAttribute('defer'), 'Main scripts must not block HTML parsing');
    assert.doesNotMatch(script.getAttribute('src'), /tailwind|peerjs|cdn\./i);
    const js = await readFile(path.join(output, script.getAttribute('src')), 'utf8');
    assert.doesNotThrow(() => new vm.Script(js), 'Generated JavaScript must parse');
    for (const match of js.matchAll(/\bfunction\s+([\w$]+)\s*\(/g)) definedFunctions.add(match[1]);
  }
  const handlerNames = [...document.querySelectorAll('[onclick], [oninput], [onchange]')].flatMap(element =>
    ['onclick', 'oninput', 'onchange'].flatMap(attribute => [...(element.getAttribute(attribute) || '').matchAll(/(?<![.\w])([A-Za-z_$]\w*)\s*\(/g)].map(match => match[1])));
  assert.ok(handlerNames.length > 30);
  for (const name of new Set(handlerNames)) assert.ok(definedFunctions.has(name), `Generated scripts lost global handler: ${name}`);
  for (const frame of document.querySelectorAll('iframe')) {
    assert.ok(!frame.getAttribute('src') || frame.getAttribute('src') === 'about:blank', 'Embeds must stay idle before interaction');
  }
});

test('compiled CSS includes dynamic feature styles and motion/focus accessibility', async () => {
  const stylesheet = [...document.querySelectorAll('link[rel="stylesheet"]')].find(element => localResource(element.getAttribute('href')));
  assert.ok(stylesheet);
  const css = await readFile(path.join(output, stylesheet.getAttribute('href')), 'utf8');
  for (const selector of [
    '.hover\\:border-cyan-500\\/50:hover',
    '.bg-pink-500\\/20',
    '.group:hover .group-hover\\:drop-shadow-\\[0_0_8px_rgba\\(168\\,85\\,247\\,0\\.6\\)\\]',
    '.page-hidden',
    ':focus-visible',
    '[data-theme=gold]',
    '.from-amber-400',
    'prefers-reduced-motion'
  ]) assert.ok(css.includes(selector), `Missing production CSS for ${selector}`);
});

test('optimized hero images preserve dimensions while reducing download size', async () => {
  for (const [source, prefix] of [['banner-480.png', 'banner'], ['Logo.png', 'avatar']]) {
    const original = await readFile(path.join(root, source));
    const filename = files.find(name => name.startsWith(`assets/${prefix}.`) && name.endsWith('.webp'));
    assert.ok(filename, `Missing optimized ${prefix}`);
    const optimized = await readFile(path.join(output, filename));
    const before = await sharp(original).metadata();
    const after = await sharp(optimized).metadata();
    assert.equal(after.width, before.width);
    assert.equal(after.height, before.height);
    assert.ok(optimized.length < original.length * .5, `${prefix} should be at least 50% smaller`);
    const image = document.querySelector(`img[src="${filename}"]`);
    assert.ok(image, `Page must use optimized ${prefix}`);
    assert.ok(image.hasAttribute('width') && image.hasAttribute('height'), 'Images need reserved layout dimensions');
  }
});

test('manifest icons have valid dimensions and cache rules match versioned assets', async () => {
  const manifest = JSON.parse(await readFile(path.join(output, 'manifest.json'), 'utf8'));
  assert.equal(manifest.start_url, '/');
  assert.ok(manifest.icons.some(icon => icon.sizes === '192x192'));
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512' && icon.purpose === 'maskable'));
  for (const icon of manifest.icons) {
    const [width, height] = icon.sizes.split('x').map(Number);
    const actual = await sharp(path.join(output, icon.src)).metadata();
    assert.equal(actual.width, width, `Incorrect width for ${icon.src}`);
    assert.equal(actual.height, height, `Incorrect height for ${icon.src}`);
    assert.equal(actual.format, 'png');
  }
  const headers = await readFile(path.join(output, '_headers'), 'utf8');
  assert.match(headers, /\/assets\/\*\s+Cache-Control: public, max-age=31536000, immutable/);
  assert.match(headers, /\/index\.html\s+Cache-Control: public, max-age=0, must-revalidate/);
  assert.match(headers, /X-Content-Type-Options: nosniff/);
});

test('modernized shell ships 404, valid Service Worker, hero poster preload, SRI, and updated sitemap', async () => {
  const notFound = await readFile(path.join(output, '404.html'), 'utf8');
  assert.match(notFound, /<h1>404<\/h1>/);
  const swJs = await readFile(path.join(output, 'sw.js'), 'utf8');
  assert.doesNotThrow(() => new vm.Script(swJs), 'Generated Service Worker must parse');
  assert.match(swJs, /dalines-hub-[a-f0-9]{12}/);

  const heroPoster = files.find(name => name.startsWith('assets/heroposter.') && name.endsWith('.webp'));
  assert.ok(heroPoster, 'Missing fingerprinted hero poster');
  const video = document.getElementById('hero-dance-video');
  assert.equal(video.getAttribute('poster'), heroPoster);
  const preload = document.querySelector(`link[rel="preload"][as="image"][href="${heroPoster}"]`);
  assert.ok(preload, 'Hero poster must be preloaded');
  assert.equal(preload.getAttribute('fetchpriority'), 'high');

  assert.doesNotMatch(html, /db\.onlinewebfonts\.com/);
  const faLink = [...document.querySelectorAll('link[rel="stylesheet"]')].find(el => (el.getAttribute('href') || '').includes('font-awesome'));
  assert.ok(faLink, 'Expected Font Awesome link');
  assert.match(faLink.getAttribute('integrity') || '', /^sha384-/);
  assert.equal(faLink.getAttribute('crossorigin'), 'anonymous');

  const sitemap = await readFile(path.join(output, 'sitemap.xml'), 'utf8');
  assert.match(sitemap, /\/recap\//);
});

test('recap maker ships all 30 Valorant Chibi agents, client-side Riot parser, SRI JSZip, and Riot download link', async () => {
  const recapHtml = await readFile(path.join(output, 'recap/index.html'), 'utf8');
  assert.match(recapHtml, /https:\/\/privacy\.riotgames\.com\//);
  assert.match(recapHtml, /jszip\/3\.10\.1\/jszip\.min\.js[\s\S]*integrity="sha384-/);

  const chibiJs = await readFile(path.join(output, 'recap/chibi-agents.js'), 'utf8');
  const makerJs = await readFile(path.join(output, 'recap/recap-maker.js'), 'utf8');
  const ctx = vm.createContext({ window: {}, globalThis: {}, console });
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInContext(chibiJs, ctx, { filename: 'recap/chibi-agents.js' });
  vm.runInContext(makerJs, ctx, { filename: 'recap/recap-maker.js' });

  const playable = ctx.CHIBI_AGENTS.filter(a => a.role !== 'Special');
  assert.equal(playable.length, 30, 'Expected all 30 playable Valorant agents');
  const names = new Set(playable.map(a => a.name));
  for (const mustHave of ['Jett', 'Sova', 'Reyna', 'Clove', 'Vyse', 'Tejo', 'Waylay', 'Veto', 'Miks', 'Hush']) {
    assert.ok(names.has(mustHave), `Missing Chibi agent: ${mustHave}`);
  }

  const quick = ctx.buildQuickCardData({ riotId: 'Tester#TH', hours: 500, matches: 1000, rankedWr: 52.5, spend: 4500, cheatingReports: 7 });
  assert.equal(quick.riot_id, 'Tester#TH');
  assert.equal(quick.kpi.val_hours, 500);
  assert.equal(quick.kpi.val_matches, 1000);
  assert.equal(quick.kpi.ranked_wr, 52.5);
  assert.equal(quick.reports.reports_received.CHEATING, 7);

  const parsed = await ctx.parseRiotFiles([
    { name: 'account.json', text: async () => JSON.stringify({ game_name: 'Tuang', tag_line: 'VAL' }) },
    { name: 'valorant_match_history.csv', text: async () => 'GameStartTime,Queue,Outcome,MatchLength\n2026-05-01T14:00:00Z,Competitive,Win,1800\n2026-05-02T15:00:00Z,Competitive,Loss,2400\n' },
    { name: 'transactions.csv', text: async () => 'Date,Product,Amount,Currency,VP\n2026-05-01T14:00:00Z,VALORANT,1500,THB,5350\n' }
  ]);
  assert.equal(parsed.riot_id, 'Tuang#VAL');
  assert.equal(parsed.kpi.val_matches, 2);
  assert.equal(parsed.kpi.ranked_wr, 50);
  assert.equal(parsed.kpi.total_thb, 1500);
  assert.equal(parsed.kpi.val_vp, 5350);
});

test('all existing public subpages and their local media survive packaging', async () => {
  const expected = [
    'party.html', 'tts.html', 'spookydance.mp4', 'story/index.html',
    'dance/index.html', 'dance/Logo.png', 'showcase/index.html',
    'showcase-v2/index.html', 'showcase-v2/dalines_showcase_15s.mp4', 'showcase-v2/audio.wav',
    ...(await listFiles(path.join(root, 'dance/assets'))).map(filename => 'dance/assets/' + filename)
  ];
  for (const filename of expected) {
    const original = await readFile(path.join(root, filename));
    const packaged = await readFile(path.join(output, filename));
    assert.equal(createHash('sha256').update(packaged).digest('hex'), createHash('sha256').update(original).digest('hex'), `Public route or media changed unexpectedly: ${filename}`);
  }
  for (const filename of expected.filter(name => name.endsWith('.html'))) {
    const { document: page } = parseHTML(await readFile(path.join(output, filename), 'utf8'));
    const resources = [
      ...[...page.querySelectorAll('[src]')].map(element => element.getAttribute('src')),
      ...[...page.querySelectorAll('link[href], a[download]')].map(element => element.getAttribute('href'))
    ].filter(localResource);
    for (const reference of resources) {
      const resourceUrl = new URL(reference, 'https://site.invalid/' + filename);
      const resolved = path.resolve(output, decodeURIComponent(resourceUrl.pathname).replace(/^\//, ''));
      assert.ok(resolved.startsWith(output + path.sep), `Resource escapes public directory: ${filename}: ${reference}`);
      await assert.doesNotReject(access(resolved), `Missing resource on ${filename}: ${reference}`);
    }
  }
});
