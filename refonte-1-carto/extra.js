// Génère les pages supplémentaires (études de cas, modules, pages légales, articles) à partir de src/content.json
// Usage : node build.js && node extra.js
// Les pages sont construites à partir du gabarit des pages déjà générées (contact.html / en/contact.html).
const fs = require('fs'), path = require('path');
const root = __dirname;
const R2 = fs.existsSync(path.join(root, 'js', 'a.js'));
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/^\uFEFF/, '');
const wr = (f, s) => fs.writeFileSync(path.join(root, f), s);
const C = JSON.parse(rd('src/content.json'));
for (const g of ['blog', 'cases', 'legal']) for (const e of Object.values(C[g])) for (const l of ['fr', 'en']) e[l].html = e[l].html.replace(/<p>\s*<a [^>]*>\s*(Français|English|FR|EN)\s*<\/a>\s*<\/p>/gi, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const nbsp = (s) => s.replace(/ ([?!:;%»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const LANGS = ['fr', 'en'];

/* ---------- chaînes ---------- */
const T = {
  fr: {
    home: R2 ? 'La carte' : 'Accueil', clients: 'Clients', platform: 'Plateforme', resources: 'Ressources', blog: 'Blog', legal: 'Informations légales',
    caseEyebrow: 'Étude de cas', modEyebrow: 'Module', blogEyebrow: 'Article', readMin: 'min de lecture',
    facts: 'En bref', client: 'Client', type: 'Type', country: 'Pays', seeMap: 'Voir sur la carte', otherCases: 'Autres études de cas', otherMods: 'Les autres modules', otherPosts: 'À lire aussi',
    allCases: 'Toutes les études', allPosts: 'Tous les articles', allMods: 'Tous les modules',
    ctaT: 'Voyez DELTA sur votre propre programme', ctaP: 'Demandez une démo adaptée à votre cadre de résultats et un devis pour un déploiement cloud ou sur site.', ctaB: 'Demander une démo', ctaB2: 'Voir les offres',
    prev: 'Précédent', next: 'Suivant', source: 'Texte repris de delta-monitoring.com.', onPage: 'Sur cette page', contact: 'Une question ?', contactP: 'Écrivez à l’équipe DELTA.',
    typ: { agency: 'Agence internationale', ngo: 'ONG', project: 'Projet' }, back: '← Retour',
    modLead: 'Ce que fait le module', modShot: 'Aperçu du module', sample: 'Capture réelle, données d’exemple (2022).', docs: 'Documentation', docsP: 'Guides, FAQ et vidéos de formation.',
    legalNote: 'Version en vigueur, reprise du site delta-monitoring.com. En cas de doute, la version publiée sur ce site fait foi.',
    caseNote: 'Étude de cas reprise de delta-monitoring.com.', 
    legalTitles: { terms: 'Conditions générales', privacy: 'Politique de confidentialité', sla: 'Accord de niveau de service' },
    dateLoc: 'fr-FR',
  },
  en: {
    home: R2 ? 'The map' : 'Home', clients: 'Customers', platform: 'Platform', resources: 'Resources', blog: 'Blog', legal: 'Legal information',
    caseEyebrow: 'Customer story', modEyebrow: 'Module', blogEyebrow: 'Article', readMin: 'min read',
    facts: 'At a glance', client: 'Customer', type: 'Type', country: 'Country', seeMap: 'See on the map', otherCases: 'More customer stories', otherMods: 'Other modules', otherPosts: 'Keep reading',
    allCases: 'All customer stories', allPosts: 'All articles', allMods: 'All modules',
    ctaT: 'See DELTA on your own programme', ctaP: 'Ask for a demo built around your results framework and a quote for a cloud or on-premises deployment.', ctaB: 'Request a demo', ctaB2: 'See the plans',
    prev: 'Previous', next: 'Next', source: 'Text from delta-monitoring.com.', onPage: 'On this page', contact: 'A question?', contactP: 'Write to the DELTA team.',
    typ: { agency: 'International agency', ngo: 'NGO', project: 'Project' }, back: '← Back',
    modLead: 'What the module does', modShot: 'Module preview', sample: 'Real screenshot, sample data (2022).', docs: 'Documentation', docsP: 'Guides, FAQ and training videos.',
    legalNote: 'Current version, taken from delta-monitoring.com. If in doubt, the version published on that site prevails.',
    caseNote: 'Customer story taken from delta-monitoring.com.',
    legalTitles: { terms: 'Terms and Conditions', privacy: 'Privacy Policy', sla: 'Service Level Agreement' },
    dateLoc: 'en-GB',
  },
};
const COUNTRY = {
  ifrc: { fr: 'République centrafricaine', en: 'Central African Republic' }, pioj: { fr: 'Jamaïque', en: 'Jamaica' }, sos: { fr: 'Sahel', en: 'Sahel region' },
  nswalc: { fr: 'Australie', en: 'Australia' }, coraf: { fr: '23 pays d’Afrique de l’Ouest et du Centre', en: '23 countries in West and Central Africa' },
  oss: { fr: 'Tunisie', en: 'Tunisia' }, aderiz: { fr: 'Côte d’Ivoire', en: 'Côte d’Ivoire' }, footsteps: { fr: 'Malawi', en: 'Malawi' },
  swedd: { fr: 'Sénégal et Sahel', en: 'Senegal and the Sahel' }, pdac: { fr: 'République du Congo', en: 'Republic of the Congo' },
};
const PHOTO = { sos: ['sos-farmer.webp', 'center 30%'], nswalc: ['aboriginal-flag.webp', 'center'], coraf: ['congo-collage.webp', 'center'], swedd: ['sahel-women.webp', 'center 80%'], footsteps: ['delta-team.webp', 'center 40%'], pdac: ['field-farmer.jpg', 'center 40%'] };
const BLOG_ORDER = ['excel', 'toc', 'impact', 'method', 'logframe', 'rates', 'paradox', 'equity', 'data', 'accountability', 'capacity', 'dik'];
const SLUGMAP = {}; // slug de l'ancien site -> page locale
BLOG_ORDER.forEach(k => { for (const l of LANGS) SLUGMAP[C.blog[k][l].slug] = 'blog-' + k + '.html'; });
Object.assign(SLUGMAP, { 'privacy-policy': 'privacy.html', 'politique-de-confidentialite': 'privacy.html', 'terms-and-conditions': 'terms.html', 'terms-and-conditions-fr': 'terms.html', 'service-level-agreement': 'sla.html', 'accord-niveau-service': 'sla.html' });

/* ---------- gabarits ---------- */
const shellOf = (lang) => {
  const f = lang === 'fr' ? 'contact.html' : 'en/contact.html';
  const h = rd(f);
  let a, b;
  if (R2) { a = h.indexOf('</header>') + '</header>'.length; b = h.indexOf('<footer class="ft"'); }
  else { a = h.indexOf('<main id="main">') + '<main id="main">'.length; b = h.indexOf('</main>'); }
  if (a < 20 || b < a) throw new Error('gabarit introuvable ' + f);
  return { head: h.slice(0, a), foot: h.slice(b) };
};
const SH = { fr: shellOf('fr'), en: shellOf('en') };
const A = (lang) => (lang === 'en' ? '../assets/' : 'assets/');
const htmlPage = (lang, slug, cls, title, desc, body) => {
  let { head, foot } = SH[lang];
  head = head.replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(title) + ' — DELTA Monitoring</title>')
    .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + esc(desc) + '">')
    .replace(/<body class="[^"]*"/, '<body class="pg-' + cls + '"')
    .replace(/<link rel="alternate" hreflang="(fr|en)" href="[^"]*">/g, (m, l) => '<link rel="alternate" hreflang="' + l + '" href="' + (l === 'en' ? 'en/' + slug : (lang === 'en' ? '../' : '') + slug) + '">');
  // en EN, hreflang : fr -> ../slug, en -> slug
  if (lang === 'en') head = head.replace(/<link rel="alternate" hreflang="en" href="[^"]*">/, '<link rel="alternate" hreflang="en" href="' + slug + '">');
  const swap = (s) => lang === 'fr' ? s.split('en/contact.html').join('en/' + slug) : s.split('../contact.html').join('../' + slug);
  return swap(head) + body + swap(foot);
};
const fmtDate = (d, lang) => new Date(d + 'T12:00:00Z').toLocaleDateString(T[lang].dateLoc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const words = (h) => strip(h).split(' ').length;
const L = (lang, fr, en) => (lang === 'fr' ? fr : en);
const fixTy = (lang, s) => (lang === 'fr' ? nbsp(s) : s);

/* en-tête de page */
const header = (lang, o) => {
  // o: {crumbs:[[label,href]], eyebrow, title (html), lead}
  if (R2) {
    const cr = o.crumbs.map(([l, h]) => h ? '<a href="' + h + '">' + esc(l) + '</a>' : esc(l)).join(' / ');
    return '<section class="ph xph"><div class="wrapA"><div class="crumb">' + cr + '</div><h1>' + o.title + '</h1>' + (o.lead ? '<p class="lead">' + o.lead + '</p>' : '') + (o.meta ? '<div class="xmeta">' + o.meta + '</div>' : '') + '</div></section>';
  }
  const cr = o.crumbs.slice(0, -1).map(([l, h]) => '<a href="' + h + '">' + esc(l) + '</a>').join(' / ');
  return '<section class="phead art" style="padding-bottom:60px"><canvas data-map="gap:9,alpha:.3" aria-hidden="true"></canvas><div class="wrap" style="position:relative;z-index:2"><p class="eyebrow rv" style="justify-content:center">' + (cr ? cr + ' / ' : '') + esc(o.eyebrow) + '</p><h1 class="sp">' + o.title + '</h1>' + (o.lead ? '<p class="lead rv">' + o.lead + '</p>' : '') + (o.meta ? '<div class="xmeta rv">' + o.meta + '</div>' : '') + '</div></section>';
};
const btn = (cls, href, txt) => '<a class="btn ' + (R2 ? (cls === 'p' ? 'btn-p' : 'btn-w') : (cls === 'p' ? 'btn-primary lg' : 'btn-ghost lg')) + '" href="' + href + '">' + txt + '</a>';
const cta = (lang) => '<div class="xcta rv"><div><h2>' + esc(T[lang].ctaT) + '</h2><p>' + esc(T[lang].ctaP) + '</p></div><div class="xbtns">' + btn('p', 'contact.html', T[lang].ctaB) + btn('w', 'solutions.html', T[lang].ctaB2) + '</div></div>';
const wrapTag = R2 ? 'wrapA' : 'wrap';
const section = (inner, extra) => '<section class="xs' + (extra ? ' ' + extra : '') + '"><div class="' + wrapTag + '">' + inner + '</div></section>';
const projOf = (id) => C.projects.find(p => p.id === id);

/* cartes de grille */
const caseCard = (lang, p) => {
  const t = p[lang], ph = PHOTO[p.id];
  const thumb = ph ? '<img src="' + A(lang) + 'photos/' + ph[0] + '" alt="" loading="lazy" style="object-position:' + ph[1] + '">' : (R2 ? '<div class="sc" data-scene="' + p.id + '"></div>' : '<span class="xini">' + esc(t.org.split(' · ')[0]) + '</span>');
  return '<a class="xc rv" href="case-' + p.id + '.html"><div class="xt">' + thumb + '</div><div class="xb"><small>' + esc(t.org) + '</small><h3>' + esc(t.t) + '</h3><p>' + esc(t.s) + '</p></div></a>';
};
const postCard = (lang, k) => {
  const p = C.blog[k][lang];
  return '<a class="xc xtx rv" href="blog-' + k + '.html"><div class="xb"><small>' + fmtDate(p.date, lang) + '</small><h3>' + esc(p.title) + '</h3><p>' + Math.max(3, Math.round(words(p.html) / 200)) + ' ' + T[lang].readMin + '</p></div></a>';
};

/* ---------- modules : lus dans les pages Plateforme déjà générées ---------- */
function readModules(lang) {
  const h = rd(lang === 'fr' ? 'features.html' : 'en/features.html');
  const nav = {}; const order = [];
  for (const m of h.matchAll(/<a href="#(\w+)">(?:<span>\d+<\/span>)?([^<]+)<\/a>/g)) { if (!nav[m[1]]) { nav[m[1]] = m[2].trim(); order.push(m[1]); } }
  const mods = [];
  for (const m of h.matchAll(/<article class="mod[^"]*" id="(\w+)">([\s\S]*?)<\/article>/g)) {
    const id = m[1], b = m[2];
    const no = (b.match(/<span class="no">\s*(\d+)/) || [])[1] || '';
    const h2 = ((b.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [])[1] || '');
    const lead = strip((b.match(/<p class="lead[^"]*">([\s\S]*?)<\/p>/) || [])[1] || '');
    const li = [...b.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x => strip(x[1]));
    const img = b.match(/<img src="(?:\.\.\/)?assets\/product\/([^"]+)" alt="([^"]*)"/);
    mods.push({ id, no, name: nav[id] || id, h2, lead, li, img: img ? img[1] : null, alt: img ? img[2] : '' });
  }
  return order.map(id => mods.find(x => x.id === id)).filter(Boolean);
}

/* ---------- pages ---------- */
const out = [];
const emit = (lang, slug, html) => { wr((lang === 'fr' ? '' : 'en/') + slug, html); out.push((lang === 'fr' ? '' : 'en/') + slug); };

for (const lang of LANGS) {
  const t = T[lang];
  /* --- études de cas --- */
  for (const p of C.projects) {
    const c = C.cases[p.id][lang], pt = p[lang];
    // retire l'en-tête (titre d'origine) avant « Défi / Challenge »
    const parts = c.html.match(/<(h2|h3|p|ul)[\s\S]*?<\/\1>/g) || [];
    let i = parts.findIndex(x => /^<h2>\s*(Challenge|Défi|Le défi)/i.test(x));
    if (i < 0) i = 0;
    const orig = strip(parts.slice(0, i).filter(x => /^<(h2|p)>/.test(x)).pop() || '');
    const bodyHtml = parts.slice(i).join('');
    const ph = PHOTO[p.id];
    const hero = '<figure class="xhero rv"' + (R2 && !ph ? '' : '') + '>' + (ph ? '<img src="' + A(lang) + 'photos/' + ph[0] + '" alt="' + esc(pt.org) + '" style="object-position:' + ph[1] + '">' : (R2 ? '<div class="sc" data-scene="' + p.id + '"></div>' : '<div class="xini big">' + esc(pt.org.split(' · ')[0]) + '<small>' + esc(COUNTRY[p.id][lang]) + '</small></div>')) + '</figure>';
    const facts = '<aside class="xside"><div class="xcard"><h4>' + t.facts + '</h4><dl><dt>' + t.client + '</dt><dd>' + esc(pt.org.split(' · ')[0]) + '</dd><dt>' + t.country + '</dt><dd>' + esc(COUNTRY[p.id][lang]) + '</dd><dt>' + t.type + '</dt><dd>' + t.typ[p.c] + '</dd></dl><a class="xl" href="index.html?p=' + p.id + '">' + t.seeMap + ' →</a></div>' + '<div class="xcard dark"><h4>' + esc(t.ctaB) + '</h4><p>' + esc(t.ctaP) + '</p>' + btn('p', 'contact.html', t.ctaB) + '</div></aside>';
    const others = C.projects.filter(x => x.id !== p.id);
    const k = C.projects.findIndex(x => x.id === p.id);
    const near = [1, 2, 3].map(n => C.projects[(k + n) % C.projects.length]);
    const body = header(lang, { crumbs: [[t.home, 'index.html'], [t.clients, 'case-studies.html'], [pt.org.split(' · ')[0], null]], eyebrow: t.caseEyebrow, title: esc(pt.t), lead: esc(pt.s), meta: '<span class="xp">' + esc(pt.org) + '</span><span class="xp">' + t.typ[p.c] + '</span>' }) +
      section(hero + '<div class="xart">' + '<article class="prose rv">' + (orig ? '<p class="xorig">' + esc(orig) + '</p>' : '') + bodyHtml + '<p class="xsrc">' + t.caseNote + '</p></article>' + facts + '</div>') +
      section('<div class="xhd"><h2>' + t.otherCases + '</h2><a class="xl" href="case-studies.html">' + t.allCases + ' →</a></div><div class="xg">' + near.map(x => caseCard(lang, x)).join('') + '</div>' + cta(lang), 'alt');
    emit(lang, 'case-' + p.id + '.html', htmlPage(lang, 'case-' + p.id + '.html', 'case', pt.t + ' · ' + pt.org.split(' · ')[0], pt.s, body));
  }
  /* --- modules --- */
  const mods = readModules(lang);
  mods.forEach((m, idx) => {
    const shot = m.img ? '<figure class="xshot rv"><img src="' + A(lang) + 'product/' + m.img + '" alt="' + esc(m.alt) + '" loading="lazy"><figcaption>' + t.sample + '</figcaption></figure>' : '';
    const nr = String(idx + 1).padStart(2, '0');
    const side = '<aside class="xside"><div class="xcard"><h4>' + t.otherMods + '</h4><ul class="xlist">' + mods.map(x => '<li' + (x.id === m.id ? ' class="on"' : '') + '><a href="module-' + x.id + '.html"><span>' + String(mods.indexOf(x) + 1).padStart(2, '0') + '</span>' + esc(x.name) + '</a></li>').join('') + '</ul></div><div class="xcard"><h4>' + t.docs + '</h4><p>' + t.docsP + '</p><a class="xl" href="https://doc.delta-monitoring.com/' + (lang === 'fr' ? 'fr/' : 'en/') + '" target="_blank" rel="noopener">doc.delta-monitoring.com →</a></div></aside>';
    const prev = mods[(idx + mods.length - 1) % mods.length], next = mods[(idx + 1) % mods.length];
    const body = header(lang, { crumbs: [[t.home, 'index.html'], [t.platform, 'features.html'], [m.name, null]], eyebrow: t.modEyebrow + ' ' + nr, title: m.h2 || esc(m.name), lead: esc(m.lead) }) +
      section('<div class="xart"><article class="prose rv"><h2>' + t.modLead + '</h2><ul class="checks">' + m.li.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' + shot + '<nav class="xpn"><a href="module-' + prev.id + '.html">← ' + esc(prev.name) + '</a><a href="module-' + next.id + '.html">' + esc(next.name) + ' →</a></nav></article>' + side + '</div>' + cta(lang));
    emit(lang, 'module-' + m.id + '.html', htmlPage(lang, 'module-' + m.id + '.html', 'module', m.name + ' · ' + t.platform, m.lead.slice(0, 160), body));
  });
  /* --- pages légales --- */
  for (const k of ['terms', 'privacy', 'sla']) {
    const d = C.legal[k][lang];
    const side = '<aside class="xside"><div class="xcard"><h4>' + t.legal + '</h4><ul class="xlist">' + ['terms', 'privacy', 'sla'].map(x => '<li' + (x === k ? ' class="on"' : '') + '><a href="' + x + '.html">' + esc(t.legalTitles[x]) + '</a></li>').join('') + '</ul></div><div class="xcard"><h4>' + t.contact + '</h4><p>' + t.contactP + '</p><a class="xl" href="mailto:contact@delta-monitoring.com">contact@delta-monitoring.com</a></div></aside>';
    const body = header(lang, { crumbs: [[t.home, 'index.html'], [t.legal, null]], eyebrow: t.legal, title: esc(t.legalTitles[k]), lead: esc(t.legalNote) }) +
      section('<div class="xart"><article class="prose rv">' + d.html + '</article>' + side + '</div>');
    emit(lang, k + '.html', htmlPage(lang, k + '.html', 'legal', t.legalTitles[k], t.legalNote, body));
  }
  /* --- articles de blog --- */
  BLOG_ORDER.forEach((k, idx) => {
    const d = C.blog[k][lang];
    const mins = Math.max(3, Math.round(words(d.html) / 200));
    const rel = [1, 2, 3].map(n => BLOG_ORDER[(idx + n) % BLOG_ORDER.length]);
    const prev = BLOG_ORDER[(idx + BLOG_ORDER.length - 1) % BLOG_ORDER.length], next = BLOG_ORDER[(idx + 1) % BLOG_ORDER.length];
    const first = strip((d.html.match(/<p>([\s\S]*?)<\/p>/) || [])[1] || d.title);
    const body = header(lang, { crumbs: [[t.home, 'index.html'], [t.resources, 'resources.html'], [t.blog, null]], eyebrow: t.blogEyebrow, title: esc(d.title), meta: '<span class="xp">' + fmtDate(d.date, lang) + '</span><span class="xp">' + mins + ' ' + t.readMin + '</span>' }) +
      section('<div class="xart one"><article class="prose big rv">' + d.html + '<nav class="xpn"><a href="blog-' + prev + '.html">← ' + t.prev + '<small>' + esc(C.blog[prev][lang].title) + '</small></a><a href="blog-' + next + '.html">' + t.next + ' →<small>' + esc(C.blog[next][lang].title) + '</small></a></nav></article></div>') +
      section('<div class="xhd"><h2>' + t.otherPosts + '</h2><a class="xl" href="resources.html">' + t.allPosts + ' →</a></div><div class="xg">' + rel.map(x => postCard(lang, x)).join('') + '</div>' + cta(lang), 'alt');
    emit(lang, 'blog-' + k + '.html', htmlPage(lang, 'blog-' + k + '.html', 'post', d.title, first.slice(0, 160), body));
  });
}

/* ---------- liens dans les pages existantes (idempotent) ---------- */
const PAGES = ['index', 'features', 'solutions', 'case-studies', 'resources', 'contact'];
for (const lang of LANGS) {
  for (const p of PAGES) {
    const f = (lang === 'fr' ? '' : 'en/') + p + '.html';
    if (!fs.existsSync(path.join(root, f))) continue;
    let h = rd(f);
    // anciens liens vers le site WordPress -> pages locales
    h = h.replace(/<a ([^>]*?)href="https:\/\/delta-monitoring\.com\/([a-z0-9-]+)\/?"([^>]*)>/g, (m, a, slug, b) => {
      const loc = SLUGMAP[slug]; if (!loc) return m;
      const clean = (s) => s.replace(/\s*target="_blank"/, '').replace(/\s*rel="noopener"/, '');
      return '<a ' + clean(a) + 'href="' + loc + '"' + clean(b) + '>';
    });
    if (p === 'features') {
      h = h.replace(/<article class="mod[^"]*" id="(\w+)">[\s\S]*?<\/article>/g, (m, id) => m.includes('xmore') ? m : m.replace('</ul>', '</ul><p class="xmore"><a href="module-' + id + '.html">' + (lang === 'fr' ? 'Voir la page du module →' : 'See the module page →') + '</a></p>'));
    }
    if (p === 'case-studies' && !R2) {
      h = h.replace(/<article class="cc" id="(\w+)"[\s\S]*?<\/article>/g, (m, id) => m.includes('xmore') ? m : m.replace('</article>', '<p class="xmore" style="padding:0 28px 22px"><a href="case-' + id + '.html">' + (lang === 'fr' ? 'Lire l’étude complète →' : 'Read the full story →') + '</a></p></article>'));
    }
    wr(f, h);
  }
}
console.log('Pages supplémentaires : ' + out.length);
