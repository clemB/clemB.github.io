{
/* BLOCKS, HOLIDAY, BREAK_WEEK et END sont dans data.js, partagé avec la page de jeu */
const MONTHS = [['Octobre', 4], ['Novembre', 4], ['Décembre', 5]];
const QUALIF = ['', 'Jour maudit', '', '', ''];

const ACH = [
  ['ti-building-church', '#7a2f8f', 'Le sanctuaire du mercredi', 'Bloquer un mercredi', '9 déc.'],
  ['ti-crown', '#b8860b', 'Grand chelem', 'Bloquer au moins une fois chaque jour de la semaine, sur toute la saison', '5 jours sur 5'],
  ['ti-skull', '#c0392b', 'Le fléau du mardi', 'Bloquer presque tous les mardis', '9 mardis sur 10'],
  ['ti-repeat', '#a0522d', 'La série maudite', 'Enchaîner les mardis bloqués', '6 d\'affilée'],
  ['ti-arrow-back-up', '#2f6fb3', 'Le retour du Jedi', 'Rebloquer un jeudi après une longue absence', '12 nov.'],
  ['ti-swords', '#8e2b2b', 'La règle des deux', '2 blocages dans une même semaine', '6 fois'],
  ['ti-bolt', '#d9822b', 'Double barricade', 'Bloquer 2 jours d\'affilée', '2 fois'],
  ['ti-run', '#3f8a3a', 'Pas de répit', 'Bloquer dès la semaine de rentrée', '3 nov.'],
  ['ti-flame', '#b03a6a', 'Increvable', 'Toucher chaque semaine de cours', '10 semaines sur 10'],
  ['ti-player-play', '#6a4fb3', 'Coup d\'envoi', 'Lancer le mouvement', '6 oct.']
];
const QST = [
  ['Le Grinch', 'Bloquer la dernière semaine avant Noël', '0/1', 0],
  ['Jamais deux sans trois', '3 blocages dans une même semaine', '2/3', 67],
  ['Triple barricade', 'Bloquer 3 jours d\'affilée', '2/3', 67],
  ['Semaine noire', 'Bloquer les 5 jours d\'une même semaine.', '2/5', 40],
  ['Le collectionneur', '10 mardis bloqués', '9/10', 90],
  ['Le cap des 20', 'Atteindre 20 blocages', '16/20', 80],
  ['Majorité absolue', 'Assiéger plus de la moitié des jours', '33 %', 66]
];
/* le Grinch : un blocage dans l'ultime semaine avant le Solstice accomplit la quête */
const GRINCH_DAY = BLOCKS.find(d => d >= GRINCH_FROM && d <= GRINCH_TO);
const dayLabel = s => new Date(s + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
if (GRINCH_DAY) {
  const k = QST.findIndex(q => q[0] === 'Le Grinch');
  if (k >= 0) QST.splice(k, 1);
  ACH.unshift(['ti-christmas-tree', '#2f7a1e', 'Le Grinch', 'Bloquer la dernière semaine avant le Solstice', dayLabel(GRINCH_DAY)]);
}

const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const $ = id => document.getElementById(id);

/* carte */
const tot = [0, 0, 0, 0, 0], cnt = [0, 0, 0, 0, 0], days = [];
let html = '<div></div>' + ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'].map(d => '<div class="dh">' + d + '</div>').join('') + '<div class="dh"><i class="ti ti-sword" aria-label="points"></i></div>';
let monday = new Date(2026, 9, 5), wi = 0, delay = 0;
MONTHS.forEach(([name, rows]) => {
  for (let r = 0; r < rows; r++) {
    if (r === 0) html += '<div class="mo" style="grid-row:span ' + rows + '">' + name + '</div>';
    const isTruce = TRUCE_WEEKS.includes(iso(monday));
    const isBreak = iso(monday) === BREAK_WEEK || isTruce;
    let n = 0;
    if (isTruce) html += '<div class="slot v sol"><i class="ti ti-christmas-tree" aria-hidden="true"></i> Trêve du Solstice <i class="ti ti-christmas-tree" aria-hidden="true"></i></div>';
    else if (isBreak) html += '<div class="slot v"><i class="ti ti-pumpkin-scary" aria-hidden="true"></i> Fête des Morts <i class="ti ti-pumpkin-scary" aria-hidden="true"></i></div>';
    for (let i = 0; i < 5 && !isBreak; i++) {
      const d = new Date(monday); d.setDate(monday.getDate() + i);
      const s = iso(d);
      if (s > END) { html += '<div class="slot e"></div>'; continue; }
      if (s === HOLIDAY) { html += '<div class="slot f" title="11 novembre"><i class="ti ti-flag" aria-hidden="true"></i>Férié</div>'; continue; }
      const b = BLOCKS.includes(s);
      tot[i]++; if (b) { cnt[i]++; n++; }
      days.push({ wd: i, w: wi, b });
      html += b
        ? '<div class="slot b" style="animation-delay:' + (delay++ * 60) + 'ms" title="Bloqué le ' + d.getDate() + '"><i class="ti ti-barrier-block" aria-label="bloqué le ' + d.getDate() + '"></i></div>'
        : '<div class="slot">' + d.getDate() + '</div>';
    }
    html += '<div class="pts' + (n ? '' : ' z') + '">' + (isBreak ? 'zz' : n) + '</div>';
    if (!isBreak) wi++;
    monday.setDate(monday.getDate() + 7);
  }
});
html += '<div class="sc lab">Score</div>';
for (let i = 0; i < 5; i++) {
  const p = Math.round(cnt[i] / tot[i] * 100);
  html += '<div class="sc"><b class="' + (cnt[i] ? '' : 'ok') + '">' + cnt[i] + '/' + tot[i] + '</b><div class="hp"><i style="width:' + p + '%"></i></div>' + (QUALIF[i] ? '<em class="q' + i + '">' + QUALIF[i] + '</em>' : '') + '</div>';
}
html += '<div class="sc"></div>';
$('map').innerHTML = html;

/* compteurs calculés à partir des données */
const nBlocked = days.filter(x => x.b).length, nDays = days.length;
let combo = 1, run = 1;
for (let k = 1; k < BLOCKS.length; k++) {
  const gap = (new Date(BLOCKS[k] + 'T12:00') - new Date(BLOCKS[k - 1] + 'T12:00')) / 864e5;
  run = gap === 1 ? run + 1 : 1; combo = Math.max(combo, run);
}
const pctDays = Math.round(nBlocked / nDays * 100);
$('hud').innerHTML = [[nBlocked, 'jours bloqués'], [pctDays + ' %', 'des jours assiégés'], ['x' + combo, 'combo max'], [wi, 'semaines jouées']]
  .map(([v, l]) => '<div class="coin"><b>' + v + '</b><span>' + l + '</span></div>').join('');
const WORDS = ['zéro','une','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf','vingt','vingt et une','vingt-deux','vingt-trois','vingt-quatre','vingt-cinq','vingt-six','vingt-sept','vingt-huit','vingt-neuf','trente'];
const word = n => WORDS[n] || String(n);
const cap = w => w.charAt(0).toUpperCase() + w.slice(1);
$('nWeeks').textContent = cap(word(wi));
$('nBlocksW').textContent = word(nBlocked);
$('nB').textContent = nBlocked; $('nD').textContent = nDays;
$('endTxt').textContent = new Date(END + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/* succès et quêtes */
$('achN').textContent = ACH.length;
$('ach').innerHTML = ACH.map(a =>
  '<article class="card"><div class="medal" style="background:' + a[1] + '"><i class="ti ' + a[0] + '" aria-hidden="true"></i></div><div>' +
  '<h3>' + a[2] + '</h3><p>' + a[3] + '</p><p class="got"><i class="ti ti-circle-check" aria-hidden="true"></i> ' + a[4] + '</p></div></article>').join('');
$('qstN').textContent = QST.length;
$('qst').innerHTML = QST.map(q =>
  '<article class="card q"><div class="medal"><i class="ti ti-lock" aria-hidden="true"></i></div><div style="flex:1">' +
  '<h3>' + q[0] + '</h3><p>' + q[1] + '</p><div class="xp"><div><i style="width:' + q[3] + '%"></i></div><span>' + q[2] + '</span></div></div></article>').join('');

/* le crieur de Renaudel : journal de siège (ajouter les nouvelles entrées ici) */
const NEWS = [
  ['2026-10-06', '6 oct.', 'À l\'aube de ce premier mardi, les gardes de Renaudel découvrent un rempart de poubelles et de barrières dressé devant la forteresse de verre. Le soir venu, tout a disparu, comme si rien ne s\'était passé. Personne ne le sait encore, mais le Blocus vient de naître.', ['Coup d\'envoi']],
  ['2026-10-08', '8 oct.', 'Deux jours plus tard, les barricades reparaissent, et le jeudi tombe à son tour. Ce qui passait pour un coup d\'éclat devient une habitude : les légions de Barricadia ont trouvé leur rythme, deux assauts par semaine.', ['La règle des deux']],
  ['2026-10-20', '19-20 oct.', 'Le lundi 19, les grilles restent closes. Le lendemain, rebelote : pour la première fois, Barricadia frappe deux jours d\'affilée. Les Renaudeliens partent pour la trêve de la Fête des Morts sans savoir s\'ils retrouveront leur forteresse au retour.', ['Double barricade']],
  ['2026-11-03', '3 nov.', 'Sitôt les chrysanthèmes fanés, le Blocus reprend, dès le premier mardi. Ceux qui espéraient que la trêve aurait calmé les esprits en sont pour leurs frais : Barricadia n\'a rien oublié.', ['Pas de répit']],
  ['2026-11-12', '12 nov.', 'Le jeudi se croyait tiré d\'affaire, épargné depuis près d\'un mois. Au lendemain du 11 novembre, les barricades refont pourtant surface devant les portes. Les anciens l\'avaient prédit : un jeudi n\'est jamais vraiment à l\'abri.', ['Le retour du Jedi']],
  ['2026-11-17', '17 nov.', 'Sixième mardi d\'affilée sous le Blocus. Dans les tavernes, on ne parle plus de hasard : la malédiction de l\'entrave s\'est abattue sur ce jour, et les marchands ne prennent même plus la peine de prévoir des livraisons.', ['La série maudite']],
  ['2026-11-20', '20 nov.', 'Le vendredi se pensait à l\'abri, si près du repos dominical. Mais au petit matin, les remparts sont là, plus hauts que jamais. Premier vendredi assiégé : nul ne l\'avait vu venir, et le week-end commence avec une journée d\'avance.', []],
  ['2026-12-08', '8 déc.', 'Le mardi tombe pour la huitième fois. Les scribes ouvrent le registre : depuis le début du siège, pas une seule semaine de cours n\'a échappé aux légions. Barricadia ne se contente plus de frapper, elle s\'est installée.', ['Le fléau du mardi', 'Increvable']],
  ['2026-12-09', '9 déc.', 'Au lendemain du huitième mardi, l\'impensable se produit : l\'aura qui protégeait le mercredi se dissipe, et les barricades se dressent pour la première fois au milieu de la semaine. Le dernier sanctuaire est tombé. Aucun jour ne résiste plus aux légions de Barricadia.', ['Le sanctuaire du mercredi', 'Grand chelem']]
];
if (GRINCH_DAY && !NEWS.some(n => n[0] === GRINCH_DAY)) NEWS.push([GRINCH_DAY, dayLabel(GRINCH_DAY), 'Nul ne sait d\'où elle vient. Cette nuit, une créature que les anciens nomment le Voleur de Solstice est parvenue jusqu\'au royaume de Renaudel pour prêter main-forte au Blocus. Au matin, la forteresse de verre luisait d\'un vert maladif, et les grilles étaient closes.<br>On dit qu\'elle dérobe les rituels d\'apprentissage ! Parviendra-t-elle à éteindre les dernières lueurs du savoir ?', ['Le Grinch']]);
NEWS.push(['2026-12-18', '18 déc.', 'Après une longue nuit de pourparlers à la lueur des chandelles, les émissaires de Renaudel et de Barricadia ont négocié la trêve du Solstice d\'hiver. Pendant deux semaines, les barrières seront rangées, les légions regagneront leurs foyers, laissant la forteresse de verre sommeiller sous la neige.<br>Le crieur souhaite à tous les Renaudeliens de joyeuses célébrations du Solstice.<br>Rendez-vous à la nouvelle lune de janvier… si les astres le permettent.', []]);
{
  const sorted = NEWS.slice().sort((a, b) => b[0].localeCompare(a[0]));
  const item = (n, i) => {
    const [isoDate, label, text, done] = n;
    const parts = label.split(' ');
    const dayNum = String(+isoDate.slice(8, 10));
    return '<li class="news' + (i === 0 ? ' latest' : '') + '"><span class="seal" aria-hidden="true"><b>' + dayNum + '</b>' + (parts[parts.length - 1] || '') + '</span>' +
      '<div class="ncard">' + (i === 0 ? '<span class="tag">Dernière nouvelle</span>' : '') + '<p class="ntext">' + text + '</p>' +
      (done.length ? '<ul class="unl">' + done.map(d => '<li><i class="ti ti-trophy" aria-hidden="true"></i> ' + d + '</li>').join('') + '</ul>' : '') + '</div></li>';
  };
  $('news').innerHTML = sorted.slice(0, 4).map(item).join('');
  $('newsOld').innerHTML = sorted.slice(4).map((n, i) => item(n, i + 4)).join('');
  $('archN').textContent = sorted.length - 4;
}

/* quêtes légendaires */
const LEG = [
  ['ti-trending-up', 'Le 10 améliorable', '10/20 par défaut à tous les examens… mais on peut faire mieux si on les passe.', 'rumeur tenace'],
  ['ti-trending-down', 'Le 20 dégradable', '20/20 par défaut à tous les examens… mais on peut faire moins bien si on les passe.', 'vu en rêve'],
  ['ti-pencil-off', 'La Grande Dispense', 'Un semestre entier sans le moindre examen. La quête ultime, que nul n\'a jamais accomplie.', 'simples murmures'],
  ['ti-tools-kitchen-2', 'Le banquet éternel', 'Une pause méridienne qui s\'étire jusqu\'au goûter.', 'utopie'],
  ['ti-infinity', 'L\'ouroboros du rattrapage', 'Un rattrapage pour rattraper le rattrapage… et ainsi de suite, pour l\'éternité.', 'déjà vu ?'],
  ['ti-temperature', 'La maîtrise des éléments', 'Le chauffage en hiver, la clim en été. Et les deux qui fonctionnent.', 'vu en rêve'],
  ['ti-armchair', 'Le rythme du sage', 'Des apprentissages ni le lundi ni le vendredi, jamais avant 10 h ni après 16 h, avec deux heures pour déjeuner.', 'utopie']
];
$('legN').textContent = LEG.length;
$('leg').innerHTML = LEG.map(l =>
  '<article class="card leg"><div class="medal"><i class="ti ' + l[0] + '" aria-hidden="true"></i></div><div>' +
  '<h3>' + l[1] + '</h3><p>' + l[2] + '</p><p class="rumor"><i class="ti ti-sparkles" aria-hidden="true"></i> ' + l[3].charAt(0).toUpperCase() + l[3].slice(1) + '</p></div></article>').join('');

/* grimoire + oracle */
const LAST = wi - 1;
/* semaine prédite par l'oracle : les jours déjà passés (jusqu'à END) sont révélés d'office */
const ORACLE_MONDAY = '2027-01-04';
const SHORT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'];
const WEEK = [0, 1, 2, 3, 4].map(i => { const d = new Date(ORACLE_MONDAY + 'T12:00'); d.setDate(d.getDate() + i); return iso(d); });
const KNOWN = WEEK.map(s => s <= END);
const LABELS = WEEK.map((s, i) => SHORT[i] + ' ' + (+s.slice(8, 10)));
const NAMES = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'];
const pct = x => Math.round(x * 100) + '\u202f%';
const WAIT = 'L\'oracle attend qu\'on l\'interroge…';
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let P = [];

const front = (i, x, past) => '<span class="d">' + LABELS[i] + '</span><i class="ti ' + (x ? 'ti-barrier-block' : 'ti-lock-open') + '" aria-hidden="true"></i><b>' + (x ? 'Bloqué' : 'Libre') + '</b>' + (past ? '<span class="past">passé</span>' : '');
function renderDeck() {
  $('pred').innerHTML = P.map((p, i) => {
    const x = BLOCKS.includes(WEEK[i]);
    return '<div class="tcard' + (KNOWN[i] ? ' known flip' : '') + '" id="p' + i + '"><div class="inner">' +
      '<div class="face back"><span class="d">' + LABELS[i] + '</span><i class="ti ti-crystal-ball" aria-hidden="true"></i><b>' + pct(p) + '</b></div>' +
      (KNOWN[i] ? '<div class="face front' + (x ? ' hit' : '') + '">' + front(i, x, true) + '</div>' : '<div class="face front" aria-hidden="true"></div>') +
      '</div></div>';
  }).join('');
}
function calc(lambda) {
  P = [0, 1, 2, 3, 4].map(j => {
    let a = 0, b = 0;
    days.filter(x => x.wd === j).forEach(x => { const w = Math.pow(lambda, LAST - x.w); b += w; if (x.b) a += w; });
    return (a + 1) / (b + 2);
  });
  renderDeck();
  const open = P.filter((_, i) => !KNOWN[i]);
  $('exp').textContent = open.reduce((s, p) => s + p, 0).toFixed(1).replace('.', ',');
  $('one').textContent = pct(1 - open.reduce((s, p) => s * (1 - p), 1));
  $('res').textContent = WAIT; $('res').classList.remove('done');
}
const lam = $('lam');
const mood = l => l >= 0.95 ? 'n\'oublie rien' : l >= 0.8 ? 'bonne mémoire' : l >= 0.65 ? 'mémoire courte' : 'ne retient que les dernières semaines';
function setLam() { const l = +lam.value; $('lamo').textContent = l.toFixed(2).replace('.', ','); $('lamt').textContent = mood(l); calc(l); }
lam.addEventListener('input', setLam);
setLam();

let busy = false;
$('cta').addEventListener('click', e => {
  e.preventDefault();
  $('oracle').scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' });
  setTimeout(roll, still() ? 0 : 700);
});
$('roll').addEventListener('click', () => roll());

function reveal() {
  const r = P.map((p, i) => KNOWN[i] ? BLOCKS.includes(WEEK[i]) : Math.random() < p);
  r.forEach((x, i) => {
    if (KNOWN[i]) return;
    const f = document.querySelector('#p' + i + ' .front');
    f.className = 'face front' + (x ? ' hit' : '');
    f.removeAttribute('aria-hidden');
    f.innerHTML = front(i, x, false);
    $('p' + i).classList.add('flip');
  });
  const hits = NAMES.filter((_, i) => r[i]);
  setTimeout(() => {
    $('res').textContent = hits.length
      ? 'Verdict : ' + hits.length + ' blocage' + (hits.length > 1 ? 's' : '') + ' (' + hits.join(', ') + ')'
      : 'Verdict : semaine paisible, aucun blocage';
    $('res').classList.add('done');
    busy = false; $('roll').disabled = false;
    openPop(r);
  }, still() ? 0 : 1100);
}
let lastFocus = null;
function openPop(r) {
  const hits = NAMES.filter((_, i) => r[i]);
  const n = hits.length;
  $('pop').classList.toggle('calm', n === 0);
  $('popT').textContent = n ? n + (n > 1 ? ' assauts prévus !' : ' assaut prévu !') : 'Semaine paisible';
  $('popD').innerHTML = r.map((x, i) => '<span class="' + (x ? 'hit' : '') + '"><i class="ti ' + (x ? 'ti-barrier-block' : 'ti-lock-open') + '" aria-hidden="true"></i>' + SHORT[i] + '</span>').join('');
  const cap = w => w.charAt(0).toUpperCase() + w.slice(1);
  const list = cap(n > 1 ? hits.slice(0, -1).join(', ') + ' et ' + hits[n - 1] : n ? hits[0] : '');
  $('popM').textContent = n
    ? list + (n > 1 ? ' tomberont' : ' tombera') + ' sous le Blocus.'
    : 'Aucune barricade en vue… pour l\'instant.';
  lastFocus = document.activeElement;
  $('pop').hidden = false;
  $('popClose').focus();
}
function closePop() {
  $('pop').hidden = true;
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
$('popClose').addEventListener('click', closePop);
$('popAgain').addEventListener('click', () => { closePop(); roll(); });
$('pop').addEventListener('click', e => { if (e.target === $('pop')) closePop(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('pop').hidden) closePop(); });
function roll() {
  if (busy) return; busy = true; $('roll').disabled = true;
  const shown = document.querySelector('.tcard.flip:not(.known)');
  $('res').textContent = 'L\'oracle consulte les astres…'; $('res').classList.remove('done');
  if (shown) {
    document.querySelectorAll('.tcard:not(.known)').forEach(c => c.classList.remove('flip'));
    setTimeout(reveal, still() ? 0 : 1100);
  } else reveal();
}

/* skin de Noël (fête du Solstice) : actif entre SOLSTICE_FROM et SOLSTICE_TO, trêve comprise */
{
  const SOLSTICE_FROM = '2026-12-14', SOLSTICE_TO = '2027-01-03';
  const today = iso(new Date());
  const seasonal = today >= SOLSTICE_FROM && today <= SOLSTICE_TO;
  const flakes = $('snow');
  for (let k = 0; k < 40; k++) {
    const f = document.createElement('span');
    f.className = 'flake';
    f.textContent = k % 3 ? '•' : '❄';
    f.style.left = (Math.random() * 100) + '%';
    f.style.fontSize = (8 + Math.random() * 14) + 'px';
    f.style.animationDuration = (7 + Math.random() * 9) + 's';
    f.style.animationDelay = (-Math.random() * 16) + 's';
    f.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
    f.style.opacity = (0.5 + Math.random() * 0.5).toFixed(2);
    flakes.appendChild(f);
  }
  const SEASON = $('season').textContent;
  const scene = document.querySelector('.scene');
  const IMG = { day: scene.getAttribute('src'), noel: 'hero-noel.jpg' };
  const ALT = { day: scene.getAttribute('alt'), noel: 'Illustration : la forteresse de verre sous la neige, décorée de guirlandes et de couronnes de Noël, avec devant elle une barricade enneigée, des cadeaux et un bonhomme de neige.' };
  /* skin du Grinch : retiré pour la trêve ; reste visible en aperçu avec #grinch dans l'adresse ou GRINCH_PREVIEW (aperçu possible avec #grinch dans l'adresse) */
  const GRINCH = location.hash === '#grinch' || (typeof GRINCH_PREVIEW !== 'undefined' && GRINCH_PREVIEW);
  IMG.grinch = 'grinch.jpg';
  ALT.grinch = 'Illustration : la forteresse de verre sous un ciel d\'orage, baignée d\'une lueur verte, avec ses guirlandes vertes et sa barricade enneigée.';
  const apply = on => {
    document.documentElement.classList.toggle('noel', on);
    document.documentElement.classList.toggle('grinch', on && GRINCH);
    scene.src = on ? (GRINCH ? IMG.grinch : IMG.noel) : IMG.day;
    scene.alt = on ? (GRINCH ? ALT.grinch : ALT.noel) : ALT.day;
    if (on && GRINCH) smoke();
  };
  /* fumée verte qui envahit l'écran puis se dissipe */
  function smoke() {
    const el = $('smoke');
    if (still() || el.classList.contains('go')) return;
    el.innerHTML = Array.from({ length: 14 }, (_, k) => {
      const a = k / 14 * Math.PI * 2;
      return '<span class="puff" style="--x:' + (8 + Math.random() * 84).toFixed(1) + '%;--y:' + (10 + Math.random() * 80).toFixed(1) + '%;--s:' + (35 + Math.random() * 30).toFixed(0) + 'vmax;--dx:' + (Math.cos(a) * 30).toFixed(0) + 'vw;--dy:' + (Math.sin(a) * 25 - 10).toFixed(0) + 'vh;--d:' + (Math.random() * 0.5).toFixed(2) + 's"></span>';
    }).join('');
    el.classList.add('go');
    setTimeout(() => { el.classList.remove('go'); el.innerHTML = ''; }, 4600);
  }
  apply(GRINCH || seasonal);
}

/* chroniques : fenêtre ouverte depuis l'en-tête */
{
  let back = null;
  const open = () => { back = document.activeElement; $('lorePop').hidden = false; $('loreClose').focus(); };
  const close = () => { $('lorePop').hidden = true; if (back && back.focus) back.focus(); };
  $('loreOpen').addEventListener('click', open);
  $('loreClose').addEventListener('click', close);
  $('lorePop').addEventListener('click', e => { if (e.target === $('lorePop')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('lorePop').hidden) close(); });
}
}
