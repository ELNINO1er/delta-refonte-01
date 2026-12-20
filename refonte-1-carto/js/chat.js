/* Assistant DELTA — chatbot à base de règles (aucun service externe, aucune donnée envoyée).
   Les réponses reprennent uniquement les informations publiées sur le site. */
(function () {
  'use strict';
  var isFr = document.documentElement.lang === 'fr';
  var L = function (fr, en) { return isFr ? fr : en; };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STORE = 'delta-chat-v1';

  var A = {
    demo: { t: L('Demander une démo', 'Request a demo'), h: 'contact.html' },
    quote: { t: L('Demander un devis', 'Request a quote'), h: 'contact.html' },
    platform: { t: L('Voir la plateforme', 'See the platform'), h: 'features.html' },
    solutions: { t: L('Voir les solutions', 'See the solutions'), h: 'solutions.html' },
    cases: { t: L('Témoignages clients', 'Customer stories'), h: 'case-studies.html' },
    res: { t: L('Ressources', 'Resources'), h: 'resources.html' },
    mail: { t: 'contact@delta-monitoring.com', h: 'mailto:contact@delta-monitoring.com' },
    tel: { t: '+1 514 779 1591', h: 'tel:+15147791591' },
    doc: { t: L('Documentation', 'Documentation'), h: 'https://doc.delta-monitoring.com/' + (isFr ? 'fr/' : 'en/'), ext: 1 },
    pdf: { t: L('Brochure (PDF)', 'Brochure (PDF)'), h: 'https://delta-monitoring.com/wp-content/uploads/2023/07/DELTA-Monitoring-for-Monitoring-and-Evaluation-ME-Measure-Impact_.pdf', ext: 1 }
  };

  /* id, mots-clés (début de mot), question suggérée, réponses, actions, suites proposées */
  var KB = [
    { id: 'hi', kw: ['bonjour', 'salut', 'bonsoir', 'hello', 'hi', 'hey', 'coucou'],
      fr: 'Bonjour ! Je réponds aux questions sur DELTA Monitoring : modules, offres, hébergement, démo. Que voulez-vous savoir ?',
      en: 'Hello! I can answer questions about DELTA Monitoring: modules, offers, hosting, demos. What would you like to know?',
      next: ['what', 'modules', 'price'] },
    { id: 'what', kw: ['c est quoi', 'qu est ce', 'what is', 'presentation', 'a quoi sert', 'what does', 'delta monitoring', 'logiciel', 'software'],
      q: L('Qu’est-ce que DELTA ?', 'What is DELTA?'),
      fr: 'DELTA Monitoring est un logiciel de <b>suivi, d’évaluation, de redevabilité et d’apprentissage</b> pour les projets et les programmes. Il réunit portefeuille, plans de travail et budgets, indicateurs, collecte de données, tableaux de bord et cartographie SIG sur une seule plateforme. Il est utilisé dans plus de 50 pays.',
      en: 'DELTA Monitoring is software for <b>monitoring, evaluation, accountability and learning</b> of projects and programmes. It brings portfolio, work plans and budgets, indicators, data collection, dashboards and GIS mapping into one platform. It is used in more than 50 countries.',
      acts: ['platform', 'demo'], next: ['modules', 'offers', 'cloud'] },
    { id: 'modules', kw: ['module', 'fonction', 'feature', 'plateforme', 'platform', 'capabilit', 'possibilit', 'peut faire', 'can do'],
      q: L('Quels sont les modules ?', 'What are the modules?'),
      fr: 'Huit modules connectés :<br>• <b>Portefeuille</b> : plusieurs projets en un seul portefeuille<br>• <b>Gestion</b> : activités, budgets et fonds<br>• <b>Indicateurs</b> : de la valeur de base à la cible<br>• <b>Collecte de données</b> : en ligne et hors ligne<br>• <b>Tableaux de bord</b> et rapports<br>• <b>SIG</b> : cartographie des résultats<br>• <b>Apprentissage</b> et partage des connaissances<br>• <b>Administration</b> et sécurité',
      en: 'Eight connected modules:<br>• <b>Portfolio</b>: many projects in one portfolio<br>• <b>Management</b>: activities, budgets and funds<br>• <b>Indicators</b>: from baseline to target<br>• <b>Data collection</b>: online and offline<br>• <b>Dashboards</b> and reports<br>• <b>GIS</b>: mapping your results<br>• <b>Learning</b> and knowledge sharing<br>• <b>Administration</b> and security',
      acts: ['platform'], next: ['mobile', 'gis', 'price'] },
    { id: 'offers', kw: ['offre', 'offer', 'pmu', 'osapp', 'ong', 'ngo', 'solution', 'sur mesure', 'custom', 'organisation', 'organization', 'administration publique', 'public admin'],
      q: L('Quelles offres existe-t-il ?', 'Which offers exist?'),
      fr: 'Quatre offres :<br>• <b>PMU</b> : unités de gestion de projet, multi-projets et programmes<br>• <b>OSAPP</b> : administration publique, suivi des investissements<br>• <b>ONG</b> : partage d’information avec bailleurs et partenaires<br>• <b>Sur mesure</b> : solution conçue autour de vos besoins, déployée sur votre serveur',
      en: 'Four offers:<br>• <b>PMU</b>: project management units, multi-project and programmes<br>• <b>OSAPP</b>: public administration, investment tracking<br>• <b>NGO</b>: sharing information with donors and partners<br>• <b>Custom</b>: a solution built around your needs, deployed on your server',
      acts: ['solutions', 'quote'], next: ['cloud', 'price', 'demo'] },
    { id: 'price', kw: ['prix', 'tarif', 'cout', 'combien', 'devis', 'price', 'pricing', 'cost', 'quote', 'abonnement', 'subscription', 'budget', 'payant', 'gratuit', 'free'],
      q: L('Combien ça coûte ?', 'How much does it cost?'),
      fr: 'Les prix ne sont pas publiés : chaque <b>devis</b> est construit autour de votre programme, de votre mode d’hébergement (cloud en abonnement ou sur site) et des options choisies. Le nombre d’utilisateurs et les options varient selon la solution.',
      en: 'Prices are not published: each <b>quote</b> is built around your programme, your hosting choice (cloud subscription or on-site) and the options you select. Number of users and options vary by solution.',
      acts: ['quote'], next: ['cloud', 'offers', 'demo'] },
    { id: 'cloud', kw: ['cloud', 'sur site', 'on site', 'on premise', 'premise', 'heberg', 'host', 'serveur', 'server', 'deploi', 'delai', 'semaine', 'week', 'combien de temps', 'how long', 'mise en service', 'installation'],
      q: L('Cloud ou sur site ?', 'Cloud or on-site?'),
      fr: 'Deux modes :<br>• <b>Cloud</b> : serveur partagé, par abonnement, hébergé sur des serveurs très sécurisés (99,97 % de disponibilité), avec mises à niveau automatiques et support en ligne<br>• <b>Sur site</b> : déployé sur vos propres serveurs (mode privé), configuré selon vos besoins<br>Dans les deux cas, la mise en service prend <b>de 1 à 5 semaines</b>.',
      en: 'Two modes:<br>• <b>Cloud</b>: shared server, by subscription, hosted on highly secure servers (99.97% availability), with automatic upgrades and online support<br>• <b>On-site</b>: deployed on your own servers (private mode), configured to your needs<br>Either way, go-live takes <b>1 to 5 weeks</b>.',
      acts: ['solutions'], next: ['security', 'price', 'demo'] },
    { id: 'mobile', kw: ['mobile', 'android', 'hors ligne', 'hors connexion', 'offline', 'application', 'app', 'tablette', 'tablet', 'smartphone', 'telephone mobile', 'terrain', 'field'],
      q: L('Application mobile et hors ligne', 'Mobile app and offline'),
      fr: 'L’application <b>DELTA mobile</b> fonctionne sur toute tablette ou tout smartphone <b>Android</b>. Vous chargez vos formulaires, travaillez sans connexion internet, puis envoyez les enregistrements vers la base de données de votre organisation. On peut aussi modifier ou supprimer des enregistrements déjà saisis.',
      en: 'The <b>DELTA mobile</b> app runs on any <b>Android</b> tablet or smartphone. You load your forms, work without an internet connection, then send the records to your organisation’s database. You can also edit or delete records already entered.',
      acts: ['res'], next: ['import', 'gis', 'modules'] },
    { id: 'import', kw: ['odk', 'kobo', 'import', 'collecte', 'collect', 'formulaire', 'form', 'enquete', 'survey'],
      q: L('Collecte de données et import', 'Data collection and import'),
      fr: 'La collecte se fait par <b>formulaires électroniques</b> pour les activités et les indicateurs, en ligne ou hors ligne. Vous pouvez aussi <b>importer des données ODK et Kobo</b>.',
      en: 'Data is collected with <b>electronic forms</b> for activities and indicators, online or offline. You can also <b>import ODK and Kobo data</b>.',
      acts: ['platform'], next: ['mobile', 'dashboards', 'indicators'] },
    { id: 'gis', kw: ['sig', 'gis', 'carte', 'map', 'arcgis', 'geoserver', 'cartograph', 'geospatial', 'spatial', 'couche', 'layer'],
      q: L('Cartographie SIG', 'GIS mapping'),
      fr: 'Le module <b>SIG</b> superpose des couches de données sur une carte pour repérer des tendances que tableaux et graphiques cachent : lieux, bénéficiaires, réalisations, activités. Il offre des couches, des filtres et des légendes par indicateur et par pays, et il est compatible avec <b>ArcGIS</b> et <b>GeoServer</b>. DELTA est édité par DeltaGIS.',
      en: 'The <b>GIS</b> module overlays data layers on a map to reveal patterns that tables and charts hide: locations, beneficiaries, results, activities. It offers layers, filters and legends by indicator and country, and works with <b>ArcGIS</b> and <b>GeoServer</b>. DELTA is published by DeltaGIS.',
      acts: ['platform'], next: ['dashboards', 'modules', 'demo'] },
    { id: 'indicators', kw: ['indicateur', 'indicator', 'cadre logique', 'logframe', 'logical framework', 'cadre de resultat', 'results framework', 'kpi', 'valeur de base', 'baseline', 'cible', 'target', 'theorie du changement'],
      q: L('Indicateurs et cadre logique', 'Indicators and logframe'),
      fr: 'Vous construisez une hiérarchie logique d’<b>objectifs, d’effets, de produits et d’activités</b>, puis suivez valeurs de base, cibles et réalisations, avec circuit de validation et permissions. Un calculateur dédié gère les formules, et la désagrégation, les indicateurs transversaux et les rapports personnalisés sont disponibles.',
      en: 'You build a logical hierarchy of <b>goals, outcomes, outputs and activities</b>, then track baselines, targets and actuals, with approval workflow and permissions. A dedicated calculator handles formulas, and disaggregation, cross-cutting indicators and custom reports are available.',
      acts: ['platform'], next: ['dashboards', 'import', 'security'] },
    { id: 'dashboards', kw: ['tableau de bord', 'tableaux de bord', 'dashboard', 'rapport', 'report', 'graphique', 'chart', 'export'],
      q: L('Tableaux de bord et rapports', 'Dashboards and reports'),
      fr: 'DELTA génère des <b>tableaux de bord</b> et des rapports pour le suivi des activités, du budget et des indicateurs : tableaux de bord de projet, d’avancement, d’activité et d’indicateurs, avec jauges (% du budget, % de la cible, achèvement). Les graphiques sont exportables dans vos rapports ou partageables avec l’équipe.',
      en: 'DELTA generates <b>dashboards</b> and reports to track activities, budget and indicators: project, progress, activity and indicator dashboards, with gauges (% of budget, % of target, completion). Charts can be exported into your reports or shared with your team.',
      acts: ['platform'], next: ['indicators', 'gis', 'demo'] },
    { id: 'security', kw: ['securite', 'security', 'sla', 'disponibilite', 'availability', 'uptime', 'audit', 'permission', 'confidential', 'privacy', 'sauvegarde', 'backup', 'reversibilite', 'protection', 'acces', 'droits'],
      q: L('Sécurité et disponibilité', 'Security and availability'),
      fr: 'La plateforme inclut : un <b>certificat de sécurité</b>, une tolérance aux pannes de <b>99,97 %</b>, une <b>piste d’audit</b>, des alertes système, des circuits de validation et des permissions par module et par lieu, un support en ligne couvert par un accord de niveau de service, et la réversibilité des données.',
      en: 'The platform includes a <b>security certificate</b>, <b>99.97%</b> fault tolerance, an <b>audit trail</b>, system alerts, approval workflows and permissions by module and location, online support covered by a service level agreement, and data reversibility.',
      acts: ['solutions'], next: ['cloud', 'languages', 'demo'] },
    { id: 'languages', kw: ['langue', 'language', 'francais', 'french', 'anglais', 'english', 'arabe', 'arabic', 'espagnol', 'spanish', 'portugais', 'portuguese', 'multilingue', 'multilingual'],
      q: L('Quelles langues ?', 'Which languages?'),
      fr: 'La plateforme est disponible en <b>cinq langues</b> : anglais, français, arabe, espagnol et portugais.',
      en: 'The platform is available in <b>five languages</b>: English, French, Arabic, Spanish and Portuguese.',
      next: ['security', 'mobile', 'demo'] },
    { id: 'customers', kw: ['client', 'customer', 'temoignage', 'testimonial', 'reference', 'cas d usage', 'case stud', 'pays', 'countr', 'ficr', 'ifrc', 'sos sahel', 'coraf', 'aderiz', 'swedd', 'pdac', 'jamaica', 'jamaique', 'footsteps', 'qui utilise', 'who uses'],
      q: L('Qui utilise DELTA ?', 'Who uses DELTA?'),
      fr: 'DELTA est utilisé dans plus de 50 pays. Dix témoignages sont publiés, notamment la FICR (République centrafricaine), le Planning Institute of Jamaica, SOS Sahel, le CORAF, l’Observatoire du Sahara et du Sahel, ADERIZ (Côte d’Ivoire), Footsteps (Malawi), SWEDD (UNFPA, Sénégal) et le PDAC (Congo).',
      en: 'DELTA is used in more than 50 countries. Ten customer stories are published, including IFRC (Central African Republic), Planning Institute of Jamaica, SOS Sahel, CORAF, Sahara and Sahel Observatory, ADERIZ (Côte d’Ivoire), Footsteps (Malawi), SWEDD (UNFPA, Senegal) and PDAC (Congo).',
      acts: ['cases'], next: ['offers', 'demo', 'price'] },
    { id: 'demo', kw: ['demo', 'essai', 'tester', 'try', 'trial', 'rendez vous', 'rdv', 'contact', 'telephone', 'phone', 'appeler', 'call', 'email', 'mail', 'courriel', 'parler', 'joindre', 'reach', 'equipe', 'team', 'commercial', 'sales'],
      q: L('Demander une démo', 'Request a demo'),
      fr: 'Parfait ! Dites-nous ce que vous suivez et comment : nous configurerons une <b>démo autour de votre propre cadre</b>, puis vous recevrez un devis. Vous pouvez remplir le formulaire de contact, écrire à contact@delta-monitoring.com ou appeler le +1 514 779 1591.',
      en: 'Great! Tell us what you track and how: we will set up a <b>demo around your own framework</b>, then send you a quote. You can fill in the contact form, email contact@delta-monitoring.com or call +1 514 779 1591.',
      acts: ['demo', 'mail', 'tel'], next: ['price', 'cloud', 'offers'] },
    { id: 'learn', kw: ['formation', 'training', 'webinaire', 'webinar', 'video', 'documentation', 'doc', 'aide', 'help', 'support', 'tutoriel', 'tutorial', 'guide', 'apprendre', 'blog', 'article', 'faq'],
      q: L('Documentation et formation', 'Documentation and training'),
      fr: 'Le <b>centre d’apprentissage</b> couvre chaque module (premiers pas, portefeuille, gestion, indicateurs, collecte, tableaux de bord, administration), avec des webinaires, des formations et une FAQ. Le blog publie des articles sur la pratique du suivi-évaluation. Au déploiement, la formation se fait par webinaires, avec un support local.',
      en: 'The <b>learning centre</b> covers every module (getting started, portfolio, management, indicators, data collection, dashboards, administration), with webinars, trainings and an FAQ. The blog publishes articles on M&amp;E practice. At deployment, training is delivered through webinars, with local support.',
      acts: ['res', 'doc'], next: ['mobile', 'cloud', 'demo'] },
    { id: 'brochure', kw: ['brochure', 'pdf', 'plaquette', 'telecharger', 'download', 'document'],
      q: L('Brochure produit', 'Product brochure'),
      fr: 'La <b>brochure produit</b> présente les modules et les solutions dans un seul document PDF.',
      en: 'The <b>product brochure</b> presents the modules and solutions in a single PDF document.',
      acts: ['pdf'], next: ['modules', 'offers', 'demo'] },
    { id: 'who', kw: ['deltagis', 'editeur', 'publisher', 'entreprise', 'company', 'societe', 'montreal', 'canada', 'qui etes', 'who are'],
      q: L('Qui édite DELTA ?', 'Who publishes DELTA?'),
      fr: 'DELTA Monitoring est conçu et édité par <b>DeltaGIS</b>. Vous pouvez joindre l’équipe à contact@delta-monitoring.com ou au +1 514 779 1591.',
      en: 'DELTA Monitoring is designed and published by <b>DeltaGIS</b>. You can reach the team at contact@delta-monitoring.com or +1 514 779 1591.',
      acts: ['demo'], next: ['what', 'customers', 'price'] },
    { id: 'thanks', kw: ['merci', 'thank', 'super', 'parfait', 'perfect', 'great', 'genial', 'ok merci', 'au revoir', 'bye'],
      fr: 'Avec plaisir ! Si vous voulez aller plus loin, notre équipe peut préparer une démo adaptée à votre programme.',
      en: 'My pleasure! If you want to go further, our team can prepare a demo tailored to your programme.',
      acts: ['demo'], next: ['price', 'cloud'] }
  ];
  var BY = {}; KB.forEach(function (e) { BY[e.id] = e; });

  var FALLBACK = {
    fr: 'Je n’ai pas de réponse précise à cette question. Je suis un assistant automatique : je ne connais que les informations publiées sur ce site. Notre équipe vous répondra directement.',
    en: 'I don’t have a precise answer to that. I am an automated assistant and only know what is published on this site. Our team will answer you directly.'
  };

  function norm(s) {
    return ' ' + String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ') + ' ';
  }
  function match(text) {
    var t = norm(text), best = null, bs = 0;
    KB.forEach(function (e) {
      var s = 0;
      e.kw.forEach(function (k) { if (t.indexOf(' ' + k) > -1) s += k.length > 5 ? 2 : 1; });
      if (s > bs) { bs = s; best = e; }
    });
    return best;
  }

  /* ---------- Interface ---------- */
  var root = document.createElement('div');
  root.className = 'dc';
  root.innerHTML =
    '<button class="dc-fab" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="dc-panel">' +
      '<span class="dc-fab-ic dc-ic-chat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-4.5 3.5V17H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/></svg></span>' +
      '<span class="dc-fab-ic dc-ic-x"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></span>' +
      '<span class="dc-fab-label">' + L('Une question ?', 'Any question?') + '</span>' +
    '</button>' +
    '<section class="dc-panel" id="dc-panel" role="dialog" aria-label="' + L('Assistant DELTA', 'DELTA assistant') + '" hidden>' +
      '<header class="dc-head"><span class="dc-av" aria-hidden="true">D</span>' +
        '<div><b>' + L('Assistant DELTA', 'DELTA assistant') + '</b><small>' + L('Assistant automatique · réponses tirées du site', 'Automated assistant · answers taken from the site') + '</small></div>' +
        '<button class="dc-x" type="button" aria-label="' + L('Fermer', 'Close') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>' +
      '<div class="dc-log" data-lenis-prevent role="log" aria-live="polite"></div>' +
      '<form class="dc-form" autocomplete="off"><input class="dc-in" type="text" maxlength="200" placeholder="' + L('Posez votre question…', 'Type your question…') + '" aria-label="' + L('Votre question', 'Your question') + '">' +
        '<button class="dc-send" type="submit" aria-label="' + L('Envoyer', 'Send') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-3-7z"/></svg></button></form>' +
    '</section>';
  document.body.appendChild(root);

  var fab = root.querySelector('.dc-fab'), panel = root.querySelector('.dc-panel'), log = root.querySelector('.dc-log'),
    form = root.querySelector('.dc-form'), input = root.querySelector('.dc-in'), closeBtn = root.querySelector('.dc-x');
  var hist = [], busy = false, greeted = false;

  function save() { try { sessionStorage.setItem(STORE, JSON.stringify({ lang: isFr ? 'fr' : 'en', open: !panel.hidden, hist: hist.slice(-30) })); } catch (e) {} }
  function scroll() { log.scrollTop = log.scrollHeight; }

  function addMsg(who, html, opts) {
    opts = opts || {};
    var d = document.createElement('div');
    d.className = 'dc-m dc-' + who;
    if (who === 'u') d.textContent = html; else d.innerHTML = html;
    if (opts.acts && opts.acts.length) {
      var w = document.createElement('div'); w.className = 'dc-acts';
      opts.acts.forEach(function (k) {
        var a = A[k]; if (!a) return;
        var l = document.createElement('a'); l.className = 'dc-act'; l.href = a.h; l.textContent = a.t;
        if (a.ext) { l.target = '_blank'; l.rel = 'noopener'; }
        w.appendChild(l);
      });
      d.appendChild(w);
    }
    log.appendChild(d); scroll();
    return d;
  }
  function clearChips() { var c = log.querySelectorAll('.dc-chips'); c.forEach(function (x) { x.remove(); }); }
  function addChips(ids) {
    clearChips();
    var w = document.createElement('div'); w.className = 'dc-chips';
    ids.forEach(function (id) {
      var e = BY[id]; if (!e || !e.q) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'dc-chip'; b.textContent = e.q;
      b.addEventListener('click', function () { ask(e.q, id); });
      w.appendChild(b);
    });
    if (w.children.length) { log.appendChild(w); scroll(); }
  }
  function botReply(entry, restored) {
    var text = entry ? (isFr ? entry.fr : entry.en) : FALLBACK[isFr ? 'fr' : 'en'];
    var acts = entry ? (entry.acts || []) : ['demo', 'mail'];
    var next = entry ? (entry.next || []) : ['modules', 'offers', 'price'];
    if (restored) { addMsg('b', text, { acts: acts }); return; }
    busy = true;
    var typing = addMsg('b', '<span class="dc-dots"><i></i><i></i><i></i></span>');
    typing.classList.add('dc-typing');
    var delay = reduce ? 0 : Math.min(1100, 350 + text.length * 2);
    setTimeout(function () {
      typing.remove();
      addMsg('b', text, { acts: acts });
      hist.push({ w: 'b', id: entry ? entry.id : null });
      addChips(next); busy = false; save();
    }, delay);
  }
  function ask(text, forceId) {
    if (busy) return;
    text = String(text).trim(); if (!text) return;
    clearChips();
    addMsg('u', text); hist.push({ w: 'u', t: text });
    botReply(forceId ? BY[forceId] : match(text));
    save();
  }
  function greet() {
    if (greeted) return; greeted = true;
    var g = L('Bonjour ! Je suis l’assistant DELTA. Je peux vous renseigner sur la plateforme, les offres, l’hébergement ou une démo.',
              'Hello! I’m the DELTA assistant. I can tell you about the platform, offers, hosting or a demo.');
    addMsg('b', g); hist.push({ w: 'g' });
    addChips(['what', 'modules', 'price', 'cloud', 'demo']);
    save();
  }
  function restore(st) {
    greeted = true;
    st.hist.forEach(function (h) {
      if (h.w === 'g') addMsg('b', L('Bonjour ! Je suis l’assistant DELTA. Je peux vous renseigner sur la plateforme, les offres, l’hébergement ou une démo.',
                                    'Hello! I’m the DELTA assistant. I can tell you about the platform, offers, hosting or a demo.'));
      else if (h.w === 'u') addMsg('u', h.t);
      else botReply(h.id ? BY[h.id] : null, true);
      hist.push(h);
    });
    var last = hist[hist.length - 1];
    var le = last && last.w === 'b' && last.id ? BY[last.id] : null;
    addChips(le ? (le.next || []) : ['what', 'modules', 'price', 'cloud', 'demo']);
  }

  function open() {
    panel.hidden = false; fab.setAttribute('aria-expanded', 'true'); root.classList.add('is-open');
    root.classList.remove('dc-teaser');
    greet(); scroll(); save();
    setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function close() {
    panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); root.classList.remove('is-open'); save();
    try { fab.focus({ preventScroll: true }); } catch (e) {}
  }

  fab.addEventListener('click', function () { panel.hidden ? open() : close(); });
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; ask(v); });

  /* état de la session (même langue uniquement) */
  var st = null;
  try { st = JSON.parse(sessionStorage.getItem(STORE) || 'null'); } catch (e) {}
  if (st && st.lang === (isFr ? 'fr' : 'en') && st.hist && st.hist.length) {
    restore(st);
    if (st.open) { panel.hidden = false; fab.setAttribute('aria-expanded', 'true'); root.classList.add('is-open'); scroll(); }
  } else if (!reduce) {
    setTimeout(function () { if (panel.hidden) root.classList.add('dc-teaser'); }, 5000);
    setTimeout(function () { root.classList.remove('dc-teaser'); }, 13000);
  }
})();
