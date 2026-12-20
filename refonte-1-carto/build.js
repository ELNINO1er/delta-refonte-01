// Génère les pages HTML (français à la racine, anglais dans /en) à partir de src/layout.html + src/pages/*.html
// Usage : node build.js            -> construit fr + en
//         node build.js --extract  -> écrit src/i18n/<clé>.en.txt (textes à traduire, "id|texte")
// Traductions : src/i18n/<clé>.fr.txt, lignes "id|texte français" (clé = layout ou nom de la page)
const fs = require('fs'), path = require('path');
const root = __dirname;
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/^\uFEFF/, '');
const i18nDir = path.join(root, 'src', 'i18n');
fs.mkdirSync(i18nDir, { recursive: true });

/* parcourt le HTML : textes et attributs traduisibles, dans l'ordre. fn(texte, id) renvoie le texte final */
function walk(html, fn) {
  let id = 0;
  const attrRe = /\b(alt|aria-label|title|placeholder|data-w)="([^"]*)"/g;
  return html.replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->|<[^>]+>|[^<]+/g, (m) => {
    if (m[0] === '<') {
      if (/^<(script|style|!--)/.test(m)) return m;
      return m.replace(attrRe, (a, name, val) => (/[A-Za-zÀ-ÿ]/.test(val) && !/^\{\{/.test(val)) ? name + '="' + fn(val, id++) + '"' : a);
    }
    const core = m.trim();
    if (!/[A-Za-zÀ-ÿ]/.test(core) || /^\{\{\w+\}\}$/.test(core)) return m;
    const lead = m.match(/^\s*/)[0], trail = m.match(/\s*$/)[0];
    return lead + fn(core.replace(/\s+/g, ' '), id++) + trail;
  });
}
// Typographie française : espace insécable avant ? ! : ; % » et après «
const nbsp = (s) => s.replace(/ ([?!:;%»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const loadMap = (key) => {
  const f = path.join(i18nDir, key + '.fr.txt'), map = {};
  if (!fs.existsSync(f)) return map;
  fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).forEach(line => {
    const i = line.indexOf('|'); if (i > 0 && !line.startsWith('#')) map[+line.slice(0, i)] = nbsp(line.slice(i + 1).trim());
  });
  return map;
};
const missing = {};
function translate(html, key, lang) {
  if (lang === 'en') return html;
  const map = loadMap(key);
  return walk(html, (txt, id) => {
    if (map[id] === undefined) { (missing[key] = missing[key] || []).push(id + '|' + txt); return txt; }
    return map[id];
  });
}
function extract(html, key) {
  const out = [];
  walk(html, (txt, id) => { out.push(id + '|' + txt); return txt; });
  fs.writeFileSync(path.join(i18nDir, key + '.en.txt'), out.join('\n') + '\n');
  return out.length;
}

const layoutSrc = rd('src', 'layout.html');
const dir = path.join(root, 'src', 'pages');
const pages = fs.readdirSync(dir).filter(n => n.endsWith('.html'));
const LANGS = [
  { code: 'fr', sub: '', other: 'en' },
  { code: 'en', sub: 'en', other: 'fr' }
];

if (process.argv.includes('--extract')) {
  console.log('layout', extract(layoutSrc, 'layout'));
  for (const f of pages) {
    const src = rd('src', 'pages', f), m = src.match(/^<!--(\{[\s\S]*?\})-->\s*/);
    console.log(f, extract(src.slice(m[0].length), f.replace('.html', '')));
  }
  process.exit(0);
}

const ts = Date.now().toString(36); // casse le cache navigateur à chaque build
for (const L of LANGS) {
  const outDir = path.join(root, L.sub);
  fs.mkdirSync(outDir, { recursive: true });
  const layout = translate(layoutSrc, 'layout', L.code);
  for (const f of pages) {
    const key = f.replace('.html', '');
    const src = rd('src', 'pages', f);
    const m = src.match(/^<!--(\{[\s\S]*?\})-->\s*/);
    if (!m) throw new Error('meta manquante dans ' + f);
    const meta = JSON.parse(m[1]);
    if (L.code === 'fr') {
      const mf = loadMap(key + '.meta');
      if (mf[0]) meta.title = mf[0];
      if (mf[1]) meta.desc = mf[1];
      if (!mf[0] || !mf[1]) (missing[key + '.meta'] = missing[key + '.meta'] || []).push('0|' + meta.title, '1|' + meta.desc);
    }
    const body = translate(src.slice(m[0].length), key, L.code);
    const scripts = (meta.js || []).map(s => '<script src="js/' + s + '.js"></script>').join('\n');
    const own = L.sub ? L.sub + '/' : '', other = L.other === 'en' ? 'en/' + f : '../' + f;
    const here = '../'.repeat(L.sub ? 1 : 0);
    const langlink = L.code === 'fr'
      ? '<a class="lang" href="en/' + f + '" hreflang="en" lang="en" aria-label="English version"><b>FR</b> · EN</a>'
      : '<a class="lang" href="../' + f + '" hreflang="fr" lang="fr" aria-label="Version française">EN · <b>FR</b></a>';
    const hreflang = '<link rel="alternate" hreflang="fr" href="' + (L.sub ? '../' : '') + f + '"><link rel="alternate" hreflang="en" href="' + (L.sub ? '' : 'en/') + f + '">';
    let out = layout
      .replace('{{lang}}', L.code)
      .replace('{{title}}', meta.title)
      .replace('{{desc}}', meta.desc.replace(/"/g, '&quot;'))
      .replace('{{hreflang}}', hreflang)
      .replace('{{bodyclass}}', meta.page)
      .replace('{{langlink}}', langlink)
      .replace('{{footlang}}', L.code === 'fr' ? 'Français · <a href="en/' + f + '" hreflang="en" lang="en">English</a>' : 'English · <a href="../' + f + '" hreflang="fr" lang="fr">Français</a>')
      .replace('{{content}}', () => body)
      .replace('{{scripts}}', scripts)
      .replace(/{{on_(\w+)}}/g, (_, p) => (p === meta.page ? ' on' : ''));
    if (L.sub) out = out.replace(/(href|src)="\.\.\/assets\//g, '$1="../../assets/').replace(/(href|src)="(css|js|assets)\//g, '$1="../$2/');
    out = out.replace(/((?:css|js)\/[\w.-]+\.(?:css|js))"/g, '$1?v=' + ts + '"');
    fs.writeFileSync(path.join(outDir, f), out);
    console.log('OK', L.code, f, (out.length / 1024).toFixed(1) + ' Ko');
  }
}
const miss = Object.keys(missing);
if (miss.length) { console.log('\nTraductions manquantes :'); miss.forEach(k => console.log(' ', k, missing[k].length)); }
